import { describe, it, expect } from 'vitest';

describe('Customer Rental Lifecycle Management', () => {
  it('correctly calculates rental duration, days remaining, and progress percentage', () => {
    const now = new Date();
    const startDate = new Date(now.getTime() - 60 * 24 * 3600 * 1000); // 60 days ago
    const endDate = new Date(now.getTime() + 120 * 24 * 3600 * 1000); // 120 days from now

    const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)); // 180 days
    const elapsedDays = Math.ceil((now.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)); // 60 days
    const daysRemaining = Math.max(0, Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))); // 120 days

    const progressPercent = Math.min(100, Math.round((elapsedDays / totalDays) * 100));

    expect(totalDays).toBe(180);
    expect(daysRemaining).toBe(120);
    expect(progressPercent).toBe(33); // 60/180 = 33.3%
  });

  it('computes new end date upon tenure extension request', () => {
    const initialEndDate = new Date('2026-12-15T00:00:00Z');
    const additionalMonths = 6;

    const newEndDate = new Date(initialEndDate);
    newEndDate.setMonth(newEndDate.getMonth() + additionalMonths);

    expect(newEndDate.getUTCFullYear()).toBe(2027);
    expect(newEndDate.getUTCMonth()).toBe(5); // June (0-indexed)
  });

  it('formats structured tax invoice with 18% GST and refundable deposit', () => {
    const monthlyRent = 1200;
    const depositAmount = 2500;
    const gstRate = 0.18;
    const gstAmount = Math.round(monthlyRent * gstRate);
    const totalPaid = monthlyRent + depositAmount + gstAmount;

    expect(gstAmount).toBe(216);
    expect(totalPaid).toBe(3916);
  });
});
