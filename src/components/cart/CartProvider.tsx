"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { toast } from "sonner";
import {
  addToServerCartAction,
  getServerCartAction,
  mergeGuestCartAction,
  removeServerCartItemAction,
  updateServerCartQuantityAction,
  type CartItemDTO,
} from "@/actions/cart";
import {
  getWishlistProductIdsAction,
  toggleWishlistAction,
} from "@/actions/wishlist";

const GUEST_CART_KEY = "nsgs_guest_cart_v1";

export interface GuestCartItem {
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
}

interface CartContextValue {
  items: CartItemDTO[];
  itemCount: number;
  subtotal: number;
  authenticated: boolean;
  loading: boolean;
  wishlistIds: Set<string>;
  addToCart: (params: {
    productId: string;
    variantId?: string | null;
    quantity?: number;
    snapshot?: Omit<GuestCartItem, "id" | "quantity" | "productId" | "variantId">;
  }) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearLocalAfterCheckout: () => Promise<void>;
  refreshCart: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;
  isWishlisted: (productId: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

function readGuestCart(): GuestCartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestCart(items: GuestCartItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
}

function toCartDTO(guest: GuestCartItem[]): {
  items: CartItemDTO[];
  itemCount: number;
  subtotal: number;
} {
  let subtotal = 0;
  let itemCount = 0;
  const items: CartItemDTO[] = guest.map((g) => {
    const lineTotal = Math.round(g.unitPrice * g.quantity * 100) / 100;
    subtotal = Math.round((subtotal + lineTotal) * 100) / 100;
    itemCount += g.quantity;
    return {
      ...g,
      lineTotal,
      inStock: g.stock >= g.quantity && g.stock > 0,
    };
  });
  return { items, itemCount, subtotal };
}

export function CartProvider({
  children,
  initialAuthenticated,
}: {
  children: React.ReactNode;
  initialAuthenticated: boolean;
}) {
  const [items, setItems] = useState<CartItemDTO[]>([]);
  const [itemCount, setItemCount] = useState(0);
  const [subtotal, setSubtotal] = useState(0);
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const applyCartSummary = useCallback(
    (summary: {
      items: CartItemDTO[];
      itemCount: number;
      subtotal: number;
      authenticated: boolean;
    }) => {
      setItems(summary.items);
      setItemCount(summary.itemCount);
      setSubtotal(summary.subtotal);
      setAuthenticated(summary.authenticated);
    },
    []
  );

  const refreshCart = useCallback(async () => {
    try {
      const serverCart = await getServerCartAction();
      if (serverCart.authenticated) {
        // Merge any guest cart items once on sign-in
        const guest = readGuestCart();
        if (guest.length > 0) {
          const merged = await mergeGuestCartAction(
            guest.map((g) => ({
              productId: g.productId,
              variantId: g.variantId,
              quantity: g.quantity,
            }))
          );
          writeGuestCart([]);
          applyCartSummary(merged);
        } else {
          applyCartSummary(serverCart);
        }
        const wl = await getWishlistProductIdsAction();
        setWishlistIds(new Set(wl));
      } else {
        const guest = readGuestCart();
        applyCartSummary({ ...toCartDTO(guest), authenticated: false });
        setWishlistIds(new Set());
      }
    } catch {
      const guest = readGuestCart();
      applyCartSummary({ ...toCartDTO(guest), authenticated: false });
    } finally {
      setLoading(false);
    }
  }, [applyCartSummary]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart: CartContextValue["addToCart"] = useCallback(
    async ({ productId, variantId = null, quantity = 1, snapshot }) => {
      if (authenticated) {
        const res = await addToServerCartAction({
          productId,
          variantId,
          quantity,
        });
        if (res.success && res.cart) {
          applyCartSummary(res.cart);
          toast.success("Added to your cart");
          return true;
        }
        if (res.error !== "UNAUTHENTICATED") {
          toast.error(res.error || "Could not add item to cart");
          return false;
        }
      }

      if (!snapshot) {
        toast.error("Please sign in to add this item to your cart.");
        return false;
      }

      const guest = readGuestCart();
      const id = `${productId}::${variantId || "base"}`;
      const existingIndex = guest.findIndex((i) => i.id === id);

      if (existingIndex >= 0) {
        const nextQty = guest[existingIndex].quantity + quantity;
        if (nextQty > snapshot.stock) {
          toast.error(`Only ${snapshot.stock} unit(s) available in stock.`);
          return false;
        }
        guest[existingIndex].quantity = nextQty;
      } else {
        if (snapshot.stock < quantity) {
          toast.error("This item is currently out of stock.");
          return false;
        }
        guest.push({
          id,
          productId,
          variantId,
          quantity,
          ...snapshot,
        });
      }

      writeGuestCart(guest);
      applyCartSummary({ ...toCartDTO(guest), authenticated: false });
      toast.success("Added to your cart");
      return true;
    },
    [authenticated, applyCartSummary]
  );

  const updateQuantity = useCallback(
    async (itemId: string, quantity: number) => {
      if (authenticated) {
        const res = await updateServerCartQuantityAction(itemId, quantity);
        if (res.success && res.cart) {
          applyCartSummary(res.cart);
        } else if (res.error) {
          toast.error(res.error);
        }
        return;
      }

      let guest = readGuestCart();
      const idx = guest.findIndex((i) => i.id === itemId);
      if (idx === -1) return;
      if (quantity <= 0) {
        guest = guest.filter((i) => i.id !== itemId);
      } else {
        if (quantity > guest[idx].stock) {
          toast.error(`Only ${guest[idx].stock} unit(s) available.`);
          return;
        }
        guest[idx].quantity = quantity;
      }
      writeGuestCart(guest);
      applyCartSummary({ ...toCartDTO(guest), authenticated: false });
    },
    [authenticated, applyCartSummary]
  );

  const removeItem = useCallback(
    async (itemId: string) => {
      if (authenticated) {
        const res = await removeServerCartItemAction(itemId);
        if (res.success && res.cart) {
          applyCartSummary(res.cart);
          toast.success("Removed from cart");
        }
        return;
      }
      const guest = readGuestCart().filter((i) => i.id !== itemId);
      writeGuestCart(guest);
      applyCartSummary({ ...toCartDTO(guest), authenticated: false });
      toast.success("Removed from cart");
    },
    [authenticated, applyCartSummary]
  );

  const clearLocalAfterCheckout = useCallback(async () => {
    writeGuestCart([]);
    await refreshCart();
  }, [refreshCart]);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      const res = await toggleWishlistAction(productId);
      if (!res.success) {
        toast.error(res.error || "Please sign in to save wishlist items.");
        return false;
      }
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (res.wishlisted) next.add(productId);
        else next.delete(productId);
        return next;
      });
      toast.success(
        res.wishlisted ? "Saved to wishlist" : "Removed from wishlist"
      );
      return !!res.wishlisted;
    },
    []
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.has(productId),
    [wishlistIds]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        authenticated,
        loading,
        wishlistIds,
        addToCart,
        updateQuantity,
        removeItem,
        clearLocalAfterCheckout,
        refreshCart,
        toggleWishlist,
        isWishlisted,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
