import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const now = new Date();
  const slots = [];

  for (let d = 1; d <= 7; d++) {
    const slotDate = new Date(now);
    slotDate.setDate(now.getDate() + d);
    const dateStr = slotDate.toLocaleDateString('en-IN', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    slots.push(
      {
        id: `slot-${d}-morning`,
        date: slotDate.toISOString().split('T')[0],
        displayDate: dateStr,
        timeWindow: '10:00 AM - 01:00 PM',
        capacity: 10,
        available: 6,
      },
      {
        id: `slot-${d}-afternoon`,
        date: slotDate.toISOString().split('T')[0],
        displayDate: dateStr,
        timeWindow: '02:00 PM - 06:00 PM',
        capacity: 10,
        available: 8,
      }
    );
  }

  return NextResponse.json(slots);
}
