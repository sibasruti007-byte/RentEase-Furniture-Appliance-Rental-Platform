import { describe, it, expect } from 'vitest';
import { rateLimit } from '@/lib/rate-limit';

describe('API Rate Limiter', () => {
  it('allows requests within the threshold', () => {
    const ip = '192.168.1.100';
    const res1 = rateLimit(ip, { maxRequests: 3, intervalMs: 1000 });
    expect(res1.allowed).toBe(true);
    expect(res1.remaining).toBe(2);

    const res2 = rateLimit(ip, { maxRequests: 3, intervalMs: 1000 });
    expect(res2.allowed).toBe(true);
    expect(res2.remaining).toBe(1);

    const res3 = rateLimit(ip, { maxRequests: 3, intervalMs: 1000 });
    expect(res3.allowed).toBe(true);
    expect(res3.remaining).toBe(0);
  });

  it('blocks requests once threshold is exceeded', () => {
    const ip = '192.168.1.101';
    rateLimit(ip, { maxRequests: 2, intervalMs: 1000 });
    rateLimit(ip, { maxRequests: 2, intervalMs: 1000 });

    const blocked = rateLimit(ip, { maxRequests: 2, intervalMs: 1000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
