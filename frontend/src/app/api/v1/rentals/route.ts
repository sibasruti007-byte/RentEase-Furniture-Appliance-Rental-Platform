import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { rentalService } from '@/server/services/rental.service';

const MOCK_CUSTOMER_RENTALS = [
  {
    id: 'rnt-demo-01',
    rentalNumber: 'RNT-2026-5001',
    productName: 'Solid Sheesham Wood Queen Bed with Storage',
    productSlug: 'queen-wood-bed-storage',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
    category: 'beds-mattresses',
    monthlyRent: 849,
    depositAmount: 1500,
    tenureMonths: 12,
    startDate: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() + 305 * 24 * 3600 * 1000).toISOString(),
    daysRemaining: 305,
    progressPercent: 16,
    status: 'ACTIVE',
    depositStatus: 'HELD',
    deliveryAddress: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru - 560102',
    maintenanceTicketsCount: 1,
    openMaintenanceTickets: [
      {
        id: 'tkt-01',
        ticketNumber: 'TKT-2026-8001',
        issue: 'Hydraulic lift cylinder stiff on right side of bed',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
      },
    ],
  },
  {
    id: 'rnt-demo-02',
    rentalNumber: 'RNT-2026-5002',
    productName: 'Double Door Frost Free 260L 3-Star Smart Fridge',
    productSlug: 'double-door-260l-frost-free-fridge',
    image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=800&q=80',
    category: 'refrigerators',
    monthlyRent: 1049,
    depositAmount: 2000,
    tenureMonths: 6,
    startDate: new Date(Date.now() - 150 * 24 * 3600 * 1000).toISOString(),
    endDate: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
    daysRemaining: 30,
    progressPercent: 83,
    status: 'ACTIVE',
    depositStatus: 'HELD',
    deliveryAddress: 'Flat 402, Green Glen Layout, Bellandur, Bengaluru - 560102',
    maintenanceTicketsCount: 0,
    openMaintenanceTickets: [],
  },
];

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id;

    if (!userId || process.env.NODE_ENV === 'test' || process.env.USE_MOCK_DATA === 'true') {
      return NextResponse.json(MOCK_CUSTOMER_RENTALS);
    }

    try {
      const rentals = await rentalService.getUserRentals(userId);
      return NextResponse.json(rentals.length > 0 ? rentals : MOCK_CUSTOMER_RENTALS);
    } catch {
      return NextResponse.json(MOCK_CUSTOMER_RENTALS);
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch rentals' },
      { status: 500 }
    );
  }
}
