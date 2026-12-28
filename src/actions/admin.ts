"use server";

import { revalidatePath } from "next/cache";
import { Prisma, type OrderStatus, type PaymentStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth-guards";
import { getAllowedOrderTransitions } from "@/lib/rbac";
import { logAdminActivity } from "@/lib/audit";
import { slugify } from "@/lib/utils";
import {
  categorySchema,
  productSchema,
} from "@/lib/validations/catalog";
import {
  bannerSchema,
  couponSchema,
  inventoryAdjustmentSchema,
  storeSettingsSchema,
} from "@/lib/validations/store";

export interface AdminActionResult<T = undefined> {
  success: boolean;
  error?: string;
  data?: T;
  message?: string;
}

// ============================================================
// CATEGORIES
// ============================================================

export async function saveCategoryAction(
  input: unknown,
  id?: string
): Promise<AdminActionResult<{ id: string }>> {
  try {
    const admin = await requirePermission("categories:write");
    const parsed = categorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid category details.",
      };
    }

    const d = parsed.data;
    const slug = d.slug || slugify(d.name);
    if (!slug) return { success: false, error: "Could not generate valid slug." };

    const conflict = await prisma.category.findFirst({
      where: { slug, ...(id ? { NOT: { id } } : {}) },
    });
    if (conflict) {
      return { success: false, error: "A category with this slug already exists." };
    }

    if (id && d.parentId === id) {
      return { success: false, error: "A category cannot be its own parent." };
    }

    const payload = {
      name: d.name,
      slug,
      description: d.description || null,
      imageUrl: d.imageUrl || null,
      parentId: d.parentId || null,
      displayOrder: d.displayOrder,
      isActive: d.isActive,
      isFeatured: d.isFeatured,
      isMerchandising: d.isMerchandising,
      seoTitle: d.seoTitle || null,
      seoDescription: d.seoDescription || null,
    };

    const saved = id
      ? await prisma.category.update({ where: { id }, data: payload })
      : await prisma.category.create({ data: payload });

    await logAdminActivity({
      userId: admin.id,
      action: id ? "CATEGORY_UPDATED" : "CATEGORY_CREATED",
      entityType: "Category",
      entityId: saved.id,
      details: { name: saved.name, slug: saved.slug },
    });

    revalidatePath("/");
    revalidatePath("/categories");
    revalidatePath("/admin/categories");
    return { success: true, data: { id: saved.id }, message: "Category saved." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save category.",
    };
  }
}

export async function deleteCategoryAction(id: string): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("categories:delete");

    const [productCount, subProductCount, childCount] = await Promise.all([
      prisma.product.count({ where: { categoryId: id } }),
      prisma.product.count({ where: { subcategoryId: id } }),
      prisma.category.count({ where: { parentId: id } }),
    ]);

    if (productCount > 0 || subProductCount > 0) {
      return {
        success: false,
        error:
          "Cannot delete this category because products are linked to it. Reassign or deactivate instead.",
      };
    }
    if (childCount > 0) {
      return {
        success: false,
        error: "Cannot delete a category that still has subcategories.",
      };
    }

    const cat = await prisma.category.delete({ where: { id } });
    await logAdminActivity({
      userId: admin.id,
      action: "CATEGORY_DELETED",
      entityType: "Category",
      entityId: id,
      details: { name: cat.name },
    });

    revalidatePath("/");
    revalidatePath("/categories");
    revalidatePath("/admin/categories");
    return { success: true, message: "Category deleted." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete category.",
    };
  }
}

// ============================================================
// PRODUCTS
// ============================================================

