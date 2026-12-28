import { describe, expect, it } from "vitest";
import {
  canCustomerCancelOrder,
  getAllowedOrderTransitions,
  hasPermission,
  isAdminRole,
} from "@/lib/rbac";
import {
  buildOrderWhatsAppMessage,
  buildProductEnquiryMessage,
  buildWhatsAppUrl,
  normalizeWhatsAppNumber,
} from "@/lib/whatsapp";
import { escapeCsvCell, safeUrl, slugify } from "@/lib/utils";
import { checkRateLimit } from "@/lib/security";

describe("RBAC permissions and order transitions", () => {
  it("distinguishes admin roles from customers", () => {
    expect(isAdminRole("SUPER_ADMIN")).toBe(true);
    expect(isAdminRole("ADMIN")).toBe(true);
    expect(isAdminRole("MANAGER")).toBe(true);
    expect(isAdminRole("STAFF")).toBe(true);
    expect(isAdminRole("CUSTOMER")).toBe(false);
    expect(isAdminRole(null)).toBe(false);
  });

  it("enforces role permissions", () => {
    expect(hasPermission("SUPER_ADMIN", "staff:manage")).toBe(true);
    expect(hasPermission("ADMIN", "settings:write")).toBe(true);
    expect(hasPermission("MANAGER", "products:write")).toBe(true);
    expect(hasPermission("MANAGER", "settings:write")).toBe(false);
    expect(hasPermission("STAFF", "orders:update")).toBe(true);
    expect(hasPermission("STAFF", "products:delete")).toBe(false);
    expect(hasPermission("CUSTOMER", "orders:view")).toBe(false);
  });

  it("returns valid status transitions per fulfillment method", () => {
    expect(getAllowedOrderTransitions("PENDING", "DELIVERY")).toEqual([
      "CONFIRMED",
      "CANCELLED",
    ]);
    expect(getAllowedOrderTransitions("READY_FOR_DISPATCH", "PICKUP")).toContain(
      "DELIVERED"
    );
    expect(getAllowedOrderTransitions("DELIVERED", "DELIVERY")).toEqual([]);
    expect(getAllowedOrderTransitions("CANCELLED", "DELIVERY")).toEqual([]);
    expect(canCustomerCancelOrder("PENDING")).toBe(true);
    expect(canCustomerCancelOrder("CONFIRMED")).toBe(true);
    expect(canCustomerCancelOrder("SHIPPED")).toBe(false);
  });
});

describe("WhatsApp integration helpers", () => {
  it("normalizes Indian 10-digit numbers with 91 prefix", () => {
    expect(normalizeWhatsAppNumber("9009446633")).toBe("919009446633");
    expect(normalizeWhatsAppNumber("+91 90094-46633")).toBe("919009446633");
  });

  it("URL-encodes prefilled WhatsApp enquiry messages", () => {
    const msg = buildProductEnquiryMessage({
      productName: "Glass Bangles Set",
      sku: "GB-001",
      price: "₹349",
    });
    const url = buildWhatsAppUrl(msg, "9009446633");
    expect(url).toContain("https://wa.me/919009446633?text=");
    expect(url).toContain(encodeURIComponent("GB-001"));

    const orderMsg = buildOrderWhatsAppMessage({
      orderNumber: "NSGS-261228-ABCDE",
      status: "Confirmed",
    });
    expect(orderMsg).toContain("NSGS-261228-ABCDE");
  });
});

describe("Security and utility helpers", () => {
  it("neutralizes spreadsheet formula injection in CSV export", () => {
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe(`"'=SUM(A1:A2)"`);
    expect(escapeCsvCell("+123")).toBe(`"'+123"`);
    expect(escapeCsvCell("safe")).toBe(`"safe"`);
  });

  it("blocks javascript: URLs in safeUrl", () => {
    expect(safeUrl("javascript:alert(1)")).toBe("/");
    expect(safeUrl("/products")).toBe("/products");
    expect(safeUrl("https://wa.me/919009446633")).toBe("https://wa.me/919009446633");
  });

  it("generates clean SEO slugs", () => {
    expect(slugify("Gold-Plated Kundan Necklace!")).toBe(
      "gold-plated-kundan-necklace"
    );
  });

  it("enforces rate limiting window", () => {
    const key = `test-limit-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10_000).allowed).toBe(false);
  });
});
