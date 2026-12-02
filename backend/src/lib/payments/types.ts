export interface PaymentInitiationResult {
  provider: 'RAZORPAY' | 'MOCK';
  orderId: string;
  amount: number;
  currency: string;
  keyId?: string;
  razorpayOrderId?: string;
  notes?: Record<string, string>;
}

export interface PaymentVerificationPayload {
  razorpay_order_id?: string;
  razorpay_payment_id?: string;
  razorpay_signature?: string;
  idempotencyKey?: string;
  orderId: string;
}

export interface PaymentVerificationResult {
  verified: boolean;
  paymentId: string;
  orderId: string;
  amount?: number;
  status: 'SUCCESS' | 'FAILED';
  errorMessage?: string;
}

export interface WebhookVerificationResult {
  isValid: boolean;
  event: string;
  payload: any;
}

export interface RefundResult {
  success: boolean;
  refundId: string;
  amount: number;
  status: 'PENDING' | 'PROCESSED' | 'FAILED';
}

export interface PaymentProvider {
  name: string;
  createOrder(params: {
    amount: number;
    currency: string;
    receipt: string;
    notes?: Record<string, string>;
  }): Promise<PaymentInitiationResult>;

  verifyPayment(payload: PaymentVerificationPayload): Promise<PaymentVerificationResult>;

  verifyWebhookSignature(
    body: string,
    signature: string,
    secret: string
  ): boolean;

  processRefund(params: {
    paymentId: string;
    amount: number;
    reason?: string;
  }): Promise<RefundResult>;
}
