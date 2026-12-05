import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { registerSchema } from '@/lib/validators';
import {
  DEMO_REG_COOKIE,
  findDemoUserByEmail,
  isDatabaseUnavailableError,
  registerDemoUser,
  serializeSignedDemoUserCookie,
} from '@/lib/demo-users';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validated = registerSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: validated.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password, role } = validated.data;
    const normalizedEmail = email.toLowerCase();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (process.env.DATABASE_URL) {
      try {
        const existingUser = await prisma.user.findUnique({
          where: { email: normalizedEmail },
        });

        if (existingUser) {
          return NextResponse.json(
            { error: 'An account with this email address already exists.' },
            { status: 409 }
          );
        }

        const newUser = await prisma.user.create({
          data: {
            name,
            email: normalizedEmail,
            phone,
            password: hashedPassword,
            role: role as any,
          },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            createdAt: true,
          },
        });

        return NextResponse.json(
          {
            message: 'Account created successfully. Please log in.',
            user: newUser,
          },
          { status: 201 }
        );
      } catch (dbErr) {
        if (!isDatabaseUnavailableError(dbErr)) {
          throw dbErr;
        }
      }
    }

    const cookieHeader = req.headers.get('cookie');
    if (findDemoUserByEmail(normalizedEmail, cookieHeader)) {
      return NextResponse.json(
        { error: 'An account with this email address already exists.' },
        { status: 409 }
      );
    }

    const demoUser = registerDemoUser({
      id: `demo-user-${Date.now()}`,
      name,
      email: normalizedEmail,
      phone,
      role,
      passwordHash: hashedPassword,
    });

    const response = NextResponse.json(
      {
        message: 'Account created successfully. Please log in.',
        user: {
          id: demoUser.id,
          name: demoUser.name,
          email: demoUser.email,
          role: demoUser.role,
          phone: demoUser.phone,
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );

    response.cookies.set(DEMO_REG_COOKIE, serializeSignedDemoUserCookie(demoUser), {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error: any) {
    console.error('[Register API] Error:', error);
    return NextResponse.json(
      { error: error?.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
