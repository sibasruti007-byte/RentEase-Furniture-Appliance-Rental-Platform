import { prisma } from '@/lib/prisma';
import { UnitStatus, TaskStatus, ClaimStatus } from '@prisma/client';

export class VendorService {
  /**
   * Get vendor inventory with city filtering and status breakdown
   */
  async getVendorInventory(cityId?: string, status?: UnitStatus) {
    const where: any = {};
    if (cityId) where.cityId = cityId;
    if (status) where.status = status;

    const units = await prisma.inventoryUnit.findMany({
      where,
      include: {
        product: {
          include: { category: true },
        },
        city: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const statusCounts = await prisma.inventoryUnit.groupBy({
      by: ['status'],
      where: cityId ? { cityId } : {},
      _count: { id: true },
    });

    const summary = statusCounts.reduce((acc: any, curr) => {
      acc[curr.status] = curr._count.id;
      return acc;
    }, {});

    return { units, summary };
  }

  /**
   * Add a new physical inventory unit with unique serial number
   */
  async addInventoryUnit(data: {
    productId: string;
    cityId: string;
    serialNo: string;
    condition?: string;
    locationNotes?: string;
  }) {
    return prisma.inventoryUnit.create({
      data: {
        productId: data.productId,
        cityId: data.cityId,
        serialNo: data.serialNo,
        condition: data.condition || 'NEW',
        locationNotes: data.locationNotes || 'Warehouse Floor',
        status: UnitStatus.AVAILABLE,
      },
    });
  }

  /**
   * Update unit condition or status (e.g. MAINTENANCE, DAMAGED, AVAILABLE)
   */
  async updateUnitStatus(unitId: string, status: UnitStatus, condition?: string, locationNotes?: string) {
    return prisma.inventoryUnit.update({
      where: { id: unitId },
      data: {
        status,
        ...(condition ? { condition } : {}),
        ...(locationNotes ? { locationNotes } : {}),
      },
    });
  }

  /**
   * Get delivery and return pickup schedules for vendor's logistics team
   */
  async getLogisticsTasks(cityId?: string, taskType?: 'DELIVERY' | 'PICKUP') {
    const where: any = {};
    if (taskType) where.taskType = taskType;

    return prisma.deliveryTask.findMany({
      where,
      include: {
        address: true,
        slot: true,
        unit: { include: { product: true } },
        rental: { include: { user: true } },
      },
      orderBy: { scheduledDate: 'asc' },
    });
  }

  /**
   * Update task status (e.g. ASSIGNED, IN_TRANSIT, COMPLETED)
   */
  async updateTaskStatus(taskId: string, status: TaskStatus) {
    const data: any = { status };
    if (status === TaskStatus.COMPLETED) {
      data.completedAt = new Date();
    }

    return prisma.deliveryTask.update({
      where: { id: taskId },
      data,
    });
  }

  /**
   * Record return damage inspection claim
   */
  async recordReturnDamage(params: {
    rentalId: string;
    unitId?: string;
    description: string;
    estimatedCost: number;
    deductFromDeposit?: boolean;
  }) {
    const { rentalId, unitId, description, estimatedCost, deductFromDeposit = true } = params;

    const claim = await prisma.damageClaim.create({
      data: {
        rentalId,
        unitId,
        description,
        estimatedCost,
        deductedAmount: deductFromDeposit ? estimatedCost : 0,
        status: ClaimStatus.PENDING,
      },
    });

    if (unitId) {
      await prisma.inventoryUnit.update({
        where: { id: unitId },
        data: { status: UnitStatus.DAMAGED },
      });
    }

    return claim;
  }
}

export const vendorService = new VendorService();
