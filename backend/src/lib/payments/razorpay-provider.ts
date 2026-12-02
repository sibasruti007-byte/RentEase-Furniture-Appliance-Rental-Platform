import crypto from 'crypto';
import Razorpay from 'razorpay';
import {
  PaymentProvider,
  PaymentInitiationResult,
  PaymentVerificationPayload,
  PaymentVerificationResult,
  RefundResult,
} from './types';

/**
 * Production-ready Razorpay Provider implementation with HMAC SHA256 signature verification.
 */
export class RazorpayPaymentProvider implements PaymentProvider {
  name = 'RAZORPAY';
  private razorpay: Razorpay;
  private keySecret: string;

  constructor() {
    const keyId = process.env.RAZORPAY_KEY_ID || 'rzp_test_rentease_key123';
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || 'rzp_test_secret_abc123';

    this.razorpay = new Razorpay({
      key_id: keyId,
      key_secret: this.keySecret,
    });
  }

  async createOrder(params: {
    amount: number;
    currency: string;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<PaymentInitiationResult> {
    try {
      const order = await this.razorpay.orders.create({
        amount: Math.round(params.amount * 100), // Razorpay accepts amounts in paise
        currency: params.currency,
        receipt: params.receipt,
        notes: params.notes,
      });

      return {
        provider: 'RAZORPAY',
        orderId: params.receipt,
        razorpayOrderId: order.id,
        amount: params.amount,
        currency: params.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
        notes: params.notes,
      };
    } catch (error: any) {
      console.error('[RazorpayProvider] Failed to create order:', error);
      throw new Error(`Razorpay order creation failed: ${error?.message || error}`);
    }
  }

  async verifyPayment(payload: PaymentVerificationPayload): Promise<PaymentVerificationResult> {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = payload;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return {
          verified: false,
          paymentId: razorpay_payment_id || '',
          orderId: payload.orderId,
          status: 'FAILED',
          errorMessage: 'Missing Razorpay signature verification parameters',
        };
      }

      // Cryptographic verification: HMAC-SHA256(order_id + "|" + payment_id, secret)
      const data = `${razorpay_order_id}|${razorpay_payment_id}`;
      const expectedSignature = crypto
        .createHmac('sha256', this.keySecret)
        .update(data)
        .digest('hex');

      const expectedBuf = Buffer.from(expectedSignature);
      const actualBuf = Buffer.from(razorpay_signature);
      if (expectedBuf.length !== actualBuf.length) {
        return {
          verified: false,
          paymentId: razorpay_payment_id,
          orderId: payload.orderId,
          status: 'FAILED',
          errorMessage: 'Razorpay signature length mismatch',
        };
      }

      const isMatch = crypto.timingSafeEqual(expectedBuf, actualBuf);

      return {
        verified: isMatch,
        paymentId: razorpay_payment_id,
        orderId: payload.orderId,
        status: isMatch ? 'SUCCESS' : 'FAILED',
        errorMessage: isMatch ? undefined : 'Razorpay signature mismatch',
      };
    } catch (error: any) {
      return {
        verified: false,
        paymentId: payload.razorpay_payment_id || '',
        orderId: payload.orderId,
        status: 'FAILED',
        errorMessage: error?.message || 'Payment signature verification encountered an error',
      };
    }
  }

  verifyWebhookSignature(body: string, signature: string, secret: string): boolean {
    try {
      if (!signature || !secret) return false;
      const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');

      const expectedBuf = Buffer.from(expectedSignature);
      const actualBuf = Buffer.from(signature);
      if (expectedBuf.length !== actualBuf.length) return false;

      return crypto.timingSafeEqual(expectedBuf, actualBuf);
    } catch {
      return false;
    }
  }

  async processRefund(params: {
    paymentId: string;
    amount: number;
    reason?: string;
  }): Promise<RefundResult> {
    try {
      const refund = await this.razorpay.payments.refund(params.paymentId, {
        amount: Math.round(params.amount * 100),
        notes: {
          reason: params.reason || 'Security Deposit Refund',
        },
      });

      return {
        success: true,
        refundId: refund.id,
        amount: params.amount,
        status: 'PROCESSED',
      };
    } catch (error: any) {
      console.error('[RazorpayProvider] Refund failed:', error);
      return {
        success: false,
        refundId: '',
        amount: params.amount,
        status: 'FAILED',
      };
    }
  }
}
