# RentEase – Furniture & Appliance Monthly Rental Platform

[![RentEase CI](https://github.com/rentease/rentease/actions/workflows/ci.yml/badge.svg)](https://github.com/rentease/rentease/actions)
[![TypeScript Strict](https://img.shields.io/badge/TypeScript-Strict-blue.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)

> A production-grade monthly furniture & appliance rental platform designed for students and working professionals across India's metropolitan hubs (Bengaluru, Mumbai, Delhi NCR, Pune, Hyderabad). Built with Next.js 14 App Router, TypeScript, Tailwind CSS, PostgreSQL, Prisma, Auth.js, and Razorpay.

---

## 📁 Repository Organization

The repository is modularly organized into dedicated **`frontend`** and **`backend`** subsystems with comprehensive root monorepo scripts:

```
RentEase/
├── frontend/                     # Next.js 14 App Router, UI Components & Design System
│   ├── src/
│   │   ├── app/                  # Customer, Vendor, Admin, and Auth routes
│   │   └── components/           # Common components, ProductCards, PincodeChecker
│   ├── tailwind.config.js        # RentEase Teal (#0F766E) & Amber (#F59E0B) Design Tokens
│   ├── package.json              # Frontend dependencies and dev scripts
│   └── README.md                 # Frontend architecture and UI documentation
│
├── backend/                      # PostgreSQL, Prisma ORM, Domain Logic, REST API & Tests
│   ├── prisma/
│   │   ├── schema.prisma         # 19-model relational schema with composite indexes
│   │   └── seed.ts               # 3 cities, 12 PIN codes, 10 categories, 40+ products
│   ├── src/
│   │   ├── services/             # Domain services: catalog, cart, order, rental, vendor, admin
│   │   ├── lib/                  # Auth.js RBAC, Prisma, Rate Limiting, Payments (Razorpay)
│   │   └── api/                  # REST API route handlers (/api/v1/*, /api/health)
│   ├── tests/                    # 9 Unit test suites (44+ tests, >= 70% service coverage)
│   ├── package.json              # Backend dependencies and test scripts
│   └── README.md                 # Backend architecture, ER models, and API docs
│
├── docs/                         # PRD.md and TECHNICAL.md
├── docker-compose.yml            # Multi-service container orchestration (PostgreSQL, App, Frontend)
├── Dockerfile                    # Multi-stage production container build
├── package.json                  # Root monorepo orchestration scripts
└── vitest.config.ts              # Unit test runner configuration
```

---

## 🚀 Key Highlights & Differentiators

- **Indian Metro-First Design**: Native support for 6-digit Indian PIN codes, city-level inventory isolation, INR (₹) price display with Indian number grouping, and statutory 18% GST calculation on rental services.
- **Transactional Double-Booking Prevention**: Concurrency-safe atomic checkout and inventory reservation with Prisma transactions.
- **Pluggable Payment Gateway**: Decoupled `PaymentProvider` interface featuring production Razorpay SDK integration (HMAC-SHA256 webhook signature verification) and deterministic MockProvider for CI/testing.
- **Role-Based Portals**:
  - **Customer**: Dynamic catalog with interactive 3M/6M/12M tenure chips, instant pincode serviceability checker, cart & checkout, active lease countdowns, tenure extensions, return pickup scheduling, and zero-cost maintenance ticket creation.
  - **Vendor**: Serialized inventory tracking, warehouse allocation, delivery/pickup logistics dispatch, and return condition damage logging.
  - **Admin**: Executive KPI dashboard computing Active Rentals, MRR, Product Utilization Rate, Customer Retention Rate, and Average Maintenance Resolution Time from live DB data, plus arbitration portal and CSV exports.

---

## 🛠️ Tech Stack

| Domain | Technology |
|---|---|
| **Framework** | Next.js 14+ (App Router, Server Actions, Server Components) |
| **Language** | TypeScript (Strict mode enabled) |
| **Styling & UI** | Tailwind CSS, Lucide Icons, Plus Jakarta Sans, RentEase Design System |
| **Database & ORM** | PostgreSQL 16, Prisma ORM |
| **Authentication** | Auth.js / NextAuth with Credentials (bcrypt), JWT sessions, RBAC |
| **Validation** | Zod schemas on every API and form input |
| **Payments** | Razorpay (test mode ready, HMAC verification) & Mock Provider |
| **Testing** | Vitest (unit & service tests), Playwright (E2E testing) |
| **DevOps** | Multi-stage Dockerfile, `docker-compose.yml`, GitHub Actions CI |

---

## ⚡ Quickstart

### 1. Run with Docker (Recommended)
```bash
# Spin up PostgreSQL + App with automated healthchecks
docker compose up --build
```
Once healthy, access the app at `http://localhost:3000`.

### 2. Run Locally

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env

# 3. Generate Prisma client & seed database
npm run prisma:generate
npm run prisma:push
npm run prisma:seed

# 4. Start full-stack development server
npm run dev

# Or start frontend / backend independently:
npm run dev:frontend     # Runs Next.js frontend
npm run test:backend     # Runs backend unit & service test suite
```

---

## 👤 Sample User Credentials

| Role | Email | Password | Access Capabilities |
|---|---|---|---|
| **CUSTOMER** | `customer@rentease.in` | `Password123!` | Catalog, Cart, Checkout, Active Rentals, Maintenance Tickets |
| **VENDOR** | `vendor@rentease.in` | `Password123!` | Physical Serial Numbers, Logistics Dispatcher, Damage Claims |
| **ADMIN** | `admin@rentease.in` | `Password123!` | Real-time 5 KPIs, Dispute Arbitration, User Management, CSV Exports |

---

## 🧪 Testing

```bash
# Run all unit and service tests with Vitest (from root or backend)
npm test
npm run test:backend

# Run tests with code coverage report (>= 70% domain service coverage)
npm run test:coverage

# Run Playwright end-to-end suite
npm run test:e2e
```

---

## 📊 Platform KPIs (Calculated from Real DB Records)

1. **Active Rentals**: Count of concurrent leases in `ACTIVE` or `EXTENSION_PENDING` status.
2. **Monthly Recurring Revenue (MRR)**: Sum of monthly rents across active leases.
3. **Product Utilization Rate**: `(Rented Units / Total Active Units) * 100%`.
4. **Customer Retention Rate**: `(Customers with >= 2 Rentals / Total Unique Customers) * 100%`.
5. **Avg Maintenance Resolution Time**: Mean duration in hours between ticket creation and resolution.

---

## 📚 Documentation Links

- [Frontend Documentation](file:///c:/Users/IIISI/OneDrive/Desktop/RentEase%20%E2%80%93%20Furniture%20%26%20Appliance%20Rental%20Platform/frontend/README.md)
- [Backend Documentation](file:///c:/Users/IIISI/OneDrive/Desktop/RentEase%20%E2%80%93%20Furniture%20%26%20Appliance%20Rental%20Platform/backend/README.md)
- [Product Requirement Document (PRD)](file:///c:/Users/IIISI/OneDrive/Desktop/RentEase%20%E2%80%93%20Furniture%20%26%20Appliance%20Rental%20Platform/docs/PRD.md)
- [Technical Architecture & API Reference](file:///c:/Users/IIISI/OneDrive/Desktop/RentEase%20%E2%80%93%20Furniture%20%26%20Appliance%20Rental%20Platform/docs/TECHNICAL.md)
