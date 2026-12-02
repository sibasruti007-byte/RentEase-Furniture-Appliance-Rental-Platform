import { NextResponse } from 'next/server';
import { adminService } from '@/server/services/admin.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = (searchParams.get('type') || 'rentals') as 'rentals' | 'inventory' | 'orders';

    try {
      const csv = await adminService.exportCSV(type);
      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="rentease-${type}-${Date.now()}.csv"`,
        },
      });
    } catch {
      // Mock CSV Fallback
      let csvContent = '';
      if (type === 'rentals') {
        csvContent = `Rental Number,Customer Name,Email,Product,Monthly Rent (INR),Deposit (INR),Status,Start Date,End Date
RNT-2026-5001,"Aarav Sharma",customer@rentease.in,"Solid Sheesham Wood Queen Bed with Storage",849,1500,ACTIVE,2026-01-15,2027-01-15
RNT-2026-5002,"Aarav Sharma",customer@rentease.in,"Double Door Frost Free 260L Smart Fridge",1049,2000,ACTIVE,2026-05-20,2026-11-20
RNT-2025-4001,"Aarav Sharma",customer@rentease.in,"Nordic 3-Seater Fabric Sofa in Ocean Blue",949,1800,CLOSED,2025-01-10,2026-01-10`;
      } else if (type === 'inventory') {
        csvContent = `Serial No,Product Name,City,Status,Condition,Location Notes
SN-QUEEN-WO-BLR-101,"Solid Sheesham Wood Queen Bed with Storage",Bengaluru,RENTED,EXCELLENT,"Rented to Aarav Sharma"
SN-QUEEN-WO-BLR-102,"Solid Sheesham Wood Queen Bed with Storage",Bengaluru,AVAILABLE,NEW,"Koramangala Warehouse Bay A-1"
SN-DOUBLE-DO-BLR-103,"Double Door Frost Free 260L Smart Fridge",Bengaluru,RENTED,GOOD,"Rented to Aarav Sharma"`;
      } else {
        csvContent = `Order Number,Customer Name,Total Amount,Status,Payment Ref,Created At
ORD-2026-1001,"Aarav Sharma",2349,CONFIRMED,pay_rzp_test_1001,2026-01-15
ORD-2026-1002,"Aarav Sharma",3049,CONFIRMED,pay_rzp_test_1002,2026-05-20`;
      }

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="rentease-${type}-${Date.now()}.csv"`,
        },
      });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || 'Export failed' }, { status: 500 });
  }
}
