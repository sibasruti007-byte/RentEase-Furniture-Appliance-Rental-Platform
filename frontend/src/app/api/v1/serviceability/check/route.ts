import { NextResponse } from 'next/server';
import { catalogService } from '@/server/services/catalog.service';
import { pincodeCheckSchema } from '@/lib/validators';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const pincode = searchParams.get('pincode') || '';

    const validated = pincodeCheckSchema.safeParse({ pincode });
    if (!validated.success) {
      return NextResponse.json(
        { isServiceable: false, error: 'Enter a valid 6-digit Indian PIN code' },
        { status: 400 }
      );
    }

    const result = await catalogService.checkPincode(validated.data.pincode);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { isServiceable: false, error: error?.message || 'Serviceability check failed' },
      { status: 500 }
    );
  }
}