export async function saveProductAction(
  input: unknown,
  id?: string
): Promise<AdminActionResult<{ id: string }>> {
  try {
    const admin = await requirePermission("products:write");
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid product details.",
      };
    }

    const d = parsed.data;
    const slug = d.slug || `${slugify(d.name)}-${slugify(d.sku)}`;

    const [slugConflict, skuConflict] = await Promise.all([
      prisma.product.findFirst({ where: { slug, ...(id ? { NOT: { id } } : {}) } }),
      prisma.product.findFirst({ where: { sku: d.sku, ...(id ? { NOT: { id } } : {}) } }),
    ]);

    if (slugConflict) {
      return { success: false, error: "A product with this slug already exists." };
    }
    if (skuConflict) {
      return { success: false, error: "A product with this SKU already exists." };
    }

    const saved = await prisma.$transaction(async (tx) => {
      const existing = id
        ? await tx.product.findUnique({ where: { id } })
        : null;

      const baseData = {
        name: d.name,
        slug,
        sku: d.sku,
        shortDescription: d.shortDescription || null,
        description: d.description,
        brand: d.brand || null,
        regularPrice: new Prisma.Decimal(d.regularPrice.toFixed(2)),
        salePrice:
          d.salePrice !== null && d.salePrice !== undefined
            ? new Prisma.Decimal(d.salePrice.toFixed(2))
            : null,
        stock: d.stock,
        lowStockThreshold: d.lowStockThreshold,
        categoryId: d.categoryId,
        subcategoryId: d.subcategoryId || null,
        isFeatured: d.isFeatured,
        isNewArrival: d.isNewArrival,
        isTrending: d.isTrending,
        isBestSeller: d.isBestSeller,
        isActive: d.isActive,
        isDemoData: false,
        tags: d.tags,
        seoTitle: d.seoTitle || null,
        seoDescription: d.seoDescription || null,
      };

      const product = id
        ? await tx.product.update({ where: { id }, data: baseData })
        : await tx.product.create({ data: baseData });

      // Replace gallery images cleanly
      await tx.productImage.deleteMany({ where: { productId: product.id } });
      if (d.images.length > 0) {
        const hasPrimary = d.images.some((i) => i.isPrimary);
        await tx.productImage.createMany({
          data: d.images.map((img, idx) => ({
            productId: product.id,
            url: img.url,
            altText: img.altText || d.name,
            displayOrder: idx,
            isPrimary: hasPrimary ? img.isPrimary : idx === 0,
          })),
        });
      }

      // Sync variants safely
      const keepIds = d.variants.map((v) => v.id).filter(Boolean) as string[];
      if (id) {
        await tx.productVariant.deleteMany({
          where: {
            productId: product.id,
            ...(keepIds.length ? { NOT: { id: { in: keepIds } } } : {}),
          },
        });
      }

      for (const variant of d.variants) {
        const vData = {
          sku: variant.sku,
          type: variant.type,
          name: variant.name,
          value: variant.value,
          regularPrice: variant.regularPrice
            ? new Prisma.Decimal(variant.regularPrice.toFixed(2))
            : null,
          salePrice: variant.salePrice
            ? new Prisma.Decimal(variant.salePrice.toFixed(2))
            : null,
          stock: variant.stock,
          imageUrl: variant.imageUrl || null,
          isActive: variant.isActive,
        };

        if (variant.id) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: vData,
          });
        } else {
          await tx.productVariant.create({
            data: { productId: product.id, ...vData },
          });
        }
      }

      // Record inventory ledger entry if initial creation or stock changed
      if (!existing && d.stock > 0) {
        await tx.inventoryLedger.create({
          data: {
            productId: product.id,
            changeQuantity: d.stock,
            previousStock: 0,
            newStock: d.stock,
            reason: "INITIAL_STOCK",
            referenceType: "ADMIN_PRODUCT_CREATE",
            note: "Initial stock on product creation",
            createdById: admin.id,
          },
        });
      } else if (existing && existing.stock !== d.stock) {
        await tx.inventoryLedger.create({
          data: {
            productId: product.id,
            changeQuantity: d.stock - existing.stock,
            previousStock: existing.stock,
            newStock: d.stock,
            reason: "MANUAL_ADJUSTMENT",
            referenceType: "ADMIN_PRODUCT_EDIT",
            note: "Stock updated while editing product",
            createdById: admin.id,
          },
        });
      }

      return product;
    });

    await logAdminActivity({
      userId: admin.id,
      action: id ? "PRODUCT_UPDATED" : "PRODUCT_CREATED",
      entityType: "Product",
      entityId: saved.id,
      details: { name: saved.name, sku: saved.sku },
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${saved.slug}`);
    revalidatePath("/admin/products");
    return { success: true, data: { id: saved.id }, message: "Product saved." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save product.",
    };
  }
}

export async function deleteProductAction(id: string): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("products:delete");
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) return { success: false, error: "Product not found." };

    await prisma.product.delete({ where: { id } });
    await logAdminActivity({
      userId: admin.id,
      action: "PRODUCT_DELETED",
      entityType: "Product",
      entityId: id,
      details: { name: product.name, sku: product.sku },
    });

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/admin/products");
    return { success: true, message: "Product deleted." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete product.",
    };
  }
}

// ============================================================
// ORDERS
// ============================================================

export async function updateOrderStatusAction(params: {
  orderId: string;
  newStatus: OrderStatus;
  paymentStatus?: PaymentStatus;
  note?: string;
}): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("orders:update");

    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { id: params.orderId },
        include: { items: true },
      });
      if (!order) throw new Error("Order not found.");

      const statusChanged = order.status !== params.newStatus;
      if (statusChanged) {
        const allowed = getAllowedOrderTransitions(
          order.status,
          order.fulfillmentMethod
        );
        if (!allowed.includes(params.newStatus)) {
          throw new Error(
            `Cannot transition order from ${order.status} to ${params.newStatus}.`
          );
        }
      }

      await tx.order.update({
        where: { id: order.id },
        data: {
          status: params.newStatus,
          ...(params.paymentStatus ? { paymentStatus: params.paymentStatus } : {}),
          ...(params.newStatus === "CANCELLED"
            ? {
                cancelledAt: new Date(),
                cancellationReason:
                  params.note?.trim() || "Cancelled by administrator",
              }
            : {}),
        },
      });

      if (statusChanged) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: params.newStatus,
            note: params.note?.trim() || null,
            changedById: admin.id,
          },
        });
      }

      // Safely restock when cancelled
      if (statusChanged && params.newStatus === "CANCELLED") {
        for (const item of order.items) {
          if (!item.productId) continue;
          if (item.variantId) {
            const v = await tx.productVariant.findUnique({
              where: { id: item.variantId },
            });
            if (v) {
              await tx.productVariant.update({
                where: { id: v.id },
                data: { stock: { increment: item.quantity } },
              });
              await tx.product.update({
                where: { id: item.productId },
                data: { stock: { increment: item.quantity } },
              });
              await tx.inventoryLedger.create({
                data: {
                  productId: item.productId,
                  variantId: v.id,
                  changeQuantity: item.quantity,
                  previousStock: v.stock,
                  newStock: v.stock + item.quantity,
                  reason: "ORDER_CANCELLED",
                  referenceType: "ORDER",
                  referenceId: order.id,
                  note: `Restocked from admin cancellation (${order.orderNumber})`,
                  createdById: admin.id,
                },
              });
            }
          } else {
            const p = await tx.product.findUnique({
              where: { id: item.productId },
            });
            if (p) {
              await tx.product.update({
                where: { id: p.id },
                data: { stock: { increment: item.quantity } },
              });
              await tx.inventoryLedger.create({
                data: {
                  productId: p.id,
                  changeQuantity: item.quantity,
                  previousStock: p.stock,
                  newStock: p.stock + item.quantity,
                  reason: "ORDER_CANCELLED",
                  referenceType: "ORDER",
                  referenceId: order.id,
                  note: `Restocked from admin cancellation (${order.orderNumber})`,
                  createdById: admin.id,
                },
              });
            }
          }
        }
      }
    });

    await logAdminActivity({
      userId: admin.id,
      action: "ORDER_STATUS_UPDATED",
      entityType: "Order",
      entityId: params.orderId,
      details: {
        newStatus: params.newStatus,
        paymentStatus: params.paymentStatus,
        note: params.note,
      },
    });

    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${params.orderId}`);
    revalidatePath(`/account/orders/${params.orderId}`);
    revalidatePath("/admin");
    return { success: true, message: "Order updated successfully." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update order.",
    };
  }
}

