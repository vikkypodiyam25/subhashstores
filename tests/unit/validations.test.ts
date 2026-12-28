import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema, addressSchema } from "@/lib/validations/auth";
import { productSchema } from "@/lib/validations/catalog";
import { checkoutSchema, couponSchema } from "@/lib/validations/store";

describe("Zod validation schemas", () => {
  it("validates customer registration and rejects weak passwords", () => {
    const bad = registerSchema.safeParse({
      name: "Test",
      email: "test@example.com",
      phone: "9876543210",
      password: "weak",
      confirmPassword: "weak",
    });
    expect(bad.success).toBe(false);

    const good = registerSchema.safeParse({
      name: "Test Customer",
      email: "TEST@EXAMPLE.COM",
      phone: "9876543210",
      password: "StrongPassword1",
      confirmPassword: "StrongPassword1",
    });
    expect(good.success).toBe(true);
    if (good.success) expect(good.data.email).toBe("test@example.com");
  });

  it("validates login schema", () => {
    expect(loginSchema.safeParse({ email: "a@b.com", password: "secret" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "invalid", password: "" }).success).toBe(false);
  });

  it("validates delivery checkout requires address and PIN code", () => {
    const missingAddress = checkoutSchema.safeParse({
      customerName: "Asha Jain",
      customerPhone: "9876543210",
      customerEmail: "asha@example.com",
      fulfillmentMethod: "DELIVERY",
      paymentMethod: "COD",
      idempotencyKey: "12345678-abcd",
    });
    expect(missingAddress.success).toBe(false);

    const pickupOk = checkoutSchema.safeParse({
      customerName: "Asha Jain",
      customerPhone: "9876543210",
      customerEmail: "asha@example.com",
      fulfillmentMethod: "PICKUP",
      paymentMethod: "PAY_AT_STORE",
      idempotencyKey: "12345678-abcd",
    });
    expect(pickupOk.success).toBe(true);
  });

  it("rejects product salePrice >= regularPrice", () => {
    const bad = productSchema.safeParse({
      name: "Necklace",
      sku: "AJ-100",
      description: "Detailed description here",
      regularPrice: 500,
      salePrice: 600,
      stock: 10,
      categoryId: "cat_1",
    });
    expect(bad.success).toBe(false);
  });

  it("validates Indian 6-digit PIN code in addresses", () => {
    expect(
      addressSchema.safeParse({
        label: "Home",
        fullName: "Deepak",
        phone: "9009446633",
        line1: "High School Road",
        city: "Jagdalpur",
        state: "Chhattisgarh",
        pincode: "49400",
      }).success
    ).toBe(false);
  });

  it("normalizes coupon code to uppercase", () => {
    const parsed = couponSchema.safeParse({
      code: "festive10",
      discountType: "PERCENTAGE",
      discountValue: 10,
      startDate: "2026-01-01",
      expiryDate: "2026-12-31",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data.code).toBe("FESTIVE10");
  });
});
