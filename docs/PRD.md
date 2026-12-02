# RentEase – Product Requirement Document (PRD)

## 1. Executive Summary & Vision

**RentEase** is an urban subscription and rental platform delivering fully furnished lifestyle experiences to students and mobile working professionals across India's tier-1 economic hubs (Bengaluru, Mumbai, Delhi NCR, Pune, Hyderabad).

### Target Audience
1. **Young Working Professionals**: Tech and corporate workers relocating to hubs like Bengaluru (Koramangala, HSR, Bellandur), Mumbai (Bandra, Powai), or Gurugram Cyber Hub on 6–24 month work postings.
2. **University Students & Interns**: Students living in shared flats and PG accommodations who require beds, study setups, and appliances without upfront capital outlay.

---

## 2. Core Value Propositions

- **Zero Purchase Burden**: Full home furnishing starting at less than ₹2,000/month.
- **100% Refundable Security Deposit**: Clearly demarcated from rent and automatically refunded upon lease closure.
- **Guaranteed 24–48 Hour Setup**: Doorstep delivery and professional assembly included at zero extra cost for orders above ₹1,000 monthly rent.
- **Zero-Cost Lifecycle Maintenance**: Doorstep technician visits for repairs, alignment, and annual deep cleaning.
- **Free Inter-City Relocation**: Moving between supported metros? RentEase transports your leased items without penalty.

---

## 3. Role-Based Feature Matrix

### A. Customer
- **Authentication**: Email/Password registration, password complexity validation, Google OAuth readiness.
- **Multi-City Catalog**: Filter products by category, category type (Furniture / Appliance), maximum monthly rent, tenure, and availability in user's city.
- **Interactive Tenure Selector**: Choose between 3 Months (flexible), 6 Months (standard - save 12%), and 12 Months (best value - save 25%).
- **Pincode Delivery Checker**: Real-time validation against serviceable 6-digit Indian PIN codes.
- **Cart & Checkout**: Clear financial itemization (1st month rent, refundable deposit, GST at 18% on rent, free delivery threshold).
- **Customer Dashboard**:
  - Active leases with live countdown / days remaining progress bar.
  - Tenure extension with automatic discount recalculation.
  - Return pickup scheduling with selectable time slots.
  - Instant maintenance ticket creation with priority levels.
  - Tax invoice downloads in compliant format.

### B. Vendor
- **Serialized Unit Tracking**: Assign unique serial numbers (`SN-PRODUCT-CITY-UNIT`) to physical assets.
- **Condition Grading**: Track physical condition (`NEW`, `EXCELLENT`, `GOOD`) and warehouse bay locations.
- **Logistics Dispatcher**: Manage delivery and return pickup tasks (`PENDING` -> `ASSIGNED` -> `IN_TRANSIT` -> `COMPLETED`).
- **Return Condition Logging**: Record damage inspection claims and request deposit deductions.

### C. Admin
- **Real-Time KPI Dashboard**:
  1. Active Rentals Count
  2. Monthly Recurring Revenue (MRR in ₹)
  3. Product Utilization Rate (%)
  4. Customer Retention Rate (%)
  5. Average Maintenance Resolution Time (hours)
- **Dispute Arbitration**: Review customer vs. vendor claims, rule on deposit deductions, and record resolution notes.
- **City & Pincode Management**: Expand or restrict serviceable PIN codes.
- **Compliance & Exports**: Export full datasets for Rentals, Inventory, and Orders as CSV.

---

## 4. Non-Functional Requirements

- **Performance**: Sub-3-second page loads; Next.js server components with ISR and edge caching; target Lighthouse >= 90.
- **Security**:
  - OWASP Top 10 mitigation
  - Strict Content Security Policy (CSP), X-Frame-Options: DENY, X-Content-Type-Options: nosniff
  - IP sliding-window rate limiting on all API routes (120 req/min)
  - Cryptographic HMAC-SHA256 signature verification for payments
  - Bcrypt password hashing (minimum 10 salt rounds)
- **Reliability**: Transactional inventory reservation to prevent double-booking; health check endpoint at `/api/health`.
- **Accessibility**: Mobile-first responsive UI meeting WCAG AA standards with 44px minimum tap targets.