// ============================================================
// CUSTOMERS
// ============================================================

export async function toggleCustomerStatusAction(
  customerId: string,
  isActive: boolean
): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("customers:manage");
    if (admin.id === customerId) {
      return { success: false, error: "You cannot deactivate your own account." };
    }

    const customer = await prisma.user.findUnique({ where: { id: customerId } });
    if (!customer || customer.role !== "CUSTOMER") {
      return { success: false, error: "Customer account not found." };
    }

    await prisma.user.update({
      where: { id: customerId },
      data: { isActive },
    });

    await logAdminActivity({
      userId: admin.id,
      action: isActive ? "CUSTOMER_ACTIVATED" : "CUSTOMER_DEACTIVATED",
      entityType: "User",
      entityId: customerId,
      details: { email: customer.email },
    });

    revalidatePath("/admin/customers");
    return {
      success: true,
      message: isActive ? "Customer activated." : "Customer deactivated.",
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update customer.",
    };
  }
}

// ============================================================
// INVENTORY
// ============================================================

export async function adjustInventoryAction(
  input: unknown
): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("inventory:adjust");
    const parsed = inventoryAdjustmentSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid adjustment.",
      };
    }

    const d = parsed.data;

    await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({
        where: { id: d.productId },
      });
      if (!product) throw new Error("Product not found.");

      const newStock = product.stock + d.changeQuantity;
      if (newStock < 0) {
        throw new Error(
          `Adjustment would result in negative stock (current: ${product.stock}).`
        );
      }

      await tx.product.update({
        where: { id: product.id },
        data: { stock: newStock },
      });

      await tx.inventoryLedger.create({
        data: {
          productId: product.id,
          variantId: d.variantId || null,
          changeQuantity: d.changeQuantity,
          previousStock: product.stock,
          newStock,
          reason: d.reason,
          referenceType: "MANUAL_ADMIN",
          note: d.note || null,
          createdById: admin.id,
        },
      });
    });

    await logAdminActivity({
      userId: admin.id,
      action: "INVENTORY_ADJUSTED",
      entityType: "Product",
      entityId: d.productId,
      details: { changeQuantity: d.changeQuantity, reason: d.reason },
    });

    revalidatePath("/admin/inventory");
    revalidatePath("/admin/products");
    revalidatePath("/admin");
    return { success: true, message: "Stock adjusted and logged." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to adjust inventory.",
    };
  }
}

