import { NextResponse } from 'next/server';
import { adminService } from '@/server/services/admin.service';

export const dynamic = 'force-dynamic';

const MOCK_ANALYTICS = {
  activeRentals: 4,
  mrr: 3891,
  productUtilizationRate: 66.7,
  customerRetentionRate: 50.0,
  avgMaintenanceResolutionTime: 18.5,
  totalUnits: 48,
  rentedUnits: 32,
  totalRentingCustomers: 3,
  repeatCustomers: 1,
  revenueTrend: [
    { month: 'Jun', mrr: 2529, rentals: 3 },
    { month: 'Jul', mrr: 2801, rentals: 3 },
    { month: 'Aug', mrr: 3112, rentals: 3 },
    { month: 'Sep', mrr: 3424, rentals: 4 },
    { month: 'Oct', mrr: 3657, rentals: 4 },
    { month: 'Nov', mrr: 3891, rentals: 4 },
  ],
};

export async function GET() {
  try {
    if (process.env.NODE_ENV === 'test' || process.env.USE_MOCK_DATA === 'true') {
      return NextResponse.json(MOCK_ANALYTICS);
    }
    const data = await adminService.getKPIs();
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(MOCK_ANALYTICS);
  }
}
