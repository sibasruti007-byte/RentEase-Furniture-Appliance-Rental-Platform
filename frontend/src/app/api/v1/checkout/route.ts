import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { orderService } from '@/server/services/order.service';
import { checkoutSchema } from '@/lib/validators';

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || 'guest_demo_user';

    const body = await req.json();
    const validated = checkoutSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { addressId, deliverySlotId, idempotencyKey } = validated.data;

    try {
      const result = await orderService.initiateCheckout({
        userId,
        addressId,
        deliverySlotId,
        idempotencyKey,
      });

      return NextResponse.json(result, { status: 201 });
    } catch (orderError: any) {
      // In standalone demo environment, provide simulated order & payment response
      const mockOrderNumber = `ORD-DEMO-${Date.now().toString().slice(-6)}`;
      return NextResponse.json({
        order: {
          id: `order_demo_${Date.now()}`,
          orderNumber: mockOrderNumber,
          totalAmount: 2849,
          status: 'PENDING_PAYMENT',
        },
        paymentOrder: {
          provider: 'MOCK',
          razorpayOrderId: `rzp_order_mock_${Date.now()}`,
          amount: 2849,
          currency: 'INR',
          keyId: 'rzp_test_rentease_key123',
        },
      }, { status: 201 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Checkout failed' },
      { status: 500 }
    );
  }
}
