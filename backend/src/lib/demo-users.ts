import crypto from 'crypto';
import bcrypt from 'bcryptjs';

export interface DemoUserRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'CUSTOMER' | 'VENDOR' | 'ADMIN';
  passwordHash: string;
}

export const DEMO_ACCOUNT_PASSWORD = 'Password123!';
export const DEMO_REG_COOKIE = 'rentease_demo_reg';

// Pre-computed accounts matching seed.ts and Quick Fill Demo buttons
const SEEDED_DEMO_USERS: Array<Omit<DemoUserRecord, 'passwordHash'> & { plainPassword: string }> = [
  {
    id: 'demo-customer-1',
    name: 'Aarav Sharma',
    email: 'customer@rentease.in',
    phone: '+919876543210',
    role: 'CUSTOMER',
    plainPassword: DEMO_ACCOUNT_PASSWORD,
  },
  {
    id: 'demo-vendor-1',
    name: 'Rajesh Urban Living Solutions',
    email: 'vendor@rentease.in',
    phone: '+919876543211',
    role: 'VENDOR',
    plainPassword: DEMO_ACCOUNT_PASSWORD,
  },
  {
    id: 'demo-admin-1',
    name: 'RentEase Master Admin',
    email: 'admin@rentease.in',
    phone: '+919876543212',
    role: 'ADMIN',
    plainPassword: DEMO_ACCOUNT_PASSWORD,
  },
  {
    id: 'demo-customer-2',
    name: 'Priya Patel',
    email: 'priya@gmail.com',
    phone: '+919876543215',
    role: 'CUSTOMER',
    plainPassword: DEMO_ACCOUNT_PASSWORD,
  },
  {
    id: 'demo-customer-3',
    name: 'Rohan Verma',
    email: 'rohan.v@gmail.com',
    phone: '+919876543216',
    role: 'CUSTOMER',
    plainPassword: DEMO_ACCOUNT_PASSWORD,
  },
];

declare global {
  // eslint-disable-next-line no-var
  var __renteaseDemoUsers: Map<string, DemoUserRecord> | undefined;
}

function getDemoStore(): Map<string, DemoUserRecord> {
  if (!globalThis.__renteaseDemoUsers) {
    globalThis.__renteaseDemoUsers = new Map<string, DemoUserRecord>();
  }
  return globalThis.__renteaseDemoUsers;
}

function getSigningSecret(): string {
  return process.env.NEXTAUTH_SECRET || 'rentease-super-secret-jwt-key-minimum-32-chars-long';
}

export function isDatabaseUnavailableError(err: unknown): boolean {
  const msg = String((err as any)?.message || err || '');
  return (
    !process.env.DATABASE_URL ||
    msg.includes('Environment variable not found: DATABASE_URL') ||
    msg.includes("Can't reach database server") ||
    msg.includes('PrismaClientInitializationError') ||
    msg.includes('ECONNREFUSED')
  );
}

export function serializeSignedDemoUserCookie(user: DemoUserRecord): string {
  const payload = Buffer.from(JSON.stringify(user), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function parseSignedDemoUserCookie(cookieHeader: string | null | undefined): DemoUserRecord | null {
  if (!cookieHeader) return null;
  const match = cookieHeader
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${DEMO_REG_COOKIE}=`));
  if (!match) return null;

  const rawValue = decodeURIComponent(match.slice(DEMO_REG_COOKIE.length + 1));
  const dotIdx = rawValue.indexOf('.');
  if (dotIdx <= 0) return null;

  const payload = rawValue.slice(0, dotIdx);
  const sig = rawValue.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(payload).digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as DemoUserRecord;
    if (!parsed?.email || !parsed?.passwordHash) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function registerDemoUser(user: DemoUserRecord): DemoUserRecord {
  const normalized = { ...user, email: user.email.toLowerCase() };
  getDemoStore().set(normalized.email, normalized);
  return normalized;
}

export function findDemoUserByEmail(
  email: string,
  cookieHeader?: string | null
): { record: DemoUserRecord; verifyPassword: (plain: string) => Promise<boolean> } | null {
  const normalizedEmail = email.toLowerCase();

  const seeded = SEEDED_DEMO_USERS.find((u) => u.email === normalizedEmail);
  if (seeded) {
    return {
      record: {
        id: seeded.id,
        name: seeded.name,
        email: seeded.email,
        phone: seeded.phone,
        role: seeded.role,
        passwordHash: '',
      },
      verifyPassword: async (plain: string) => plain === seeded.plainPassword,
    };
  }

  const inMemory = getDemoStore().get(normalizedEmail);
  if (inMemory) {
    return {
      record: inMemory,
      verifyPassword: (plain: string) => bcrypt.compare(plain, inMemory.passwordHash),
    };
  }

  const cookieUser = parseSignedDemoUserCookie(cookieHeader);
  if (cookieUser && cookieUser.email.toLowerCase() === normalizedEmail) {
    return {
      record: cookieUser,
      verifyPassword: (plain: string) => bcrypt.compare(plain, cookieUser.passwordHash),
    };
  }

  return null;
}
