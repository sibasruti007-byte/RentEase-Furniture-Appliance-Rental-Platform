import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const startTime = Date.now();
  let dbStatus = 'disconnected';

  try {
    // Quick DB ping if available
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'healthy';
  } catch {
    dbStatus = 'offline_or_demo_mode';
  }

  const responseTimeMs = Date.now() - startTime;
  const memoryUsage = process.memoryUsage();

  return NextResponse.json(
    {
      status: 'UP',
      service: 'RentEase Rental Platform',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database: {
        status: dbStatus,
        provider: 'postgresql',
      },
      performance: {
        responseTimeMs,
        heapUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
        heapTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      },
    },
    { status: 200 }
  );
}
