import { z } from 'zod';

// ==========================================
// AUTH & USER SCHEMAS
// ==========================================

export const registerSchema = z.object({
  name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Please enter a valid 10-digit Indian phone number (e.g. 9876543210)'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  role: z.enum(['CUSTOMER', 'VENDOR']).default('CUSTOMER'),
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const addressSchema = z.object({
  name: z.string().min(2, 'Contact person name is required'),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit phone number is required'),
  line1: z.string().min(5, 'Flat/House number and street details required'),
  line2: z.string().optional(),
  city: z.string().min(2, 'City is required'),
  state: z.string().default('Karnataka'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code'),
  isDefault: z.boolean().default(false),
});

// ==========================================
// CATALOG & SERVICEABILITY SCHEMAS
// ==========================================

export const pincodeCheckSchema = z.object({
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit Indian PIN code'),
});

export const catalogQuerySchema = z.object({
  cityId: z.string().optional(),
  category: z.string().optional(),
  type: z.enum(['FURNITURE', 'APPLIANCE']).optional(),
  search: z.string().optional(),
  minRent: z.coerce.number().optional(),
  maxRent: z.coerce.number().optional(),
  tenure: z.coerce.number().optional(),
  sort: z.enum(['popular', 'price_asc', 'price_desc', 'newest']).default('popular'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(12),
});

// ==========================================
// CART & CHECKOUT SCHEMAS
// ==========================================

export const addToCartSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  tenureMonths: z.union([z.literal(3), z.literal(6), z.literal(12)]),
  quantity: z.number().int().positive().default(1),
});

export const updateCartItemSchema = z.object({
  cartItemId: z.string().min(1, 'Cart item ID is required'),
  tenureMonths: z.union([z.literal(3), z.literal(6), z.literal(12)]).optional(),
  quantity: z.number().int().min(0).optional(),
});

export const checkoutSchema = z.object({
  addressId: z.string().min(1, 'Delivery address is required'),
  deliverySlotId: z.string().min(1, 'Delivery slot selection is required'),
  idempotencyKey: z.string().min(8, 'Idempotency key required to avoid duplicate charges'),
});

// ==========================================
// RENTALS & LIFECYCLE SCHEMAS
// ==========================================

export const extendRentalSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID is required'),
  additionalMonths: z.union([z.literal(3), z.literal(6), z.literal(12)]),
});

export const scheduleReturnSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID is required'),
  pickupDate: z.string().refine((d) => !isNaN(Date.parse(d)), 'Valid pickup date required'),
  pickupSlotId: z.string().min(1, 'Pickup time window required'),
  reason: z.string().optional(),
});

export const createMaintenanceTicketSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID is required'),
  issue: z.string().min(5, 'Issue summary must be at least 5 characters'),
  description: z.string().min(10, 'Please describe the problem in detail'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).default('MEDIUM'),
});

export const updateMaintenanceStatusSchema = z.object({
  ticketId: z.string().min(1, 'Ticket ID is required'),
  status: z.enum(['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED']),
  resolutionNotes: z.string().optional(),
});

// ==========================================
// VENDOR & INVENTORY SCHEMAS
// ==========================================

export const createProductSchema = z.object({
  name: z.string().min(3, 'Product name is required'),
  slug: z.string().min(3, 'Slug is required'),
  description: z.string().min(10, 'Detailed description is required'),
  categoryId: z.string().min(1, 'Category selection is required'),
  monthlyRent: z.number().positive('Monthly rent must be positive'),
  securityDeposit: z.number().nonnegative('Security deposit cannot be negative'),
  material: z.string().optional(),
  dimensions: z.string().optional(),
  powerRating: z.string().optional(),
  images: z.array(z.string().url()).min(1, 'At least 1 product image URL required'),
  tenures: z.array(
    z.object({
      months: z.union([z.literal(3), z.literal(6), z.literal(12)]),
      monthlyRent: z.number().positive(),
      discountPercent: z.number().default(0),
    })
  ).min(1, 'At least one tenure plan required'),
});

export const createInventoryUnitSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  cityId: z.string().min(1, 'City assignment is required'),
  serialNo: z.string().min(3, 'Unique serial number required'),
  condition: z.enum(['NEW', 'EXCELLENT', 'GOOD']).default('NEW'),
  locationNotes: z.string().optional(),
});

export const updateUnitStatusSchema = z.object({
  unitId: z.string().min(1, 'Unit ID required'),
  status: z.enum(['AVAILABLE', 'RESERVED', 'RENTED', 'MAINTENANCE', 'DAMAGED', 'RETIRED']),
  condition: z.string().optional(),
  locationNotes: z.string().optional(),
});

export const recordDamageClaimSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID required'),
  unitId: z.string().optional(),
  description: z.string().min(10, 'Detailed description of damage is required'),
  estimatedCost: z.number().positive('Estimated repair/replacement cost is required'),
  deductFromDeposit: z.boolean().default(true),
});

export const disputeDamageClaimSchema = z.object({
  claimId: z.string().min(1, 'Damage claim ID required'),
  reason: z.string().min(10, 'Please state your detailed reason for disputing this claim'),
});

export const resolveDisputeSchema = z.object({
  disputeId: z.string().min(1, 'Dispute ID required'),
  resolution: z.enum(['RESOLVED_CUSTOMER', 'RESOLVED_VENDOR']),
  resolutionNotes: z.string().min(5, 'Notes explaining the dispute resolution are required'),
  deductedAmount: z.number().min(0).default(0),
});
