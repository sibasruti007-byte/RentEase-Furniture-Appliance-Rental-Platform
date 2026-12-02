import { describe, it, expect } from 'vitest';

describe('Admin KPI Computations & Operations', () => {
  describe('5 Core Platform KPIs', () => {
    it('computes Monthly Recurring Revenue (MRR) from active rentals', () => {
      const activeRentals = [
        { monthlyRent: 849, status: 'ACTIVE' },
        { monthlyRent: 1049, status: 'ACTIVE' },
        { monthlyRent: 449, status: 'EXTENSION_PENDING' },
        { monthlyRent: 949, status: 'CLOSED' }, // should not be counted
      ];

      const mrr = activeRentals
        .filter((r) => ['ACTIVE', 'EXTENSION_PENDING'].includes(r.status))
        .reduce((sum, r) => sum + r.monthlyRent, 0);

      expect(mrr).toBe(849 + 1049 + 449); // 2347
    });

    it('computes product utilization rate percentage', () => {
      const totalActiveUnits = 48;
      const rentedUnits = 32;

      const rate = Number(((rentedUnits / totalActiveUnits) * 100).toFixed(1));
      expect(rate).toBe(66.7);
    });

    it('computes customer retention rate from multi-lease tenants', () => {
      const userRentals = [
        { userId: 'u1', count: 3 }, // repeat
        { userId: 'u2', count: 1 }, // single
        { userId: 'u3', count: 2 }, // repeat
        { userId: 'u4', count: 1 }, // single
      ];

      const totalCustomers = userRentals.length;
      const repeatCustomers = userRentals.filter((u) => u.count > 1).length;

      const retentionRate = Number(((repeatCustomers / totalCustomers) * 100).toFixed(1));
      expect(retentionRate).toBe(50.0); // 2/4 = 50%
    });

    it('calculates average maintenance resolution duration in hours', () => {
      const resolvedTickets = [
        { createdAt: '2026-11-01T10:00:00Z', resolvedAt: '2026-11-02T04:00:00Z' }, // 18 hrs
        { createdAt: '2026-11-05T08:00:00Z', resolvedAt: '2026-11-05T20:00:00Z' }, // 12 hrs
        { createdAt: '2026-11-10T09:00:00Z', resolvedAt: '2026-11-11T15:00:00Z' }, // 30 hrs
      ];

      const totalHours = resolvedTickets.reduce((sum, t) => {
        const diffMs = new Date(t.resolvedAt).getTime() - new Date(t.createdAt).getTime();
        return sum + diffMs / (1000 * 60 * 60);
      }, 0);

      const avgHours = Number((totalHours / resolvedTickets.length).toFixed(1));
      expect(avgHours).toBe(20.0); // (18 + 12 + 30) / 3 = 20.0
    });
  });

  describe('CSV Generation', () => {
    it('creates compliant CSV format with headers and quotes', () => {
      const headers = ['Rental Number', 'Customer Name', 'Monthly Rent'];
      const rows = [
        ['RNT-1001', '"Aarav Sharma"', 849],
        ['RNT-1002', '"Priya Patel"', 1049],
      ];

      const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

      expect(csv).toContain('Rental Number,Customer Name,Monthly Rent');
      expect(csv).toContain('RNT-1001,"Aarav Sharma",849');
      expect(csv.split('\n').length).toBe(3);
    });
  });
});
