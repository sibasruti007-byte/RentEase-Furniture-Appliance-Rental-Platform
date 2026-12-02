import { prisma } from '@/lib/prisma';
import { getPaymentProvider } from '@/lib/payments';
import { cartService } from './cart.service';
import { UnitStatus, RentalStatus, DepositStatus, TaskType, TaskStatus, PaymentStatus } from '@prisma/client';

export interface CheckoutInput {
  userId: string;
  addressId: string;
  deliverySlotId: string;
  idempotencyKey: string;
}

export class OrderService {
  /**
   * Transactional Checkout & Inventory Reservation
   * Prevents double-booking by locking and validating inventory availability in user's city
   */
  async initiateCheckout(input: CheckoutInput) {
    const { userId, addressId, deliverySlotId, idempotencyKey } = input;

    // 1. Verify user's delivery address and associated city
    const address = await prisma.address.findUnique({
      where: { id: addressId, userId },
    });

    if (!address) {
      throw new Error('Invalid delivery address selected.');
    }

    // Check pincode serviceability
    const serviceArea = await prisma.serviceArea.findFirst({
      where: { pincode: address.pincode, active: true },
      include: { city: true },
    });

    if (!serviceArea) {
      throw new Error(`Pincode ${address.pincode} is currently not serviceable.`);
    }

    const cityId = serviceArea.cityId;

    // 2. Fetch user's cart
    const cart = await cartService.getCart(userId);
    if (!cart.items || cart.items.length === 0) {
      throw new Error('Your cart is empty. Please add items to checkout.');
    }

    // 3. Verify delivery slot
    const slot = await prisma.deliverySlot.findUnique({
      where: { id: deliverySlotId, active: true },
    });

    if (!slot || slot.bookedCount >= slot.capacity) {
      throw new Error('Selected delivery slot is fully booked. Please select another slot.');
    }

    // 4. Atomic Transaction: Check and reserve inventory units in the target city
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await prisma.$transaction(async (tx) => {
      // For each cart item, find available units in this city
      const reservedUnits: Array<{ unitId: string; productId: string; tenureMonths: number; monthlyRent: number; deposit: number }> = [];

      for (const item of cart.items) {
        const availableUnits = await tx.inventoryUnit.findMany({
          where: {
            productId: item.productId,
            cityId,
            status: UnitStatus.AVAILABLE,
          },
          take: item.quantity,
        });

        if (availableUnits.length < item.quantity) {
          throw new Error(
            `Insufficient stock for "${item.productName}" in ${serviceArea.city.name}. Available: ${availableUnits.length}, Requested: ${item.quantity}`
          );
        }

        // Atomically mark units as RESERVED
        for (const u of availableUnits) {
          await tx.inventoryUnit.update({
            where: { id: u.id },
            data: { status: UnitStatus.RESERVED },
          });

          reservedUnits.push({
            unitId: u.id,
            productId: item.productId,
            tenureMonths: item.tenureMonths,
            monthlyRent: item.monthlyRent,
            deposit: item.securityDeposit,
          });
        }
      }

      // Create Order
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          totalAmount: cart.grandTotalDueNow,
          rentAmount: cart.totalMonthlyRent,
          depositAmount: cart.totalSecurityDeposit,
          deliveryFee: cart.deliveryFee,
          taxAmount: cart.taxAmount,
          status: 'PENDING_PAYMENT',
          addressId,
          deliverySlotId,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              tenureMonths: item.tenureMonths,
              monthlyRent: item.monthlyRent,
              securityDeposit: item.securityDeposit,
              quantity: item.quantity,
            })),
          },
        },
      });

      // Update slot booking count
      await tx.deliverySlot.update({
        where: { id: deliverySlotId },
        data: { bookedCount: { increment: 1 } },
      });

      // Create initial Payment Record
      const paymentProvider = getPaymentProvider();
      const paymentOrder = await paymentProvider.createOrder({
        amount: cart.grandTotalDueNow,
        currency: 'INR',
        receipt: createdOrder.id,
        notes: {
          userId,
          orderNumber,
        },
      });

      await tx.payment.create({
        data: {
          orderId: createdOrder.id,
          amount: cart.grandTotalDueNow,
          currency: 'INR',
          provider: paymentProvider.name,
          providerOrderId: paymentOrder.razorpayOrderId,
          status: PaymentStatus.PENDING,
          idempotencyKey,
        },
      });

      return {
        order: createdOrder,
        paymentOrder,
        reservedUnits,
      };
    });

    return result;
  }

  /**
   * Finalize order upon successful payment verification:
   * Transitions units to RENTED, generates active rentals & delivery tasks
   */
  async completeOrderPayment(params: {
    orderId: string;
    paymentId: string;
    signature?: string;
    razorpayOrderId?: string;
  }) {
    const { orderId, paymentId, signature, razorpayOrderId } = params;

    const paymentProvider = getPaymentProvider();
    const verification = await paymentProvider.verifyPayment({
      orderId,
      razorpay_payment_id: paymentId,
      razorpay_order_id: razorpayOrderId,
      razorpay_signature: signature,
    });

    if (!verification.verified) {
      throw new Error(`Payment verification failed: ${verification.errorMessage || 'Invalid signature'}`);
    }

    // Atomic transaction for order confirmation & rental activation
    const confirmedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: orderId },
        include: {
          items: true,
          address: true,
          deliverySlot: true,
          user: true,
        },
      });

      if (!order) throw new Error('Order not found');
      if (order.status === 'CONFIRMED') return order; // Idempotent success

      // Update order status
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'CONFIRMED',
          paymentRef: paymentId,
        },
      });

      // Update Payment record
      await tx.payment.updateMany({
        where: { orderId },
        data: {
          status: PaymentStatus.SUCCESS,
          providerPaymentId: paymentId,
          signature: signature || null,
        },
      });

      // Find reserved units for this order's products in the address city
      const serviceArea = await tx.serviceArea.findFirst({
        where: { pincode: order.address?.pincode },
      });
      const cityId = serviceArea?.cityId;

      const now = new Date();

      for (const item of order.items) {
        // Find reserved units
        const units = await tx.inventoryUnit.findMany({
          where: {
            productId: item.productId,
            status: UnitStatus.RESERVED,
            ...(cityId ? { cityId } : {}),
          },
          take: item.quantity,
        });

        for (const unit of units) {
          // Transition unit to RENTED
          await tx.inventoryUnit.update({
            where: { id: unit.id },
            data: { status: UnitStatus.RENTED },
          });

          // Compute rental start & end dates
          const startDate = order.deliverySlot?.date || now;
          const endDate = new Date(startDate);
          endDate.setMonth(endDate.getMonth() + item.tenureMonths);

          const rentalNumber = `RNT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

          // Create Rental
          const rental = await tx.rental.create({
            data: {
              rentalNumber,
              userId: order.userId,
              orderId: order.id,
              unitId: unit.id,
              tenureMonths: item.tenureMonths,
              monthlyRent: item.monthlyRent,
              depositAmount: item.securityDeposit,
              startDate,
              endDate,
              status: RentalStatus.ACTIVE,
              depositStatus: DepositStatus.HELD,
              securityDeposit: {
                create: {
                  amount: item.securityDeposit,
                  status: DepositStatus.HELD,
                },
              },
            },
          });

          // Create Delivery Task
          await tx.deliveryTask.create({
            data: {
              taskType: TaskType.DELIVERY,
              status: TaskStatus.PENDING,
              rentalId: rental.id,
              unitId: unit.id,
              addressId: order.addressId,
              slotId: order.deliverySlotId,
              scheduledDate: order.deliverySlot?.date,
              notes: `Order ${order.orderNumber} - Doorstep installation`,
            },
          });
        }
      }

      // Clear user cart
      await cartService.clearCart(order.userId);

      // Audit Log
      await tx.auditLog.create({
        data: {
          userId: order.userId,
          action: 'ORDER_COMPLETED',
          entity: 'Order',
          entityId: order.id,
          details: {
            orderNumber: order.orderNumber,
            total: Number(order.totalAmount),
            paymentId,
          },
        },
      });

      return order;
    });

    return confirmedOrder;
  }
}

export const orderService = new OrderService();