// ============================================================
// COUPONS
// ============================================================

export async function saveCouponAction(
  input: unknown,
  id?: string
): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("coupons:write");
    const parsed = couponSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid coupon details.",
      };
    }

    const d = parsed.data;
    if (d.expiryDate <= d.startDate) {
      return { success: false, error: "Expiry date must be after start date." };
    }
    if (d.discountType === "PERCENTAGE" && d.discountValue > 100) {
      return { success: false, error: "Percentage discount cannot exceed 100%." };
    }

    const conflict = await prisma.coupon.findFirst({
      where: { code: d.code, ...(id ? { NOT: { id } } : {}) },
    });
    if (conflict) {
      return { success: false, error: "A coupon with this code already exists." };
    }

    const payload = {
      code: d.code,
      description: d.description || null,
      discountType: d.discountType,
      discountValue: new Prisma.Decimal(d.discountValue.toFixed(2)),
      minOrderAmount: new Prisma.Decimal(d.minOrderAmount.toFixed(2)),
      maxDiscount:
        d.maxDiscount !== null && d.maxDiscount !== undefined
          ? new Prisma.Decimal(d.maxDiscount.toFixed(2))
          : null,
      startDate: d.startDate,
      expiryDate: d.expiryDate,
      usageLimit: d.usageLimit ?? null,
      perUserLimit: d.perUserLimit ?? 1,
      isActive: d.isActive,
    };

    const saved = id
      ? await prisma.coupon.update({ where: { id }, data: payload })
      : await prisma.coupon.create({ data: payload });

    await logAdminActivity({
      userId: admin.id,
      action: id ? "COUPON_UPDATED" : "COUPON_CREATED",
      entityType: "Coupon",
      entityId: saved.id,
      details: { code: saved.code },
    });

    revalidatePath("/admin/coupons");
    return { success: true, message: "Coupon saved." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save coupon.",
    };
  }
}

export async function deleteCouponAction(id: string): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("coupons:write");
    await prisma.coupon.delete({ where: { id } });
    await logAdminActivity({
      userId: admin.id,
      action: "COUPON_DELETED",
      entityType: "Coupon",
      entityId: id,
    });
    revalidatePath("/admin/coupons");
    return { success: true, message: "Coupon deleted." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete coupon.",
    };
  }
}

// ============================================================
// BANNERS
// ============================================================

export async function saveBannerAction(
  input: unknown,
  id?: string
): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("banners:write");
    const parsed = bannerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid banner details.",
      };
    }

    const d = parsed.data;
    const payload = {
      title: d.title,
      subtitle: d.subtitle || null,
      description: d.description || null,
      imageUrl: d.imageUrl,
      mobileImageUrl: d.mobileImageUrl || null,
      ctaText: d.ctaText || null,
      ctaUrl: d.ctaUrl || null,
      secondaryCtaText: d.secondaryCtaText || null,
      secondaryCtaUrl: d.secondaryCtaUrl || null,
      placement: d.placement,
      displayOrder: d.displayOrder,
      isActive: d.isActive,
    };

    const saved = id
      ? await prisma.banner.update({ where: { id }, data: payload })
      : await prisma.banner.create({ data: payload });

    await logAdminActivity({
      userId: admin.id,
      action: id ? "BANNER_UPDATED" : "BANNER_CREATED",
      entityType: "Banner",
      entityId: saved.id,
      details: { title: saved.title },
    });

    revalidatePath("/");
    revalidatePath("/admin/banners");
    return { success: true, message: "Banner saved." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save banner.",
    };
  }
}

