import crypto from 'crypto';
import {
  PaymentProvider,
  PaymentInitiationResult,
  PaymentVerificationPayload,
  PaymentVerificationResult,
  RefundResult,
} from './types';

/**
 * MockPaymentProvider for testing, CI environments, and local sandbox development.
 * Simulates real Razorpay behaviors including signature verification and refunds.
 */
export class MockPaymentProvider implements PaymentProvider {
  name = 'MOCK';

  async createOrder(params: {
    amount: number;
    currency: string;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<PaymentInitiationResult> {
    const mockOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    return {
      provider: 'MOCK',
      orderId: params.receipt,
      razorpayOrderId: mockOrderId,
      amount: params.amount,
      currency: params.currency,
      keyId: 'rzp_test_mock_key_001',
      notes: params.notes,
    };
  }

  async verifyPayment(payload: PaymentVerificationPayload): Promise<PaymentVerificationResult> {
    // In mock provider, if paymentId starts with 'fail_', mark as failed
    if (payload.razorpay_payment_id?.startsWith('fail_')) {
      return {
        verified: false,
        paymentId: payload.razorpay_payment_id,
        orderId: payload.orderId,
        status: 'FAILED',
        errorMessage: 'Mock payment was simulated as declined',
      };
    }

    return {
      verified: true,
      paymentId: payload.razorpay_payment_id || `pay_mock_${Date.now()}`,
      orderId: payload.orderId,
      status: 'SUCCESS',
    };
  }

  verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
    if (!signature || !secret) return false;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature);
    const actualBuf = Buffer.from(signature);

    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  }

  async processRefund(params: {
    paymentId: string;
    amount: number;
    reason?: string;
  }): Promise<RefundResult> {
    return {
      success: true,
      refundId: `rfnd_mock_${Date.now()}`,
      amount: params.amount,
      status: 'PROCESSED',
    };
  }
}
