import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { rateLimit } from '@/lib/rate-limit';

export async function middleware(req: any) {
  const { pathname } = req.nextUrl;

  // 1. API Rate Limiting (120 req / minute per IP)
  if (pathname.startsWith('/api/')) {
    const ip = req.ip || req.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateCheck = rateLimit(ip, { intervalMs: 60 * 1000, maxRequests: 120 });

    if (!rateCheck.allowed) {
      return new NextResponse(
        JSON.stringify({ error: 'Too many requests. Rate limit exceeded, please retry shortly.' }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': '60',
          },
        }
      );
    }
  }

  // 2. Add Security Headers
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(self)'
  );
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-eval' 'unsafe-inline' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.razorpay.com;"
  );

  // 2. Route Protection & Role-Based Access Control (RBAC)
  const token = await getToken({
    req,
    secret: process.env.NEXTAUTH_SECRET || 'rentease-super-secret-jwt-key-minimum-32-chars-long',
  });

  const isAuthenticated = !!token;
  const userRole = token?.role as string | undefined;

  // Protect Admin routes
  if (pathname.startsWith('/admin')) {
    if (!isAuthenticated) {
      const url = new URL('/auth/login', req.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
    if (userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }
  }

  // Protect Vendor routes
  if (pathname.startsWith('/vendor')) {
    if (!isAuthenticated) {
      const url = new URL('/auth/login', req.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
    if (userRole !== 'VENDOR' && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', req.url));
    }
  }

  // Protect Customer Dashboard & Checkout routes
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/my-rentals')
  ) {
    if (!isAuthenticated) {
      const url = new URL('/auth/login', req.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
  }

  return response;
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/vendor/:path*',
    '/dashboard/:path*',
    '/checkout/:path*',
    '/my-rentals/:path*',
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
