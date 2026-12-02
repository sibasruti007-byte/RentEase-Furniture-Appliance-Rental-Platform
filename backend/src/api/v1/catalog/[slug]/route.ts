import { NextResponse } from 'next/server';
import { catalogService } from '@/server/services/catalog.service';

export async function GET(
  req: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const { searchParams } = new URL(req.url);
    const cityId = searchParams.get('cityId') || undefined;

    const product = await catalogService.getProductBySlug(params.slug, cityId);
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch product' },
      { status: 500 }
    );
  }
}
