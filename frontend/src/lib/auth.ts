import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { prisma } from './prisma';
import { loginSchema } from './validators';
import { findDemoUserByEmail, isDatabaseUnavailableError } from './demo-users';

export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/login',
  },
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials, req) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please provide both email and password.');
        }

        const email = credentials.email.trim().toLowerCase();
        const parsed = loginSchema.safeParse({ email, password: credentials.password });
        if (!parsed.success) {
          throw new Error('Invalid email or password format.');
        }

        if (process.env.DATABASE_URL) {
          try {
            const user = await prisma.user.findUnique({
              where: { email },
            });

            if (!user || !user.password) {
              throw new Error('No user found with this email address.');
            }

            const isValidPassword = await bcrypt.compare(credentials.password, user.password);
            if (!isValidPassword) {
              throw new Error('Incorrect password. Please try again.');
            }

            return {
              id: user.id,
              name: user.name,
              email: user.email,
              role: user.role,
              phone: user.phone || undefined,
            };
          } catch (err) {
            if (!isDatabaseUnavailableError(err)) {
              throw err;
            }
          }
        }

        const headers = (req as any)?.headers;
        const cookieHeader =
          typeof headers?.get === 'function' ? headers.get('cookie') : headers?.cookie;
        const demoMatch = findDemoUserByEmail(email, cookieHeader);

        if (!demoMatch) {
          throw new Error('No user found with this email address.');
        }

        const isValidDemoPassword = await demoMatch.verifyPassword(credentials.password);
        if (!isValidDemoPassword) {
          throw new Error('Incorrect password. Please try again.');
        }

        return {
          id: demoMatch.record.id,
          name: demoMatch.record.name,
          email: demoMatch.record.email,
          role: demoMatch.record.role,
          phone: demoMatch.record.phone || undefined,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.phone = (user as any).phone;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).phone = token.phone;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || 'rentease-super-secret-jwt-key-minimum-32-chars-long',
};
