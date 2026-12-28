import { z } from "zod";

export const checkoutSchema = z
  .object({
    customerName: z.string().trim().min(2, "Full name is required").max(100),
    customerPhone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
    customerEmail: z.string().trim().email("Enter a valid email address").toLowerCase(),
    fulfillmentMethod: z.enum(["DELIVERY", "PICKUP"]).default("DELIVERY"),
    paymentMethod: z.enum(["COD", "PAY_AT_STORE", "UPI_MANUAL"]).default("COD"),
    shippingAddress: z.string().trim().max(300).optional().or(z.literal("")),
    shippingCity: z.string().trim().max(80).optional().or(z.literal("")),
    shippingState: z.string().trim().max(80).optional().or(z.literal("")),
    shippingPincode: z.string().trim().optional().or(z.literal("")),
    notes: z.string().trim().max(500).optional().or(z.literal("")),
    couponCode: z.string().trim().max(40).optional().or(z.literal("")),
    idempotencyKey: z.string().trim().min(8).max(100),
  })
  .superRefine((data, ctx) => {
    if (data.fulfillmentMethod === "DELIVERY") {
      if (!data.shippingAddress || data.shippingAddress.length < 5) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Delivery address is required",
          path: ["shippingAddress"],
        });
      }
      if (!data.shippingCity || data.shippingCity.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "City is required",
          path: ["shippingCity"],
        });
      }
      if (!data.shippingState || data.shippingState.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "State is required",
          path: ["shippingState"],
        });
      }
      if (!data.shippingPincode || !/^\d{6}$/.test(data.shippingPincode)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid 6-digit PIN code",
          path: ["shippingPincode"],
        });
      }
    }
  });

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,30}$/, "Code must be 3-30 characters (letters, numbers, - or _)"),
  description: z.string().trim().max(300).optional().or(z.literal("")),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().positive("Discount value must be greater than 0"),
  minOrderAmount: z.coerce.number().min(0).default(0),
  maxDiscount: z
    .union([z.coerce.number().positive(), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined ? null : v)),
  startDate: z.coerce.date(),
  expiryDate: z.coerce.date(),
  usageLimit: z
    .union([z.coerce.number().int().positive(), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined ? null : v)),
  perUserLimit: z
    .union([z.coerce.number().int().positive(), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined ? 1 : v)),
  isActive: z.boolean().default(true),
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  subtitle: z.string().trim().max(160).optional().or(z.literal("")),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  imageUrl: z.string().trim().min(1, "Image URL is required").max(500),
  mobileImageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  ctaText: z.string().trim().max(60).optional().or(z.literal("")),
  ctaUrl: z.string().trim().max(300).optional().or(z.literal("")),
  secondaryCtaText: z.string().trim().max(60).optional().or(z.literal("")),
  secondaryCtaUrl: z.string().trim().max(300).optional().or(z.literal("")),
  placement: z.enum(["HERO", "COLLECTION", "PROMO"]).default("HERO"),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  comment: z.string().trim().min(5, "Review must be at least 5 characters").max(1500),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(100),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  subject: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(2000),
});

export const inventoryAdjustmentSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional().nullable().or(z.literal("")),
  changeQuantity: z.coerce.number().int().refine((v) => v !== 0, {
    message: "Adjustment quantity cannot be zero",
  }),
  reason: z.enum([
    "RESTOCK",
    "DAMAGED",
    "RETURNED",
    "MANUAL_ADJUSTMENT",
    "INITIAL_STOCK",
  ]),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export const storeSettingsSchema = z.object({
  displayName: z.string().trim().min(2).max(120),
  businessName: z.string().trim().min(2).max(120),
  ownerName: z.string().trim().min(2).max(100),
  tagline: z.string().trim().min(2).max(200),
  logoUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  phone: z.string().trim().min(10).max(20),
  whatsappNumber: z.string().trim().min(10).max(20),
  email: z.string().trim().email(),
  addressLine1: z.string().trim().min(3).max(200),
  addressLine2: z.string().trim().max(200).optional().nullable().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/),
  country: z.string().trim().min(2).max(60),
  instagramHandle: z.string().trim().max(80),
  instagramUrl: z.string().trim().max(300),
  facebookUrl: z.string().trim().max(300).optional().nullable().or(z.literal("")),
  businessHours: z.string().trim().max(300).optional().nullable().or(z.literal("")),
  currency: z.string().trim().min(3).max(5).default("INR"),
  currencySymbol: z.string().trim().min(1).max(5).default("₹"),
  taxEnabled: z.boolean().default(false),
  taxRate: z.coerce.number().min(0).max(50).default(0),
  taxLabel: z.string().trim().min(1).max(20).default("GST"),
  codEnabled: z.boolean().default(true),
  payAtStoreEnabled: z.boolean().default(true),
  upiManualEnabled: z.boolean().default(false),
  upiId: z.string().trim().max(120).optional().nullable().or(z.literal("")),
  deliveryEnabled: z.boolean().default(true),
  pickupEnabled: z.boolean().default(true),
  deliveryCharge: z.coerce.number().min(0).default(0),
  freeDeliveryThreshold: z
    .union([z.coerce.number().min(0), z.literal(""), z.null(), z.undefined()])
    .transform((v) => (v === "" || v === undefined ? null : v)),
  minOrderValue: z.coerce.number().min(0).default(0),
  serviceAreas: z.string().trim().max(500).optional().nullable().or(z.literal("")),
  announcementText: z.string().trim().max(300).optional().nullable().or(z.literal("")),
  announcementActive: z.boolean().default(true),
  aboutContent: z.string().trim().max(10000).optional().nullable().or(z.literal("")),
  privacyPolicy: z.string().trim().max(20000).optional().nullable().or(z.literal("")),
  termsConditions: z.string().trim().max(20000).optional().nullable().or(z.literal("")),
  shippingPolicy: z.string().trim().max(10000).optional().nullable().or(z.literal("")),
  returnPolicy: z.string().trim().max(10000).optional().nullable().or(z.literal("")),
  seoTitle: z.string().trim().min(2).max(160),
  seoDescription: z.string().trim().min(10).max(320),
  ogImageUrl: z.string().trim().max(500).optional().nullable().or(z.literal("")),
});
