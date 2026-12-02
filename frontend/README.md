# RentEase Frontend Application

Production Next.js 14 (App Router) Frontend for **RentEase** — Furniture & Appliance Monthly Rental Platform.

## RentEase Design System
- **Brand Colors:**
  - Primary Teal: `#0F766E` (50: `#f0fdfa`, 600: `#0d9488`, 700: `#0f766e`, 800: `#115e59`)
  - Accent Amber: `#F59E0B` (Hover: `#D97706`)
  - Surface Warm Off-White: `#FAFAF9` / `#FFF8F5`
  - Neutral Slate Text: `#0F172A` / `#334155`
- **Status Colors:** Emerald `#10B981` (active/success), Amber `#F59E0B` (pending), Rose `#EF4444` (critical/danger)
- **Typography:** Plus Jakarta Sans & Inter font hierarchy with strict 16px minimum readable body copy.
- **Layout & Tap Targets:** 12–16px rounded borders (`rounded-xl`, `rounded-2xl`), soft shadows (`shadow-sm`, `shadow-md`), 8px spacing grid, and 44px minimum tap targets.
- **Currency & Pricing Display:** Indian Rupee (`₹`) with Indian number grouping (`₹1,847/mo`). Primary bold monthly rent, secondary refundable deposit text.
- **Responsive Shell:** Sticky header with city selector (Bengaluru, Mumbai, Pune, Delhi NCR, Hyderabad), search bar, and cart badge. Mobile viewport (390px baseline) uses persistent bottom tab navigation (Home, Browse, Rentals, Support, Profile); desktop (1440px) uses wide navigation with footer links and multi-column grid layouts.

## Directory Layout

```
frontend/
├── src/
│   ├── app/                    # Next.js App Router routes
│   │   ├── catalog/            # Multi-facet search, filter, pagination
│   │   ├── products/[slug]/    # PDP with image gallery & tenure chips
│   │   ├── cart/               # Cart with tenure selector & GST breakdown
│   │   ├── checkout/           # Slot selection, address, Razorpay simulator
│   │   ├── dashboard/          # Customer portal (rentals, maintenance, history)
│   │   ├── vendor/             # Vendor console (inventory, tasks, damages)
│   │   ├── admin/              # Admin dashboard (5 KPIs, users, disputes, reports)
│   │   ├── auth/               # Login & Register with role presets
│   │   ├── layout.tsx          # Root shell layout
│   │   └── globals.css         # Tailwind & theme variables
│   └── components/
│       ├── common/
│       │   ├── Header.tsx
│       │   ├── Footer.tsx
│       │   ├── MobileBottomNavigation.tsx
│       │   ├── RentEaseProductCard.tsx
│       │   └── PincodeChecker.tsx
│       └── providers/
│           └── Providers.tsx   # React Query, NextAuth Session
├── next.config.mjs
├── tailwind.config.js
└── postcss.config.js
```

## Running Frontend Scripts

From within `frontend/`:
```bash
# Start development server
npm run dev

# Production build
npm run build

# Start production server
npm run start

# Typecheck frontend code
npm run typecheck
```
