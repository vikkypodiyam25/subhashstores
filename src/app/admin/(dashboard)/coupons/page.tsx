import { prisma } from "@/lib/prisma";
import { getStoreSettings } from "@/lib/settings";
import { toNumber } from "@/lib/money";
import { CouponsManagerClient } from "@/components/admin/CouponsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  const [settings, coupons] = await Promise.all([
    getStoreSettings(),
    prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Promotions
        </p>
        <h1 className="font-serif text-3xl font-semibold">Coupons</h1>
      </div>
      <CouponsManagerClient
        currencySymbol={settings.currencySymbol}
        coupons={coupons.map((c) => ({
          id: c.id,
          code: c.code,
          description: c.description,
          discountType: c.discountType,
          discountValue: toNumber(c.discountValue),
          minOrderAmount: toNumber(c.minOrderAmount),
          maxDiscount: c.maxDiscount ? toNumber(c.maxDiscount) : null,
          startDate: c.startDate.toISOString(),
          expiryDate: c.expiryDate.toISOString(),
          usageLimit: c.usageLimit,
          usedCount: c.usedCount,
          isActive: c.isActive,
        }))}
      />
    </div>
  );
}
