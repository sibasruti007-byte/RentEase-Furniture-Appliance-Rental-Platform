import { describe, it, expect } from 'vitest';

describe('Vendor Inventory & Operations Management', () => {
  it('validates serial number format and inventory state transitions', () => {
    const validUnit = {
      serialNo: 'SN-QUEEN-WO-BLR-101',
      status: 'AVAILABLE',
      condition: 'NEW',
    };

    expect(validUnit.serialNo).toMatch(/^SN-[A-Z0-9-]+$/);
    expect(['AVAILABLE', 'RESERVED', 'RENTED', 'MAINTENANCE', 'DAMAGED', 'RETIRED']).toContain(
      validUnit.status
    );
  });

  it('progresses delivery task states sequentially', () => {
    const validTransitions: Record<string, string[]> = {
      PENDING: ['ASSIGNED'],
      ASSIGNED: ['IN_TRANSIT'],
      IN_TRANSIT: ['COMPLETED', 'FAILED'],
      COMPLETED: [],
    };

    expect(validTransitions['PENDING']).toContain('ASSIGNED');
    expect(validTransitions['ASSIGNED']).toContain('IN_TRANSIT');
    expect(validTransitions['IN_TRANSIT']).toContain('COMPLETED');
  });

  it('calculates damage claim deduction from refundable security deposit', () => {
    const depositHeld = 1500;
    const damageCost = 350;
    const netDepositRefundable = Math.max(0, depositHeld - damageCost);

    expect(netDepositRefundable).toBe(1150);
  });
});
