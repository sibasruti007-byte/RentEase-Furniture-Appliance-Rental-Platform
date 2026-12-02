import { describe, it, expect } from 'vitest';
import bcrypt from 'bcryptjs';

describe('Auth & RBAC Security Layer', () => {
  it('correctly hashes and verifies passwords using bcrypt', async () => {
    const rawPassword = 'Password123!';
    const hash = await bcrypt.hash(rawPassword, 10);

    expect(hash).not.toBe(rawPassword);
    expect(hash.startsWith('$2')).toBe(true);

    const isMatch = await bcrypt.compare(rawPassword, hash);
    expect(isMatch).toBe(true);

    const isMismatch = await bcrypt.compare('WrongPassword456!', hash);
    expect(isMismatch).toBe(false);
  });

  describe('RBAC Route Permission Matrix', () => {
    const canAccessRoute = (role: 'CUSTOMER' | 'VENDOR' | 'ADMIN', pathname: string) => {
      if (pathname.startsWith('/admin')) {
        return role === 'ADMIN';
      }
      if (pathname.startsWith('/vendor')) {
        return role === 'VENDOR' || role === 'ADMIN';
      }
      if (pathname.startsWith('/dashboard') || pathname.startsWith('/checkout') || pathname.startsWith('/my-rentals')) {
        return ['CUSTOMER', 'VENDOR', 'ADMIN'].includes(role);
      }
      return true;
    };

    it('grants ADMIN access to admin, vendor, and customer routes', () => {
      expect(canAccessRoute('ADMIN', '/admin/analytics')).toBe(true);
      expect(canAccessRoute('ADMIN', '/admin/disputes')).toBe(true);
      expect(canAccessRoute('ADMIN', '/vendor/inventory')).toBe(true);
      expect(canAccessRoute('ADMIN', '/dashboard/rentals')).toBe(true);
    });

    it('blocks VENDOR and CUSTOMER from accessing /admin', () => {
      expect(canAccessRoute('VENDOR', '/admin')).toBe(false);
      expect(canAccessRoute('CUSTOMER', '/admin')).toBe(false);
      expect(canAccessRoute('CUSTOMER', '/admin/analytics')).toBe(false);
    });

    it('grants VENDOR access to /vendor routes but blocks CUSTOMER', () => {
      expect(canAccessRoute('VENDOR', '/vendor/inventory')).toBe(true);
      expect(canAccessRoute('VENDOR', '/vendor/tasks')).toBe(true);
      expect(canAccessRoute('CUSTOMER', '/vendor/inventory')).toBe(false);
    });

    it('grants CUSTOMER access to rental dashboard & checkout', () => {
      expect(canAccessRoute('CUSTOMER', '/dashboard/rentals')).toBe(true);
      expect(canAccessRoute('CUSTOMER', '/checkout')).toBe(true);
    });
  });
});
