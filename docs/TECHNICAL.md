# RentEase – Technical Architecture & API Reference

## 1. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    User ||--o{ Address : "has many"
    User ||--o{ Order : "places"
    User ||--o{ Rental : "holds"
    User ||--o{ Dispute : "raises"
    User ||--o{ AuditLog : "triggers"
    User ||--o| Vendor : "operates as"
    
    City ||--o{ ServiceArea : "covers"
    City ||--o{ InventoryUnit : "stocks"
    City ||--o{ Vendor : "hosts"
    
    Category ||--o{ Product : "contains"
    
    Product ||--o{ TenurePlan : "offers"
    Product ||--o{ InventoryUnit : "instantiated as"
    Product ||--o{ OrderItem : "ordered in"
    Product ||--o{ CartItem : "added to"
    
    Order ||--o{ OrderItem : "composed of"
    Order ||--o{ Rental : "initiates"
    Order ||--o{ Payment : "funded by"
    Order }o--|| Address : "delivered to"
    Order }o--|| DeliverySlot : "scheduled in"
    
    InventoryUnit ||--o{ Rental : "leased in"
    InventoryUnit ||--o{ DeliveryTask : "transported in"
    
    Rental ||--o| SecurityDeposit : "secures"
    Rental ||--o{ MaintenanceRequest : "tickets"
    Rental ||--o{ DamageClaim : "inspects"
    Rental ||--o{ DeliveryTask : "requires"
    
    DamageClaim ||--o{ Dispute : "arbitrates"
    
    DeliverySlot ||--o{ DeliveryTask : "time window"

    User {
        string id PK
        string name
        string email UK
        string phone
        string password
        Role role
        datetime createdAt
    }

    City {
        string id PK
        string name UK
        string state
        boolean active
    }

    ServiceArea {
        string id PK
        string pincode
        string cityId FK
        string areaName
        boolean active
    }

    Product {
        string id PK
        string name
        string slug UK
        string description
        string categoryId FK
        decimal monthlyRent
        decimal securityDeposit
        string[] images
        boolean active
        boolean featured
    }

    InventoryUnit {
        string id PK
        string productId FK
        string cityId FK
        string serialNo UK
        UnitStatus status
        string condition
        string locationNotes
    }

    Rental {
        string id PK
        string rentalNumber UK
        string userId FK
        string orderId FK
        string unitId FK
        int tenureMonths
        decimal monthlyRent
        decimal depositAmount
        datetime startDate
        datetime endDate
        RentalStatus status
        DepositStatus depositStatus
    }

    Payment {
        string id PK
        string orderId FK
        decimal amount
        string currency
        string provider
        string providerOrderId
        string providerPaymentId
        PaymentStatus status
        string idempotencyKey UK
        string signature
    }
```

---

## 2. Subsystem & Directory Layout (`frontend/` & `backend/`)

The RentEase platform is architected with explicit separation between **`frontend`** (Presentation & UX) and **`backend`** (Data Persistence, Business Logic & Domain APIs):

```
RentEase/
├── frontend/                     # Next.js 14 App Router, UI Components & Design System
│   ├── src/
│   │   ├── app/                  # Customer, Vendor, Admin, and Auth routes
│   │   │   ├── catalog/          # Multi-facet search, filter, pagination
│   │   │   ├── products/[slug]/  # PDP with image gallery & tenure chips
│   │   │   ├── cart/             # Cart with tenure selector & GST breakdown
│   │   │   ├── checkout/         # Slot selection, address, Razorpay simulator
│   │   │   ├── dashboard/        # Customer portal (rentals, maintenance, history)
│   │   │   ├── vendor/           # Vendor console (inventory, tasks, damages)
│   │   │   ├── admin/            # Admin dashboard (5 KPIs, users, disputes, reports)
│   │   │   └── auth/             # Login & Register with role presets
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
├── docker-compose.yml            # Multi-service container orchestration
└── package.json                  # Root monorepo orchestration scripts
```

---

## 3. Concurrency & Double-Booking Prevention

RentEase prevents duplicate leasing of physical inventory units using an atomic, transactional isolation pattern:

```mermaid
sequenceDiagram
    autonumber
    actor Customer
    participant CheckoutService as OrderService
    participant DB as PostgreSQL Transaction ($transaction)
    participant Provider as PaymentProvider (Razorpay/Mock)

    Customer->>CheckoutService: POST /api/v1/checkout { addressId, slotId, idempotencyKey }
    CheckoutService->>DB: Begin $transaction
    DB->>DB: Check pincode serviceability & determine cityId
    DB->>DB: Find AVAILABLE inventory units for requested product in cityId
    alt Insufficient Stock in City
        DB-->>CheckoutService: Rollback & throw InsufficientStockError
        CheckoutService-->>Customer: 400 Bad Request
    else Sufficient Stock
        DB->>DB: Atomically UPDATE InventoryUnits SET status = 'RESERVED'
        DB->>DB: INSERT INTO Order (status = 'PENDING_PAYMENT')
        DB->>DB: INCREMENT DeliverySlot.bookedCount
        DB->>Provider: createOrder(amount, currency, receipt)
        Provider-->>DB: { razorpayOrderId, keyId }
        DB->>DB: INSERT INTO Payment (idempotencyKey, status = 'PENDING')
        DB-->>CheckoutService: Commit $transaction
        CheckoutService-->>Customer: 201 Created { order, paymentOrder }
    end
```

---

## 4. Complete REST API Reference (`/api/v1`)

### Authentication & User
- `POST /api/v1/auth/register`
  - **Body**: `{ name, email, phone, password, role?: "CUSTOMER"|"VENDOR" }`
  - **Response 201**: `{ message, user: { id, name, email, role } }`

### Catalog & Serviceability
- `GET /api/v1/catalog`
  - **Query**: `cityId, category, type, search, minRent, maxRent, sort, page, limit`
  - **Response 200**: `{ products: [...], pagination: { total, page, limit, totalPages } }`
- `GET /api/v1/catalog/[slug]`
  - **Response 200**: Detailed product specifications, tenure plans (3M/6M/12M), city availability.
- `GET /api/v1/categories`
  - **Response 200**: Array of categories with counts.
- `GET /api/v1/serviceability/check?pincode=560034`
  - **Response 200**: `{ isServiceable: true, city: "Bengaluru", areaName: "Koramangala", deliveryMessage: "..." }`

### Cart & Checkout
- `GET /api/v1/cart`: Current items, monthly rent total, deposit total, 18% GST, delivery fee, grand total due now.
- `POST /api/v1/cart`: `{ productId, tenureMonths: 3|6|12, quantity }`
- `PATCH /api/v1/cart`: `{ cartItemId, tenureMonths, quantity }`
- `DELETE /api/v1/cart?cartItemId=...`: Remove item or clear cart.
- `POST /api/v1/checkout`: `{ addressId, deliverySlotId, idempotencyKey }`
- `POST /api/v1/checkout/verify`: `{ orderId, paymentId, signature, razorpayOrderId }`
- `POST /api/v1/payments/webhook`: Webhook listener with HMAC SHA256 verification.

### Customer Rentals & Maintenance
- `GET /api/v1/rentals`: List active leases with days remaining and progress bars.
- `POST /api/v1/rentals/[id]/extend`: `{ additionalMonths: 3|6|12 }`
- `POST /api/v1/rentals/[id]/return`: `{ pickupDate, pickupSlotId, reason }`
- `GET /api/v1/rentals/[id]/invoice`: Compliant GST tax invoice breakdown.
- `GET /api/v1/maintenance`: Customer tickets tracker.
- `POST /api/v1/maintenance`: `{ rentalId, issue, description, priority: "LOW"|"MEDIUM"|"HIGH"|"URGENT" }`

### Vendor Console
- `GET /api/v1/vendor/inventory`: Physical serial numbers and warehouse bay status.
- `POST /api/v1/vendor/inventory`: `{ productId, cityId, serialNo, condition, locationNotes }`
- `PATCH /api/v1/vendor/units/[id]`: `{ status, condition, locationNotes }`
- `GET /api/v1/vendor/tasks`: Scheduled deliveries and return pickups.
- `PATCH /api/v1/vendor/tasks`: `{ taskId, status: "ASSIGNED"|"IN_TRANSIT"|"COMPLETED" }`
- `POST /api/v1/vendor/damages`: `{ rentalId, description, estimatedCost, deductFromDeposit }`

### Admin Management
- `GET /api/v1/admin/analytics`: Computes all 5 production KPIs and 6-month MRR trends.
- `GET /api/v1/admin/users`: User directory with role filtering.
- `GET /api/v1/admin/disputes`: Open claims and tenant disputes.
- `POST /api/v1/admin/disputes`: `{ disputeId, resolution: "RESOLVED_CUSTOMER"|"RESOLVED_VENDOR", resolutionNotes, deductedAmount }`
- `GET /api/v1/admin/export?type=rentals|inventory|orders`: CSV file stream download.

---

## 5. Deployment & Cloud Architecture

### Docker Compose (On-Prem / Single VM / AWS EC2)
```bash
docker compose up -d
```
Runs:
1. `postgres:16-alpine` on port 5432 with persistent volume and healthcheck
2. `rentease-app` (multi-stage Node 20 production Alpine image) on port 3000

### Production Serverless / Managed Cloud (Vercel + AWS RDS / Supabase)
1. Provision a PostgreSQL instance on AWS RDS or Supabase.
2. Link `DATABASE_URL` in Vercel environment variables.
3. Configure `NEXTAUTH_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET`.
4. Trigger production build: Next.js generates static routes with ISR and edge-protected endpoints.
