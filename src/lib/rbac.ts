import type { UserRole, OrderStatus, FulfillmentMethod } from "@prisma/client";

export const ADMIN_ROLES: readonly UserRole[] = [
  "SUPER_ADMIN",
  "ADMIN",
  "MANAGER",
  "STAFF",
] as const;

export type Permission =
  | "dashboard:view"
  | "products:view"
  | "products:write"
  | "products:delete"
  | "categories:view"
  | "categories:write"
  | "categories:delete"
  | "orders:view"
  | "orders:update"
  | "orders:export"
  | "customers:view"
  | "customers:manage"
  | "inventory:view"
  | "inventory:adjust"
  | "coupons:view"
  | "coupons:write"
  | "banners:view"
  | "banners:write"
  | "reviews:manage"
  | "reports:view"
  | "settings:view"
  | "settings:write"
  | "enquiries:view"
  | "activity:view"
  | "staff:manage";

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  SUPER_ADMIN: [
    "dashboard:view",
    "products:view",
    "products:write",
    "products:delete",
    "categories:view",
    "categories:write",
    "categories:delete",
    "orders:view",
    "orders:update",
    "orders:export",
    "customers:view",
    "customers:manage",
    "inventory:view",
    "inventory:adjust",
    "coupons:view",
    "coupons:write",
    "banners:view",
    "banners:write",
    "reviews:manage",
    "reports:view",
    "settings:view",
    "settings:write",
    "enquiries:view",
    "activity:view",
    "staff:manage",
  ],
  ADMIN: [
    "dashboard:view",
    "products:view",
    "products:write",
    "products:delete",
    "categories:view",
    "categories:write",
    "categories:delete",
    "orders:view",
    "orders:update",
    "orders:export",
    "customers:view",
    "customers:manage",
    "inventory:view",
    "inventory:adjust",
    "coupons:view",
    "coupons:write",
    "banners:view",
    "banners:write",
    "reviews:manage",
    "reports:view",
    "settings:view",
    "settings:write",
    "enquiries:view",
    "activity:view",
  ],
  MANAGER: [
    "dashboard:view",
    "products:view",
    "products:write",
    "categories:view",
    "categories:write",
    "orders:view",
    "orders:update",
    "orders:export",
    "customers:view",
    "inventory:view",
    "inventory:adjust",
    "coupons:view",
    "banners:view",
    "reviews:manage",
    "reports:view",
    "enquiries:view",
  ],
  STAFF: [
    "dashboard:view",
    "products:view",
    "categories:view",
    "orders:view",
    "orders:update",
    "inventory:view",
    "enquiries:view",
  ],
  CUSTOMER: [],
};

export function isAdminRole(role?: string | null): role is UserRole {
  return !!role && ADMIN_ROLES.includes(role as UserRole);
}

export function hasPermission(role: UserRole | undefined | null, permission: Permission): boolean {
  if (!role) return false;
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function getAllowedOrderTransitions(
  current: OrderStatus,
  fulfillment: FulfillmentMethod
): OrderStatus[] {
  if (current === "CANCELLED" || current === "DELIVERED") {
    return [];
  }
  if (fulfillment === "PICKUP") {
    const map: Record<OrderStatus, OrderStatus[]> = {
      PENDING: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["PROCESSING", "READY_FOR_DISPATCH", "CANCELLED"],
      PROCESSING: ["READY_FOR_DISPATCH", "CANCELLED"],
      READY_FOR_DISPATCH: ["DELIVERED", "CANCELLED"],
      SHIPPED: ["DELIVERED"],
      DELIVERED: [],
      CANCELLED: [],
    };
    return map[current] ?? [];
  }
  const map: Record<OrderStatus, OrderStatus[]> = {
    PENDING: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PROCESSING", "CANCELLED"],
    PROCESSING: ["READY_FOR_DISPATCH", "CANCELLED"],
    READY_FOR_DISPATCH: ["SHIPPED", "CANCELLED"],
    SHIPPED: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
  };
  return map[current] ?? [];
}

export function canCustomerCancelOrder(status: OrderStatus): boolean {
  return status === "PENDING" || status === "CONFIRMED";
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PROCESSING: "Processing",
  READY_FOR_DISPATCH: "Ready for Dispatch",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  PENDING: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  CONFIRMED: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  PROCESSING: "bg-purple-500/15 text-purple-300 border-purple-500/30",
  READY_FOR_DISPATCH: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
  SHIPPED: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  DELIVERED: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  CANCELLED: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};
