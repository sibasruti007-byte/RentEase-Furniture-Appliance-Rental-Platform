import { describe, it, expect } from 'vitest';
import { MockPaymentProvider } from '@/lib/payments/mock-provider';
import { getPaymentProvider } from '@/lib/payments';

describe('PaymentProvider Abstraction & Mock Provider', () => {
  const provider = new MockPaymentProvider();

  it('initializes order successfully with INR currency', async () => {
    const result = await provider.createOrder({
      amount: 2500,
      currency: 'INR',
      receipt: 'order_test_123',
    });

    expect(result.provider).toBe('MOCK');
    expect(result.amount).toBe(2500);
    expect(result.currency).toBe('INR');
    expect(result.razorpayOrderId).toBeDefined();
    expect(result.orderId).toBe('order_test_123');
  });

  it('verifies simulated payments successfully', async () => {
    const verification = await provider.verifyPayment({
      orderId: 'order_test_123',
      razorpay_payment_id: 'pay_valid_999',
      razorpay_order_id: 'order_mock_999',
    });

    expect(verification.verified).toBe(true);
    expect(verification.status).toBe('SUCCESS');
    expect(verification.paymentId).toBe('pay_valid_999');
  });

  it('fails verification when test payment is marked as decline', async () => {
    const verification = await provider.verifyPayment({
      orderId: 'order_test_123',
      razorpay_payment_id: 'fail_insufficient_funds',
    });

    expect(verification.verified).toBe(false);
    expect(verification.status).toBe('FAILED');
    expect(verification.errorMessage).toContain('declined');
  });

  it('verifies webhook HMAC signatures accurately', () => {
    const secret = 'test_webhook_secret_key';
    const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { id: 'pay_123' } } });
    
    // Compute valid signature
    const crypto = require('crypto');
    const validSignature = crypto.createHmac('sha256', secret).update(body).digest('hex');

    const isValid = provider.verifyWebhookSignature(body, validSignature, secret);
    expect(isValid).toBe(true);

    const isInvalid = provider.verifyWebhookSignature(body, 'tampered_signature', secret);
    expect(isInvalid).toBe(false);
  });

  it('processes refund requests cleanly', async () => {
    const refund = await provider.processRefund({
      paymentId: 'pay_123',
      amount: 1500,
      reason: 'Security deposit refund after return',
    });

    expect(refund.success).toBe(true);
    expect(refund.status).toBe('PROCESSED');
    expect(refund.amount).toBe(1500);
  });

  it('getPaymentProvider returns mock provider during tests', () => {
    const currentProvider = getPaymentProvider();
    expect(currentProvider.name).toBe('MOCK');
  });
});
