import { NextResponse } from 'next/server';
import { vendorService } from '@/server/services/vendor.service';

const MOCK_TASKS = [
  {
    id: 'task-01',
    taskType: 'DELIVERY',
    status: 'ASSIGNED',
    rentalNumber: 'RNT-2026-5001',
    productName: 'Solid Sheesham Wood Queen Bed with Storage',
    serialNo: 'SN-QUEEN-WO-BLR-101',
    scheduledDate: 'Tomorrow, 10:00 AM - 01:00 PM',
    customerName: 'Aarav Sharma',
    phone: '+919876543210',
    address: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru - 560102',
    notes: 'Call 30 mins before arrival. 4th floor has service elevator.',
  },
  {
    id: 'task-02',
    taskType: 'PICKUP',
    status: 'PENDING',
    rentalNumber: 'RNT-2025-4001',
    productName: 'Nordic 3-Seater Fabric Sofa in Ocean Blue',
    serialNo: 'SN-NORDIC-3-BLR-105',
    scheduledDate: '28 Nov 2026, 02:00 PM - 06:00 PM',
    customerName: 'Priya Patel',
    phone: '+919876543215',
    address: 'Flat 12B, Sea View Tower, Bandra West, Mumbai - 400050',
    notes: 'Return inspection & deposit refund verification.',
  },
];

export async function GET() {
  try {
    const tasks = await vendorService.getLogisticsTasks();
    return NextResponse.json(tasks.length > 0 ? tasks : MOCK_TASKS);
  } catch {
    return NextResponse.json(MOCK_TASKS);
  }
}

export async function PATCH(req: Request) {
  try {
    const body = (await req.json()) as any;
    const { taskId, status } = body;

    if (!taskId || !status) {
      return NextResponse.json({ error: 'taskId and status required' }, { status: 400 });
    }

    try {
      const updated = await vendorService.updateTaskStatus(taskId, status);
      return NextResponse.json({ success: true, task: updated });
    } catch {
      return NextResponse.json({
        success: true,
        task: { id: taskId, status },
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update task status' },
      { status: 500 }
    );
  }
}
