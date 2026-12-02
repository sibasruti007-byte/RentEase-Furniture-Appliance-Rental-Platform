import { prisma } from '@/lib/prisma';
import { RentalStatus, TicketStatus, DepositStatus, TaskType, TaskStatus } from '@prisma/client';

export class RentalService {
  /**
   * Get all rentals for a customer with computed days remaining and metadata
   */
  async getUserRentals(userId: string, status?: RentalStatus) {
    const where: any = { userId };
    if (status) where.status = status;

    const rentals = await prisma.rental.findMany({
      where,
      include: {
        unit: {
          include: {
            product: true,
            city: true,
          },
        },
        order: {
          include: {
            address: true,
          },
        },
        maintenanceRequests: {
          orderBy: { createdAt: 'desc' },
        },
        securityDeposit: true,
        deliveryTasks: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const now = new Date();

    return rentals.map((r) => {
      const daysRemaining = Math.max(
        0,
        Math.ceil((new Date(r.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
      );

      const totalTenureDays = Math.max(
        1,
        Math.ceil((new Date(r.endDate).getTime() - new Date(r.startDate).getTime()) / (1000 * 60 * 60 * 24))
      );

      const elapsedDays = Math.max(
        0,
        Math.ceil((now.getTime() - new Date(r.startDate).getTime()) / (1000 * 60 * 60 * 24))
      );

      const progressPercent = Math.min(100, Math.round((elapsedDays / totalTenureDays) * 100));

      return {
        id: r.id,
        rentalNumber: r.rentalNumber,
        productName: r.unit.product.name,
        productSlug: r.unit.product.slug,
        image: r.unit.product.images[0] || '',
        category: r.unit.product.categoryId,
        monthlyRent: Number(r.monthlyRent),
        depositAmount: Number(r.depositAmount),
        tenureMonths: r.tenureMonths,
        startDate: r.startDate,
        endDate: r.endDate,
        daysRemaining,
        progressPercent,
        status: r.status,
        depositStatus: r.depositStatus,
        deliveryAddress: r.order?.address
          ? `${r.order.address.line1}, ${r.order.address.city} - ${r.order.address.pincode}`
          : 'Customer Address',
        maintenanceTicketsCount: r.maintenanceRequests.length,
        openMaintenanceTickets: r.maintenanceRequests.filter((t) => t.status !== TicketStatus.RESOLVED),
        latestDeliveryTask: r.deliveryTasks[0] || null,
      };
    });
  }

  /**
   * Request tenure extension
   */
  async requestExtension(rentalId: string, userId: string, additionalMonths: number) {
    const rental = await prisma.rental.findFirst({
      where: { id: rentalId, userId },
    });

    if (!rental) throw new Error('Rental not found');
    if (rental.status !== RentalStatus.ACTIVE) {
      throw new Error('Only active rentals can be extended.');
    }

    const currentEndDate = new Date(rental.endDate);
    const newEndDate = new Date(currentEndDate);
    newEndDate.setMonth(newEndDate.getMonth() + additionalMonths);

    const updated = await prisma.rental.update({
      where: { id: rentalId },
      data: {
        endDate: newEndDate,
        tenureMonths: rental.tenureMonths + additionalMonths,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId,
        action: 'RENTAL_EXTENDED',
        entity: 'Rental',
        entityId: rentalId,
        details: {
          additionalMonths,
          newEndDate,
        },
      },
    });

    return updated;
  }

  /**
   * Schedule Return / Pickup of rental
   */
  async scheduleReturn(
    rentalId: string,
    userId: string,
    pickupDate: string,
    pickupSlotId: string,
    reason?: string
  ) {
    const rental = await prisma.rental.findFirst({
      where: { id: rentalId, userId },
      include: { order: true, unit: true },
    });

    if (!rental) throw new Error('Rental not found');

    const scheduledDate = new Date(pickupDate);

    // Update rental status to RETURN_SCHEDULED
    const updated = await prisma.rental.update({
      where: { id: rentalId },
      data: {
        status: RentalStatus.RETURN_SCHEDULED,
      },
    });

    // Create Pickup Task
    await prisma.deliveryTask.create({
      data: {
        taskType: TaskType.PICKUP,
        status: TaskStatus.PENDING,
        rentalId,
        unitId: rental.unitId,
        addressId: rental.order?.addressId,
        slotId: pickupSlotId,
        scheduledDate,
        notes: reason || 'Scheduled return pickup requested by customer',
      },
    });

    return updated;
  }

  /**
   * Raise a new Maintenance Ticket for customer
   */
  async raiseMaintenanceRequest(params: {
    rentalId: string;
    userId: string;
    issue: string;
    description: string;
    priority?: string;
  }) {
    const { rentalId, userId, issue, description, priority = 'MEDIUM' } = params;

    const rental = await prisma.rental.findFirst({
      where: { id: rentalId, userId },
    });

    if (!rental) throw new Error('Rental not found');

    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    const ticket = await prisma.maintenanceRequest.create({
      data: {
        ticketNumber,
        rentalId,
        issue,
        description,
        priority,
        status: TicketStatus.OPEN,
      },
    });

    return ticket;
  }

  /**
   * Generate Invoice structured payload
   */
  async getInvoiceData(rentalId: string, userId: string) {
    const rental = await prisma.rental.findFirst({
      where: { id: rentalId, userId },
      include: {
        unit: { include: { product: true } },
        order: { include: { address: true, user: true } },
        securityDeposit: true,
      },
    });

    if (!rental) throw new Error('Rental not found');

    const monthlyRent = Number(rental.monthlyRent);
    const deposit = Number(rental.depositAmount);
    const gst = Math.round(monthlyRent * 0.18);
    const total = monthlyRent + deposit + gst;

    return {
      invoiceNumber: `INV-${rental.rentalNumber}`,
      date: rental.createdAt.toISOString().split('T')[0],
      customer: {
        name: rental.order?.user.name,
        email: rental.order?.user.email,
        address: rental.order?.address?.line1,
        city: rental.order?.address?.city,
        pincode: rental.order?.address?.pincode,
      },
      item: {
        description: `${rental.unit.product.name} (${rental.tenureMonths} Months Rental)`,
        serialNo: rental.unit.serialNo,
        monthlyRent,
        securityDeposit: deposit,
        gstRate: '18%',
        gstAmount: gst,
        totalPaid: total,
      },
      tenure: {
        startDate: rental.startDate.toISOString().split('T')[0],
        endDate: rental.endDate.toISOString().split('T')[0],
        months: rental.tenureMonths,
      },
      depositStatus: rental.depositStatus,
    };
  }
}

export const rentalService = new RentalService();
