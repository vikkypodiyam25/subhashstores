import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(100),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
    .max(120)
    .optional()
    .or(z.literal("")),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  parentId: z.string().trim().optional().nullable().or(z.literal("")),
  displayOrder: z.coerce.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isMerchandising: z.boolean().default(false),
  seoTitle: z.string().trim().max(160).optional().or(z.literal("")),
  seoDescription: z.string().trim().max(320).optional().or(z.literal("")),
});

export const productImageSchema = z.object({
  url: z.string().trim().min(1, "Image URL is required").max(500),
  altText: z.string().trim().max(200).optional().or(z.literal("")),
  displayOrder: z.coerce.number().int().min(0).default(0),
  isPrimary: z.boolean().default(false),
});

export const productVariantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().trim().min(1, "Variant SKU is required").max(60),
  type: z.enum(["COLOR", "SIZE", "DESIGN", "PACK_SIZE", "OTHER"]).default("COLOR"),
  name: z.string().trim().min(1, "Variant name is required").max(80),
  value: z.string().trim().min(1, "Variant value is required").max(80),
  regularPrice: z.coerce.number().positive().optional().nullable(),
  salePrice: z.coerce.number().positive().optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
  imageUrl: z.string().trim().max(500).optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Product name is required").max(160),
    slug: z
      .string()
      .trim()
      .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens")
      .max(180)
      .optional()
      .or(z.literal("")),
    sku: z.string().trim().min(2, "SKU is required").max(60),
    shortDescription: z.string().trim().max(300).optional().or(z.literal("")),
    description: z.string().trim().min(5, "Description is required").max(10000),
    brand: z.string().trim().max(100).optional().or(z.literal("")),
    regularPrice: z.coerce.number().positive("Regular price must be greater than 0"),
    salePrice: z
      .union([z.coerce.number().positive(), z.literal(""), z.null(), z.undefined()])
      .transform((v) => (v === "" || v === undefined ? null : v)),
    stock: z.coerce.number().int().min(0, "Stock cannot be negative").default(0),
    lowStockThreshold: z.coerce.number().int().min(0).default(5),
    categoryId: z.string().trim().min(1, "Primary category is required"),
    subcategoryId: z.string().trim().optional().nullable().or(z.literal("")),
    isFeatured: z.boolean().default(false),
    isNewArrival: z.boolean().default(false),
    isTrending: z.boolean().default(false),
    isBestSeller: z.boolean().default(false),
    isActive: z.boolean().default(true),
    tags: z.array(z.string().trim().max(50)).default([]),
    seoTitle: z.string().trim().max(160).optional().or(z.literal("")),
    seoDescription: z.string().trim().max(320).optional().or(z.literal("")),
    images: z.array(productImageSchema).default([]),
    variants: z.array(productVariantSchema).default([]),
  })
  .refine(
    (data) => {
      if (data.salePrice !== null && data.salePrice !== undefined) {
        return data.salePrice < data.regularPrice;
      }
      return true;
    },
    {
      message: "Sale price must be less than regular price",
      path: ["salePrice"],
    }
  );
