import { NextResponse } from 'next/server';
import { adminService } from '@/server/services/admin.service';

const MOCK_USERS = [
  {
    id: 'user-01',
    name: 'Aarav Sharma',
    email: 'customer@rentease.in',
    phone: '+919876543210',
    role: 'CUSTOMER',
    createdAt: '2026-01-15T10:00:00.000Z',
    _count: { rentals: 3, orders: 2 },
  },
  {
    id: 'user-02',
    name: 'Priya Patel',
    email: 'priya@gmail.com',
    phone: '+919876543215',
    role: 'CUSTOMER',
    createdAt: '2026-03-20T14:30:00.000Z',
    _count: { rentals: 1, orders: 1 },
  },
  {
    id: 'user-03',
    name: 'Rajesh Urban Living Solutions',
    email: 'vendor@rentease.in',
    phone: '+919876543211',
    role: 'VENDOR',
    createdAt: '2025-11-01T09:00:00.000Z',
    _count: { rentals: 0, orders: 0 },
  },
  {
    id: 'user-04',
    name: 'RentEase Master Admin',
    email: 'admin@rentease.in',
    phone: '+919876543212',
    role: 'ADMIN',
    createdAt: '2025-10-01T08:00:00.000Z',
    _count: { rentals: 0, orders: 0 },
  },
];

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role') || undefined;
    const search = searchParams.get('search') || undefined;

    try {
      const data = await adminService.getUsers({ role, search });
      return NextResponse.json(data);
    } catch {
      let filtered = [...MOCK_USERS];
      if (role) filtered = filtered.filter((u) => u.role === role);
      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      }
      return NextResponse.json({ users: filtered, total: filtered.length, page: 1, totalPages: 1 });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch users' },
      { status: 500 }
    );
  }
}
