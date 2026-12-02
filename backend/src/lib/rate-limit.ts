/**
 * Lightweight in-memory sliding window rate limiter for API protection
 */
interface RateLimitRecord {
  count: number;
  resetTime: number;
}

const rateLimitStore = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
  intervalMs?: number; // Time window in milliseconds (default: 60s)
  maxRequests?: number; // Max requests allowed per window (default: 60)
}

export function rateLimit(identifier: string, options: RateLimitOptions = {}) {
  const { intervalMs = 60 * 1000, maxRequests = 60 } = options;
  const now = Date.now();

  const record = rateLimitStore.get(identifier);

  if (!record || now > record.resetTime) {
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + intervalMs,
    });
    return {
      allowed: true,
      remaining: maxRequests - 1,
      resetTime: now + intervalMs,
    };
  }

  if (record.count >= maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      resetTime: record.resetTime,
    };
  }

  record.count += 1;
  return {
    allowed: true,
    remaining: maxRequests - record.count,
    resetTime: record.resetTime,
  };
}
