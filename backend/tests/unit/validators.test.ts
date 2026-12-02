import { describe, it, expect } from 'vitest';
import {
  registerSchema,
  loginSchema,
  pincodeCheckSchema,
  addToCartSchema,
  createMaintenanceTicketSchema,
  checkoutSchema,
} from '@/lib/validators';

describe('Zod Input Validation Layer', () => {
  describe('registerSchema', () => {
    it('accepts valid Indian customer registration', () => {
      const valid = {
        name: 'Aarav Sharma',
        email: 'aarav@rentease.in',
        phone: '9876543210',
        password: 'Password123!',
        role: 'CUSTOMER',
      };

      const result = registerSchema.safeParse(valid);
      expect(result.success).toBe(true);
    });

    it('rejects invalid Indian phone numbers', () => {
      const invalid = {
        name: 'Aarav Sharma',
        email: 'aarav@rentease.in',
        phone: '12345', // Invalid
        password: 'Password123!',
      };

      const result = registerSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('enforces password complexity (uppercase, lowercase, number, min 8 chars)', () => {
      const weakPassword = {
        name: 'Aarav Sharma',
        email: 'aarav@rentease.in',
        phone: '9876543210',
        password: 'password', // Missing uppercase and number
      };

      const result = registerSchema.safeParse(weakPassword);
      expect(result.success).toBe(false);
    });
  });

  describe('pincodeCheckSchema', () => {
    it('validates 6-digit Indian PIN codes', () => {
      expect(pincodeCheckSchema.safeParse({ pincode: '560034' }).success).toBe(true);
      expect(pincodeCheckSchema.safeParse({ pincode: '400001' }).success).toBe(true);
      expect(pincodeCheckSchema.safeParse({ pincode: '56003' }).success).toBe(false); // 5 digits
      expect(pincodeCheckSchema.safeParse({ pincode: 'ABC123' }).success).toBe(false); // Non-digit
    });
  });

  describe('addToCartSchema', () => {
    it('only permits supported tenures: 3, 6, 12 months', () => {
      expect(
        addToCartSchema.safeParse({ productId: 'prod_1', tenureMonths: 3, quantity: 1 }).success
      ).toBe(true);
      expect(
        addToCartSchema.safeParse({ productId: 'prod_1', tenureMonths: 6, quantity: 1 }).success
      ).toBe(true);
      expect(
        addToCartSchema.safeParse({ productId: 'prod_1', tenureMonths: 12, quantity: 1 }).success
      ).toBe(true);
      expect(
        addToCartSchema.safeParse({ productId: 'prod_1', tenureMonths: 5, quantity: 1 }).success
      ).toBe(false);
    });
  });

  describe('checkoutSchema', () => {
    it('requires address, slot, and idempotency key', () => {
      const valid = {
        addressId: 'addr_123',
        deliverySlotId: 'slot_456',
        idempotencyKey: 'idem_key_unique_888',
      };
      expect(checkoutSchema.safeParse(valid).success).toBe(true);

      const invalid = {
        addressId: 'addr_123',
      };
      expect(checkoutSchema.safeParse(invalid).success).toBe(false);
    });
  });

  describe('createMaintenanceTicketSchema', () => {
    it('requires detailed description and valid priority', () => {
      const valid = {
        rentalId: 'rnt_1',
        issue: 'Cooling reduced on bottom shelf',
        description: 'The bottom refrigerator tray is not maintaining temperature properly.',
        priority: 'HIGH',
      };
      expect(createMaintenanceTicketSchema.safeParse(valid).success).toBe(true);
    });
  });
});
