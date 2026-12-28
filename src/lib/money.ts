/**
 * Decimal-safe monetary arithmetic operating strictly in integer minor units (paise).
 * Eliminates IEEE-754 floating-point drift during price, discount, tax, and order calculations.
 */

export type MoneyInput = number | string | { toString(): string } | null | undefined;

export function toPaise(value: MoneyInput): number {
  if (value === null || value === undefined || value === "") return 0;
  const raw = typeof value === "number" ? value.toFixed(6) : value.toString().trim();
  if (!raw) return 0;

  const negative = raw.startsWith("-");
  const cleaned = raw.replace(/^[+-]/, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) {
    throw new Error(`Invalid monetary value: ${raw}`);
  }

  const [wholePart, fracPart = ""] = cleaned.split(".");
  const paddedFrac = (fracPart + "000").slice(0, 3);
  const paiseStr = paddedFrac.slice(0, 2);
  const roundingDigit = Number(paddedFrac[2]);

  let total = Number(wholePart) * 100 + Number(paiseStr);
  if (roundingDigit >= 5) {
    total += 1;
  }

  return negative ? -total : total;
}

export function fromPaise(paise: number): string {
  const rounded = Math.round(paise);
  const sign = rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, "0");
  return `${sign}${whole}.${frac}`;
}

export function toNumber(value: MoneyInput): number {
  return toPaise(value) / 100;
}

export function addMoney(...values: MoneyInput[]): string {
  const sum = values.reduce<number>((acc, val) => acc + toPaise(val), 0);
  return fromPaise(sum);
}

export function subtractMoney(a: MoneyInput, b: MoneyInput): string {
  return fromPaise(toPaise(a) - toPaise(b));
}

export function multiplyMoney(unit: MoneyInput, quantity: number): string {
  return fromPaise(Math.round(toPaise(unit) * quantity));
}

export function percentOf(base: MoneyInput, percent: MoneyInput): string {
  const basePaise = toPaise(base);
  const pct = toNumber(percent);
  return fromPaise(Math.round((basePaise * pct) / 100));
}

export function calculateDiscountPercent(regularPrice: MoneyInput, salePrice: MoneyInput): number {
  const regular = toPaise(regularPrice);
  const sale = toPaise(salePrice);
  if (regular <= 0 || sale <= 0 || sale >= regular) return 0;
  return Math.round(((regular - sale) / regular) * 100);
}

export function getEffectivePricePaise(
  regularPrice: MoneyInput,
  salePrice?: MoneyInput
): number {
  const regular = toPaise(regularPrice);
  if (salePrice === null || salePrice === undefined || salePrice === "") return regular;
  const sale = toPaise(salePrice);
  return sale > 0 && sale < regular ? sale : regular;
}

export function formatCurrency(value: MoneyInput, currencySymbol = "₹"): string {
  const amount = toNumber(value);
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
  return `${currencySymbol}${formatted}`;
}

export interface OrderTotalsInput {
  items: Array<{
    regularPrice: MoneyInput;
    salePrice?: MoneyInput;
    quantity: number;
  }>;
  couponDiscountPaise?: number;
  deliveryCharge?: MoneyInput;
  freeDeliveryThreshold?: MoneyInput;
  fulfillmentMethod: "DELIVERY" | "PICKUP";
  taxEnabled?: boolean;
  taxRate?: MoneyInput;
}

export interface OrderTotalsResult {
  subtotal: string;
  discountAmount: string;
  deliveryCharge: string;
  taxAmount: string;
  total: string;
  subtotalPaise: number;
  discountPaise: number;
  deliveryPaise: number;
  taxPaise: number;
  totalPaise: number;
}

export function calculateOrderTotals(input: OrderTotalsInput): OrderTotalsResult {
  const subtotalPaise = input.items.reduce((sum, item) => {
    const unitPaise = getEffectivePricePaise(item.regularPrice, item.salePrice);
    return sum + unitPaise * item.quantity;
  }, 0);

  const discountPaise = Math.min(
    Math.max(0, Math.round(input.couponDiscountPaise ?? 0)),
    subtotalPaise
  );

  const afterDiscountPaise = Math.max(0, subtotalPaise - discountPaise);

  let deliveryPaise = 0;
  if (input.fulfillmentMethod === "DELIVERY") {
    const configuredDelivery = Math.max(0, toPaise(input.deliveryCharge));
    const thresholdPaise =
      input.freeDeliveryThreshold !== null &&
      input.freeDeliveryThreshold !== undefined &&
      input.freeDeliveryThreshold !== ""
        ? toPaise(input.freeDeliveryThreshold)
        : null;

    if (thresholdPaise !== null && thresholdPaise > 0 && afterDiscountPaise >= thresholdPaise) {
      deliveryPaise = 0;
    } else {
      deliveryPaise = configuredDelivery;
    }
  }

  let taxPaise = 0;
  if (input.taxEnabled && input.taxRate) {
    const rate = toNumber(input.taxRate);
    if (rate > 0) {
      taxPaise = Math.round((afterDiscountPaise * rate) / 100);
    }
  }

  const totalPaise = Math.max(0, afterDiscountPaise + deliveryPaise + taxPaise);

  return {
    subtotal: fromPaise(subtotalPaise),
    discountAmount: fromPaise(discountPaise),
    deliveryCharge: fromPaise(deliveryPaise),
    taxAmount: fromPaise(taxPaise),
    total: fromPaise(totalPaise),
    subtotalPaise,
    discountPaise,
    deliveryPaise,
    taxPaise,
    totalPaise,
  };
}
