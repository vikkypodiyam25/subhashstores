"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCouponAction, saveCouponAction } from "@/actions/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/money";
import { formatDate } from "@/lib/utils";

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  startDate: string;
  expiryDate: string;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
}

export function CouponsManagerClient({
  coupons,
  currencySymbol,
}: {
  coupons: CouponRow[];
  currencySymbol: string;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const nextMonth = new Date(Date.now() + 30 * 86400_000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
    discountValue: "10",
    minOrderAmount: "500",
    maxDiscount: "",
    startDate: today,
    expiryDate: nextMonth,
    usageLimit: "",
    perUserLimit: "1",
    isActive: true,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveCouponAction({
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount || 0),
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : 1,
      });
      if (res.success) {
        toast.success("Coupon created.");
        setForm({ ...form, code: "", description: "" });
        router.refresh();
      } else {
        toast.error(res.error || "Could not create coupon.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this coupon?")) return;
    const res = await deleteCouponAction(id);
    if (res.success) {
      toast.success("Coupon deleted.");
      router.refresh();
    } else {
      toast.error(res.error || "Could not delete coupon.");
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-5 luxury-surface p-6 space-y-4 h-fit"
      >
        <h2 className="font-serif text-xl font-semibold text-gold">
          Create Coupon
        </h2>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Coupon Code *</Label>
            <Input
              required
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
              placeholder="FESTIVE10"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Input
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Optional description"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Discount Type</Label>
              <select
                value={form.discountType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    discountType: e.target.value as "PERCENTAGE" | "FIXED",
                  })
                }
                className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (₹)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Value *</Label>
              <Input
                type="number"
                step="0.01"
                required
                value={form.discountValue}
                onChange={(e) =>
                  setForm({ ...form, discountValue: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Min Order (₹)</Label>
              <Input
                type="number"
                min="0"
                value={form.minOrderAmount}
                onChange={(e) =>
                  setForm({ ...form, minOrderAmount: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Max Discount (₹)</Label>
              <Input
                type="number"
                min="0"
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: e.target.value })
                }
                placeholder="Optional"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Start Date</Label>
              <Input
                type="date"
                required
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label>Expiry Date</Label>
              <Input
                type="date"
                required
                value={form.expiryDate}
                onChange={(e) =>
                  setForm({ ...form, expiryDate: e.target.value })
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Usage Limit</Label>
              <Input
                type="number"
                min="1"
                value={form.usageLimit}
                onChange={(e) =>
                  setForm({ ...form, usageLimit: e.target.value })
                }
                placeholder="Unlimited"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Per User Limit</Label>
              <Input
                type="number"
                min="1"
                value={form.perUserLimit}
                onChange={(e) =>
                  setForm({ ...form, perUserLimit: e.target.value })
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-[#C6A36A]"
            />
            Active
          </label>
        </div>
        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : "Create Coupon"}
        </Button>
      </form>

      <div className="xl:col-span-7 luxury-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Validity</th>
              <th className="p-4 text-right">Usage</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {coupons.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-soft-gray">
                  No coupons configured.
                </td>
              </tr>
            ) : (
              coupons.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-mono font-semibold text-gold">
                    {c.code}
                    {c.minOrderAmount > 0 && (
                      <span className="block text-[11px] font-sans font-normal text-soft-gray">
                        Min {formatCurrency(c.minOrderAmount, currencySymbol)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    {c.discountType === "PERCENTAGE"
                      ? `${c.discountValue}%`
                      : formatCurrency(c.discountValue, currencySymbol)}
                  </td>
                  <td className="p-4 text-xs text-soft-gray">
                    {formatDate(c.startDate)} → {formatDate(c.expiryDate)}
                  </td>
                  <td className="p-4 text-right text-xs">
                    {c.usedCount} / {c.usageLimit ?? "∞"}
                  </td>
                  <td className="p-4">
                    <Badge variant={c.isActive ? "success" : "secondary"}>
                      {c.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <Button
                      size="iconSm"
                      variant="ghost"
                      className="text-rose-400"
                      onClick={() => handleDelete(c.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
