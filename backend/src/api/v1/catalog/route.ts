import { NextResponse } from 'next/server';
import { catalogService } from '@/server/services/catalog.service';
import { catalogQuerySchema } from '@/lib/validators';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawParams = {
      cityId: searchParams.get('cityId') || undefined,
      category: searchParams.get('category') || undefined,
      type: searchParams.get('type') || undefined,
      search: searchParams.get('search') || undefined,
      minRent: searchParams.get('minRent') || undefined,
      maxRent: searchParams.get('maxRent') || undefined,
      tenure: searchParams.get('tenure') || undefined,
      sort: searchParams.get('sort') || 'popular',
      page: searchParams.get('page') || 1,
      limit: searchParams.get('limit') || 12,
    };

    const validated = catalogQuerySchema.safeParse(rawParams);
    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid query parameters', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = await catalogService.getProducts(validated.data as any);
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch catalog' },
      { status: 500 }
    );
  }
}
