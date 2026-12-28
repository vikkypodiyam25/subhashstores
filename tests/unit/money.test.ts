import { describe, expect, it } from "vitest";
import {
  addMoney,
  calculateDiscountPercent,
  calculateOrderTotals,
  fromPaise,
  getEffectivePricePaise,
  toPaise,
} from "@/lib/money";

describe("Decimal-safe money arithmetic", () => {
  it("converts rupees to exact integer paise without float drift", () => {
    expect(toPaise("19.99")).toBe(1999);
    expect(toPaise(0.1 + 0.2)).toBe(30);
    expect(fromPaise(1999)).toBe("19.99");
    expect(addMoney("0.10", "0.20")).toBe("0.30");
  });

  it("calculates sale discount percentages accurately", () => {
    expect(calculateDiscountPercent(1000, 750)).toBe(25);
    expect(calculateDiscountPercent(1000, 1000)).toBe(0);
    expect(calculateDiscountPercent(1000, null)).toBe(0);
  });

  it("picks effective price safely", () => {
    expect(getEffectivePricePaise("500.00", "399.50")).toBe(39950);
    expect(getEffectivePricePaise("500.00", "600.00")).toBe(50000);
    expect(getEffectivePricePaise("500.00", null)).toBe(50000);
  });

  it("computes complete checkout totals with coupon, delivery, threshold, and tax", () => {
    const result = calculateOrderTotals({
      items: [
        { regularPrice: "1000.00", salePrice: "800.00", quantity: 2 },
        { regularPrice: "250.50", quantity: 1 },
      ],
      couponDiscountPaise: 15000, // ₹150
      deliveryCharge: "60.00",
      freeDeliveryThreshold: "2000.00",
      fulfillmentMethod: "DELIVERY",
      taxEnabled: true,
      taxRate: "5",
    });

    // subtotal = 1600 + 250.50 = 1850.50
    expect(result.subtotal).toBe("1850.50");
    expect(result.discountAmount).toBe("150.00");
    // afterDiscount = 1700.50 < 2000 => delivery = 60.00
    expect(result.deliveryCharge).toBe("60.00");
    // tax = 5% of 1700.50 = 85.025 -> 85.03
    expect(result.taxAmount).toBe("85.03");
    // total = 1700.50 + 60.00 + 85.03 = 1845.53
    expect(result.total).toBe("1845.53");
  });

  it("zeroes delivery charge for store pickup", () => {
    const result = calculateOrderTotals({
      items: [{ regularPrice: "300.00", quantity: 1 }],
      deliveryCharge: "50.00",
      fulfillmentMethod: "PICKUP",
    });
    expect(result.deliveryCharge).toBe("0.00");
    expect(result.total).toBe("300.00");
  });

  it("caps coupon discount at subtotal", () => {
    const result = calculateOrderTotals({
      items: [{ regularPrice: "100.00", quantity: 1 }],
      couponDiscountPaise: 50000,
      fulfillmentMethod: "PICKUP",
    });
    expect(result.discountAmount).toBe("100.00");
    expect(result.total).toBe("0.00");
  });
});
