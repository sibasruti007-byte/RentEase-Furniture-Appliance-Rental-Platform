import { prisma } from '@/lib/prisma';

export interface CartCalculation {
  items: Array<{
    id: string;
    productId: string;
    productName: string;
    image: string;
    tenureMonths: number;
    monthlyRent: number;
    securityDeposit: number;
    quantity: number;
    subtotalRent: number;
    subtotalDeposit: number;
  }>;
  totalMonthlyRent: number;
  totalSecurityDeposit: number;
  deliveryFee: number;
  taxAmount: number; // 18% GST on Monthly Rent
  grandTotalDueNow: number; // 1st Month Rent + Refundable Deposit + GST + Delivery Fee
}

export class CartService {
  /**
   * Get user's active cart with calculated totals
   */
  async getCart(userId: string): Promise<CartCalculation> {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: { tenures: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: { tenures: true },
              },
            },
          },
        },
      });
    }

    const calculatedItems = cart.items.map((item) => {
      // Find matching tenure plan or fallback to base product monthly rent
      const tenurePlan = item.product.tenures.find((t) => t.months === item.tenureMonths);
      const monthlyRent = tenurePlan ? Number(tenurePlan.monthlyRent) : Number(item.product.monthlyRent);
      const securityDeposit = Number(item.product.securityDeposit);

      return {
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        image: item.product.images[0] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
        tenureMonths: item.tenureMonths,
        monthlyRent,
        securityDeposit,
        quantity: item.quantity,
        subtotalRent: monthlyRent * item.quantity,
        subtotalDeposit: securityDeposit * item.quantity,
      };
    });

    const totalMonthlyRent = calculatedItems.reduce((acc, curr) => acc + curr.subtotalRent, 0);
    const totalSecurityDeposit = calculatedItems.reduce((acc, curr) => acc + curr.subtotalDeposit, 0);

    // Free delivery on orders with monthly rent >= ₹1,000, else flat ₹299
    const deliveryFee = totalMonthlyRent >= 1000 || totalMonthlyRent === 0 ? 0 : 299;

    // 18% GST strictly on services (monthly rent); Security Deposit is 100% refundable and tax-free
    const taxAmount = Math.round(totalMonthlyRent * 0.18);

    const grandTotalDueNow = totalMonthlyRent + totalSecurityDeposit + deliveryFee + taxAmount;

    return {
      items: calculatedItems,
      totalMonthlyRent,
      totalSecurityDeposit,
      deliveryFee,
      taxAmount,
      grandTotalDueNow,
    };
  }

  /**
   * Add item to cart with selected tenure
   */
  async addItem(userId: string, productId: string, tenureMonths: number, quantity: number = 1) {
    let cart = await prisma.cart.findUnique({ where: { userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId } });
    }

    const existing = await prisma.cartItem.findUnique({
      where: {
        cartId_productId_tenureMonths: {
          cartId: cart.id,
          productId,
          tenureMonths,
        },
      },
    });

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          tenureMonths,
          quantity,
        },
      });
    }

    return this.getCart(userId);
  }

  /**
   * Update item quantity or tenure
   */
  async updateItem(userId: string, cartItemId: string, tenureMonths?: number, quantity?: number) {
    if (quantity === 0) {
      await prisma.cartItem.delete({ where: { id: cartItemId } });
    } else {
      const updateData: any = {};
      if (quantity !== undefined) updateData.quantity = quantity;
      if (tenureMonths !== undefined) updateData.tenureMonths = tenureMonths;

      await prisma.cartItem.update({
        where: { id: cartItemId },
        data: updateData,
      });
    }

    return this.getCart(userId);
  }

  /**
   * Remove item from cart
   */
  async removeItem(userId: string, cartItemId: string) {
    await prisma.cartItem.delete({ where: { id: cartItemId } });
    return this.getCart(userId);
  }

  /**
   * Clear all items
   */
  async clearCart(userId: string) {
    const cart = await prisma.cart.findUnique({ where: { userId } });
    if (cart) {
      await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    }
  }
}

export const cartService = new CartService();
