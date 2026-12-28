"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, requireUser } from "@/lib/auth-guards";
import { addToServerCartAction } from "./cart";

export async function getWishlistProductIdsAction(): Promise<string[]> {
  const user = await getCurrentUser();
  if (!user) return [];

  const wishlist = await prisma.wishlist.findUnique({
    where: { userId: user.id },
    include: { items: { select: { productId: true } } },
  });

  return wishlist?.items.map((i) => i.productId) ?? [];
}

export async function toggleWishlistAction(
  productId: string
): Promise<{ success: boolean; wishlisted?: boolean; error?: string }> {
  try {
    const user = await requireUser();

    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { id: true, isActive: true },
    });
    if (!product || !product.isActive) {
      return { success: false, error: "Product not found." };
    }

    const wishlist = await prisma.wishlist.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
    });

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        wishlistId_productId: {
          wishlistId: wishlist.id,
          productId,
        },
      },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      revalidatePath("/wishlist");
      revalidatePath("/account");
      return { success: true, wishlisted: false };
    }

    await prisma.wishlistItem.create({
      data: { wishlistId: wishlist.id, productId },
    });

    revalidatePath("/wishlist");
    revalidatePath("/account");
    return { success: true, wishlisted: true };
  } catch (err) {
    return {
      success: false,
      error:
        err instanceof Error && err.message.includes("sign in")
          ? "Please sign in to save items to your wishlist."
          : "Failed to update wishlist.",
    };
  }
}

export async function moveWishlistToCartAction(
  productId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await requireUser();
    const cartResult = await addToServerCartAction({ productId, quantity: 1 });
    if (!cartResult.success) {
      return { success: false, error: cartResult.error };
    }

    const wishlist = await prisma.wishlist.findUnique({
      where: { userId: user.id },
    });
    if (wishlist) {
      await prisma.wishlistItem.deleteMany({
        where: { wishlistId: wishlist.id, productId },
      });
    }

    revalidatePath("/wishlist");
    revalidatePath("/cart");
    return { success: true };
  } catch {
    return { success: false, error: "Failed to move item to cart." };
  }
}
