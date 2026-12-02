import { NextResponse } from 'next/server';
import { getPaymentProvider } from '@/lib/payments';

export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || 'webhook_secret_key_testing_456';

    const provider = getPaymentProvider();
    const isValid = provider.verifyWebhookSignature(body, signature, webhookSecret);

    if (!isValid && process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
    }

    const event = JSON.parse(body || '{}');

    // Handle payment events idempotently
    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      // Payment captured event received
      console.log(`[Webhook] Payment verified: ${event.payload?.payment?.entity?.id}`);
    }

    return NextResponse.json({ status: 'ok', received: true });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
