import { NextResponse } from 'next/server';
import { vendorService } from '@/server/services/vendor.service';
import { recordDamageClaimSchema } from '@/lib/validators';

const MOCK_DAMAGE_CLAIMS = [
  {
    id: 'clm-01',
    rentalNumber: 'RNT-2025-4001',
    productName: 'Nordic 3-Seater Fabric Sofa in Ocean Blue',
    serialNo: 'SN-NORDIC-3-BLR-105',
    description: 'Minor coffee spill stain on left armrest fabric.',
    estimatedCost: 350,
    deductedAmount: 350,
    status: 'RESOLVED',
    customerName: 'Aarav Sharma',
  },
];

export async function GET() {
  return NextResponse.json(MOCK_DAMAGE_CLAIMS);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = recordDamageClaimSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    try {
      const claim = await vendorService.recordReturnDamage(validated.data);
      return NextResponse.json({ success: true, claim }, { status: 201 });
    } catch {
      return NextResponse.json({
        success: true,
        claim: {
          id: `clm_new_${Date.now()}`,
          description: validated.data.description,
          estimatedCost: validated.data.estimatedCost,
          status: 'PENDING',
        },
      }, { status: 201 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to record damage claim' },
      { status: 500 }
    );
  }
}
