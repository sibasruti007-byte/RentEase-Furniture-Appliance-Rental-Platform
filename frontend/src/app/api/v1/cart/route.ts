import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { cartService } from '@/server/services/cart.service';
import { addToCartSchema, updateCartItemSchema } from '@/lib/validators';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || 'guest_demo_user';

    const cart = await cartService.getCart(userId);
    return NextResponse.json(cart);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || 'guest_demo_user';

    const body = await req.json();
    const validated = addToCartSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { productId, tenureMonths, quantity } = validated.data;
    const updatedCart = await cartService.addItem(userId, productId, tenureMonths, quantity);

    return NextResponse.json({ message: 'Item added to cart', cart: updatedCart });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || 'guest_demo_user';

    const body = await req.json();
    const validated = updateCartItemSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validated.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { cartItemId, tenureMonths, quantity } = validated.data;
    const updatedCart = await cartService.updateItem(userId, cartItemId, tenureMonths, quantity);

    return NextResponse.json({ message: 'Cart item updated', cart: updatedCart });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || 'guest_demo_user';

    const { searchParams } = new URL(req.url);
    const cartItemId = searchParams.get('cartItemId');

    if (cartItemId) {
      const updatedCart = await cartService.removeItem(userId, cartItemId);
      return NextResponse.json({ message: 'Item removed', cart: updatedCart });
    } else {
      await cartService.clearCart(userId);
      return NextResponse.json({ message: 'Cart cleared' });
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || 'Failed to delete cart item' },
      { status: 500 }
    );
  }
}