export async function deleteBannerAction(id: string): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("banners:write");
    await prisma.banner.delete({ where: { id } });
    await logAdminActivity({
      userId: admin.id,
      action: "BANNER_DELETED",
      entityType: "Banner",
      entityId: id,
    });
    revalidatePath("/");
    revalidatePath("/admin/banners");
    return { success: true, message: "Banner deleted." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete banner.",
    };
  }
}

// ============================================================
// REVIEWS & ENQUIRIES
// ============================================================

export async function updateReviewApprovalAction(
  id: string,
  isApproved: boolean
): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("reviews:manage");
    await prisma.productReview.update({
      where: { id },
      data: { isApproved },
    });
    await logAdminActivity({
      userId: admin.id,
      action: isApproved ? "REVIEW_APPROVED" : "REVIEW_HIDDEN",
      entityType: "ProductReview",
      entityId: id,
    });
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review status updated." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update review.",
    };
  }
}

export async function deleteReviewAction(id: string): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("reviews:manage");
    await prisma.productReview.delete({ where: { id } });
    await logAdminActivity({
      userId: admin.id,
      action: "REVIEW_DELETED",
      entityType: "ProductReview",
      entityId: id,
    });
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to delete review.",
    };
  }
}

// ============================================================
// STORE SETTINGS
// ============================================================

export async function saveStoreSettingsAction(
  input: unknown
): Promise<AdminActionResult> {
  try {
    const admin = await requirePermission("settings:write");
    const parsed = storeSettingsSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Invalid store settings.",
      };
    }

    const d = parsed.data;
    await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {
        ...d,
        logoUrl: d.logoUrl || null,
        addressLine2: d.addressLine2 || null,
        facebookUrl: d.facebookUrl || null,
        businessHours: d.businessHours || null,
        upiId: d.upiId || null,
        serviceAreas: d.serviceAreas || null,
        announcementText: d.announcementText || null,
        aboutContent: d.aboutContent || null,
        privacyPolicy: d.privacyPolicy || null,
        termsConditions: d.termsConditions || null,
        shippingPolicy: d.shippingPolicy || null,
        returnPolicy: d.returnPolicy || null,
        ogImageUrl: d.ogImageUrl || null,
        taxRate: new Prisma.Decimal(d.taxRate.toFixed(2)),
        deliveryCharge: new Prisma.Decimal(d.deliveryCharge.toFixed(2)),
        freeDeliveryThreshold:
          d.freeDeliveryThreshold !== null && d.freeDeliveryThreshold !== undefined
            ? new Prisma.Decimal(d.freeDeliveryThreshold.toFixed(2))
            : null,
        minOrderValue: new Prisma.Decimal(d.minOrderValue.toFixed(2)),
      },
      create: {
        id: "default",
        ...d,
        logoUrl: d.logoUrl || null,
        addressLine2: d.addressLine2 || null,
        facebookUrl: d.facebookUrl || null,
        businessHours: d.businessHours || null,
        upiId: d.upiId || null,
        serviceAreas: d.serviceAreas || null,
        announcementText: d.announcementText || null,
        aboutContent: d.aboutContent || null,
        privacyPolicy: d.privacyPolicy || null,
        termsConditions: d.termsConditions || null,
        shippingPolicy: d.shippingPolicy || null,
        returnPolicy: d.returnPolicy || null,
        ogImageUrl: d.ogImageUrl || null,
        taxRate: new Prisma.Decimal(d.taxRate.toFixed(2)),
        deliveryCharge: new Prisma.Decimal(d.deliveryCharge.toFixed(2)),
        freeDeliveryThreshold:
          d.freeDeliveryThreshold !== null && d.freeDeliveryThreshold !== undefined
            ? new Prisma.Decimal(d.freeDeliveryThreshold.toFixed(2))
            : null,
        minOrderValue: new Prisma.Decimal(d.minOrderValue.toFixed(2)),
      },
    });

    await logAdminActivity({
      userId: admin.id,
      action: "SETTINGS_UPDATED",
      entityType: "StoreSettings",
      entityId: "default",
      details: { displayName: d.displayName },
    });

    revalidatePath("/", "layout");
    revalidatePath("/admin/settings");
    return { success: true, message: "Store settings saved successfully." };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save settings.",
    };
  }
}
