import { NextResponse } from 'next/server';
import { catalogService } from '@/server/services/catalog.service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = await catalogService.getCategories();
    return NextResponse.json(categories);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
