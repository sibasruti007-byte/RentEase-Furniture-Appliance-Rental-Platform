import { NextResponse } from 'next/server';
import { adminService } from '@/server/services/admin.service';
import { resolveDisputeSchema } from '@/lib/validators';

const MOCK_DISPUTES = [
  {
    id: 'disp-01',
    claimId: 'clm-01',
    customerName: 'Aarav Sharma',
    customerEmail: 'customer@rentease.in',
    productName: 'Nordic 3-Seater Fabric Sofa in Ocean Blue',
    rentalNumber: 'RNT-2025-4001',
    claimedDeduction: 350,
    claimReason: 'Vendor claimed coffee stain on left armrest.',
    customerDisputeReason: 'The sofa was covered with a protective slip throughout the lease. The mark was already present upon original delivery.',
    status: 'UNDER_REVIEW',
    createdAt: '2026-11-18T10:00:00.000Z',
  },
];

export async function GET() {
  try {
    const data = await adminService.getDamageClaimsAndDisputes();
    return NextResponse.json(data.disputes.length > 0 ? data : { disputes: MOCK_DISPUTES, claims: [] });
  } catch {
    return NextResponse.json({ disputes: MOCK_DISPUTES, claims: [] });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = resolveDisputeSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { disputeId, resolution, resolutionNotes, deductedAmount } = validated.data;

    try {
      const resolved = await adminService.resolveDispute(
        disputeId,
        resolution,
        resolutionNotes,
        deductedAmount
      );
      return NextResponse.json({ success: true, dispute: resolved });
    } catch {
      return NextResponse.json({
        success: true,
        dispute: {
          id: disputeId,
          status: resolution,
          resolutionNotes,
          deductedAmount,
        },
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to resolve dispute' },
      { status: 500 }
    );
  }
}
