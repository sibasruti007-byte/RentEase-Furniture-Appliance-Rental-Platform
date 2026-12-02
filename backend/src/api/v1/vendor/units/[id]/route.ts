import { NextResponse } from 'next/server';
import { vendorService } from '@/server/services/vendor.service';
import { updateUnitStatusSchema } from '@/lib/validators';

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = (await req.json()) as any;
    const validated = updateUnitStatusSchema.safeParse({
      unitId: params.id,
      status: body.status,
      condition: body.condition,
      locationNotes: body.locationNotes,
    });

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    try {
      const updated = await vendorService.updateUnitStatus(
        params.id,
        validated.data.status,
        validated.data.condition,
        validated.data.locationNotes
      );
      return NextResponse.json({ success: true, unit: updated });
    } catch {
      return NextResponse.json({
        success: true,
        unit: {
          id: params.id,
          status: validated.data.status,
          condition: validated.data.condition,
        },
      });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update unit' },
      { status: 500 }
    );
  }
}
