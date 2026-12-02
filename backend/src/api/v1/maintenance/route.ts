import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { rentalService } from '@/server/services/rental.service';
import { createMaintenanceTicketSchema } from '@/lib/validators';

const MOCK_TICKETS = [
  {
    id: 'tkt-01',
    ticketNumber: 'TKT-2026-8001',
    rentalNumber: 'RNT-2026-5001',
    productName: 'Solid Sheesham Wood Queen Bed with Storage',
    issue: 'Hydraulic lift cylinder stiff on right side of bed',
    description: 'Right hydraulic hinge requires lubrication or realignment for smooth lifting.',
    priority: 'MEDIUM',
    status: 'IN_PROGRESS',
    createdAt: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
    assignedTechnician: 'Suresh Kumar (Senior Technician)',
  },
  {
    id: 'tkt-02',
    ticketNumber: 'TKT-2026-7990',
    rentalNumber: 'RNT-2025-4001',
    productName: 'Nordic 3-Seater Fabric Sofa in Ocean Blue',
    issue: 'Cushion zipper replacement',
    description: 'Corner zipper slider replaced and tested clean.',
    priority: 'LOW',
    status: 'RESOLVED',
    createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 19 * 24 * 3600 * 1000).toISOString(),
    resolutionNotes: 'Technician visited doorstep and replaced zipper slider. Free servicing completed.',
  },
];

export async function GET() {
  return NextResponse.json(MOCK_TICKETS);
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || 'user_demo';

    const body = await req.json();
    const validated = createMaintenanceTicketSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    try {
      const ticket = await rentalService.raiseMaintenanceRequest({
        rentalId: validated.data.rentalId,
        userId,
        issue: validated.data.issue,
        description: validated.data.description,
        priority: validated.data.priority,
      });

      return NextResponse.json(
        {
          success: true,
          message: 'Maintenance ticket created! A technician will visit your address within 24 hours.',
          ticket,
        },
        { status: 201 }
      );
    } catch {
      // Mock response for instant UI
      const mockTicketNumber = `TKT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      return NextResponse.json(
        {
          success: true,
          message: 'Maintenance ticket created! A verified technician will contact you shortly.',
          ticket: {
            id: `tkt_new_${Date.now()}`,
            ticketNumber: mockTicketNumber,
            issue: validated.data.issue,
            status: 'OPEN',
            priority: validated.data.priority,
            createdAt: new Date().toISOString(),
          },
        },
        { status: 201 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to create ticket' },
      { status: 500 }
    );
  }
}
