"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-guards";
import { getEffectivePricePaise, fromPaise, toNumber } from "@/lib/money";

export interface CartItemDTO {
  id: string;
  productId: string;
  variantId: string | null;
  productName: string;
  slug: string;
  sku: string;
  variantLabel: string | null;
  imageUrl: string;
  regularPrice: number;
  salePrice: number | null;
  unitPrice: number;
  quantity: number;
  stock: number;
  lineTotal: number;
  inStock: boolean;
}

export interface CartSummaryDTO {
  items: CartItemDTO[];
  itemCount: number;
  subtotal: number;
  authenticated: boolean;
}

async function ensureUserCart(userId: string) {
  return prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export async function getServerCartAction(): Promise<CartSummaryDTO> {
  const user = await getCurrentUser();
  if (!user) {
    return { items: [], itemCount: 0, subtotal: 0, authenticated: false };
  }

  const cart = await prisma.cart.findUnique({
    where: { userId: user.id },
    include: {
      items: {
        include: {
          product: {
            include: {
              images: {
                orderBy: [{ isPrimary: "desc" }, { displayOrder: "asc" }],
                take: 1,
              },
            },
          },
          variant: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!cart) {
    return { items: [], itemCount: 0, subtotal: 0, authenticated: true };
  }

  let subtotalPaise = 0;
  let itemCount = 0;

  const items: CartItemDTO[] = cart.items
    .filter((i) => i.product.isActive)
    .map((item) => {
      const regular = item.variant?.regularPrice ?? item.product.regularPrice;
      const sale = item.variant?.salePrice ?? item.product.salePrice;
      const stock = item.variant ? item.variant.stock : item.product.stock;
      const unitPaise = getEffectivePricePaise(regular, sale);
      const linePaise = unitPaise * item.quantity;

      subtotalPaise += linePaise;
      itemCount += item.quantity;

      return {
        id: item.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.product.name,
        slug: item.product.slug,
        sku: item.variant?.sku || item.product.sku,
        variantLabel: item.variant
          ? `${item.variant.name}: ${item.variant.value}`
          : null,
        imageUrl:
          item.variant?.imageUrl ||
          item.product.images[0]?.url ||
          "/images/categories/new-arrivals.jpg",
        regularPrice: toNumber(regular),
        salePrice: sale ? toNumber(sale) : null,
        unitPrice: toNumber(fromPaise(unitPaise)),
        quantity: item.quantity,
        stock,
        lineTotal: toNumber(fromPaise(linePaise)),
        inStock: stock >= item.quantity && stock > 0,
      };
    });

  return {
    items,
    itemCount,
    subtotal: toNumber(fromPaise(subtotalPaise)),
    authenticated: true,
  };
}

export async function addToServerCartAction(params: {
  productId: string;
  variantId?: string | null;
  quantity?: number;
}): Promise<{ success: boolean; error?: string; cart?: CartSummaryDTO }> {
  const user = await getCurrentUser();
  if (!user) {
    return { success: false, error: "UNAUTHENTICATED" };
  }

  const quantity = Math.max(1, Math.min(99, Math.floor(params.quantity ?? 1)));

  try {
    const product = await prisma.product.findUnique({
      where: { id: params.productId },
      include: { variants: true },
    });

    if (!product || !product.isActive) {
      return { success: false, error: "Product is no longer available." };
    }

    let availableStock = product.stock;
    let resolvedVariantId: string | null = null;

    if (params.variantId) {
      const variant = product.variants.find(
        (v) => v.id === params.variantId && v.isActive
      );
      if (!variant) {
        return { success: false, error: "Selected variant is unavailable." };
      }
      resolvedVariantId = variant.id;
      availableStock = variant.stock;
    }

    if (availableStock <= 0) {
      return { success: false, error: "This item is currently out of stock." };
    }

    const cart = await ensureUserCart(user.id);

    const existing = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId: product.id,
        variantId: resolvedVariantId,
      },
    });

    const newQty = (existing?.quantity ?? 0) + quantity;
    if (newQty > availableStock) {
      return {
        success: false,
        error: `Only ${availableStock} unit(s) available in stock.`,
      };
    }

    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: newQty },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: product.id,
          variantId: resolvedVariantId,
          quantity: newQty,
        },
      });
    }

    revalidatePath("/cart");
    const updatedCart = await getServerCartAction();
    return { success: true, cart: updatedCart };
  } catch (error) {
    console.error("Add to cart error:", error);
    return { success: false, error: "Failed to add item to cart." };
  }
}

export async function updateServerCartQuantityAction(
  cartItemId: string,
  quantity: number
): Promise<{ success: boolean; error?: string; cart?: CartSummaryDTO }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Please sign in." };

  const qty = Math.floor(quantity);

  try {
    const item = await prisma.cartItem.findFirst({
      where: { id: cartItemId, cart: { userId: user.id } },
      include: { product: true, variant: true },
    });

    if (!item) return { success: false, error: "Cart item not found." };

    if (qty <= 0) {
      await prisma.cartItem.delete({ where: { id: item.id } });
    } else {
      const stock = item.variant ? item.variant.stock : item.product.stock;
      if (qty > stock) {
        return {
          success: false,
          error: `Only ${stock} unit(s) available in stock.`,
        };
      }
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { quantity: Math.min(99, qty) },
      });
    }

    revalidatePath("/cart");
    return { success: true, cart: await getServerCartAction() };
  } catch {
    return { success: false, error: "Failed to update cart quantity." };
  }
}

export async function removeServerCartItemAction(
  cartItemId: string
): Promise<{ success: boolean; error?: string; cart?: CartSummaryDTO }> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Please sign in." };

  try {
    await prisma.cartItem.deleteMany({
      where: { id: cartItemId, cart: { userId: user.id } },
    });
    revalidatePath("/cart");
    return { success: true, cart: await getServerCartAction() };
  } catch {
    return { success: false, error: "Failed to remove item." };
  }
}

export async function mergeGuestCartAction(
  items: Array<{ productId: string; variantId?: string | null; quantity: number }>
): Promise<CartSummaryDTO> {
  const user = await getCurrentUser();
  if (!user || !items.length) {
    return getServerCartAction();
  }

  for (const item of items.slice(0, 30)) {
    await addToServerCartAction({
      productId: item.productId,
      variantId: item.variantId ?? null,
      quantity: Math.max(1, Math.min(20, Math.floor(item.quantity))),
    });
  }

  return getServerCartAction();
}
