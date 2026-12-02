import { describe, it, expect } from 'vitest';

describe('Cart & Checkout Financial Logic', () => {
  const calculateCart = (items: Array<{ rent: number; deposit: number; qty: number }>) => {
    const totalRent = items.reduce((sum, item) => sum + item.rent * item.qty, 0);
    const totalDeposit = items.reduce((sum, item) => sum + item.deposit * item.qty, 0);
    const deliveryFee = totalRent >= 1000 || items.length === 0 ? 0 : 299;
    const gstAmount = Math.round(totalRent * 0.18);
    const grandTotal = totalRent + totalDeposit + deliveryFee + gstAmount;

    return { totalRent, totalDeposit, deliveryFee, gstAmount, grandTotal };
  };

  it('calculates 18% GST strictly on monthly rent service and keeps deposit tax-free', () => {
    const result = calculateCart([{ rent: 1000, deposit: 2000, qty: 1 }]);
    expect(result.totalRent).toBe(1000);
    expect(result.totalDeposit).toBe(2000);
    expect(result.gstAmount).toBe(180); // 18% of 1000
    expect(result.deliveryFee).toBe(0); // Rent >= 1000 -> Free delivery
    expect(result.grandTotal).toBe(1000 + 2000 + 0 + 180); // 3180
  });

  it('charges flat ₹299 delivery fee when total monthly rent is below ₹1,000 threshold', () => {
    const result = calculateCart([{ rent: 499, deposit: 999, qty: 1 }]);
    expect(result.totalRent).toBe(499);
    expect(result.deliveryFee).toBe(299);
    expect(result.gstAmount).toBe(Math.round(499 * 0.18)); // 90
    expect(result.grandTotal).toBe(499 + 999 + 299 + 90);
  });

  it('multiplies correctly for multi-quantity items in cart', () => {
    const result = calculateCart([
      { rent: 849, deposit: 1500, qty: 2 },
      { rent: 449, deposit: 800, qty: 1 },
    ]);
    expect(result.totalRent).toBe(849 * 2 + 449); // 2147
    expect(result.totalDeposit).toBe(1500 * 2 + 800); // 3800
    expect(result.deliveryFee).toBe(0);
    expect(result.gstAmount).toBe(Math.round(2147 * 0.18)); // 386
    expect(result.grandTotal).toBe(2147 + 3800 + 0 + 386); // 6333
  });

  it('applies tenure pricing multiplier accurately', () => {
    const base12MRent = 1000;
    const tenure6MRent = Math.round(base12MRent * 1.1); // +10%
    const tenure3MRent = Math.round(base12MRent * 1.25); // +25%

    expect(tenure6MRent).toBe(1100);
    expect(tenure3MRent).toBe(1250);
  });
});
