import { PaymentProvider } from './types';
import { MockPaymentProvider } from './mock-provider';
import { RazorpayPaymentProvider } from './razorpay-provider';

// Singleton instance selector based on environment
let paymentProviderInstance: PaymentProvider | null = null;

export function getPaymentProvider(): PaymentProvider {
  if (paymentProviderInstance) {
    return paymentProviderInstance;
  }

  // Use MockPaymentProvider if in test or if RAZORPAY_KEY_ID is not configured
  const useMock =
    process.env.NODE_ENV === 'test' ||
    !process.env.RAZORPAY_KEY_ID ||
    process.env.RAZORPAY_KEY_ID.includes('test_mock') ||
    process.env.PAYMENT_PROVIDER === 'mock';

  if (useMock) {
    paymentProviderInstance = new MockPaymentProvider();
  } else {
    paymentProviderInstance = new RazorpayPaymentProvider();
  }

  return paymentProviderInstance;
}

export * from './types';
export * from './mock-provider';
export * from './razorpay-provider';
