# RentEase Backend Service & Domain Layer

Production-ready backend architecture for **RentEase** — Monthly Furniture & Appliance Rental Platform for Indian Urban Metros.

## Architecture & Directory Layout

```
backend/
├── prisma/
│   ├── schema.prisma       # 19 Relational models, enums, composite indexes, PostgreSQL
│   └── seed.ts             # 3 Cities, 12 PIN codes, 10 Categories, 40+ Products, sample rentals
├── src/
│   ├── api/                # REST Route handlers (/api/v1/*, /api/health)
│   ├── lib/
│   │   ├── auth.ts         # NextAuth Credentials + Google OAuth + RBAC
│   │   ├── prisma.ts       # Prisma Client singleton
│   │   ├── rate-limit.ts   # In-memory sliding window rate limiter
│   │   ├── payments/       # Razorpay provider + MockProvider + HMAC-SHA256 verification
│   │   └── validators/     # Zod input schemas for auth, checkout, maintenance, admin
│   ├── services/           # Core domain logic
│   │   ├── catalog.service.ts
│   │   ├── cart.service.ts
│   │   ├── order.service.ts
│   │   ├── rental.service.ts
│   │   ├── vendor.service.ts
│   │   └── admin.service.ts
│   └── mock-data/          # Standalone catalog fixture fallback
└── tests/
    ├── setup.ts            # Vitest mock environment & DB stubs
    └── unit/               # 9 Unit test suites (44+ tests)
```

## Running Backend Scripts

From within `backend/`:
```bash
# Run backend test suite
npm test

# Run tests with coverage (>= 70% domain service coverage)
npm run test:coverage

# Typecheck backend source code
npm run typecheck

# Generate Prisma Client
npm run prisma:generate

# Push schema to PostgreSQL
npm run prisma:push

# Seed database
npm run prisma:seed
```

## Key Modules
1. **Catalog & Serviceability:** Multi-facet search, price range filtering, tenure plans (3M, 6M, 12M), 6-digit Indian PIN code checker.
2. **Transactional Checkout:** Atomic inventory item reservation (`status: RESERVED -> RENTED`), double-booking prevention, 18% GST calculation, refundable deposit tracking.
3. **Rental Lifecycle:** State transitions (`SCHEDULED` -> `ACTIVE` -> `EXTENSION_PENDING` -> `RETURN_SCHEDULED` -> `CLOSED`).
4. **Payments:** PaymentProvider abstraction with Razorpay HMAC-SHA256 signature verification and idempotency keys.
5. **Executive Analytics:** Calculation of 5 platform KPIs (Active Rentals, MRR, Product Utilization, Retention Rate, Avg Resolution Time).
