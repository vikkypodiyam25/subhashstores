"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { adjustInventoryAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InventoryAdjustClient({
  products,
}: {
  products: Array<{ id: string; name: string; sku: string; stock: number }>;
}) {
  const router = useRouter();
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [changeQuantity, setChangeQuantity] = useState("10");
  const [reason, setReason] = useState<
    "RESTOCK" | "DAMAGED" | "RETURNED" | "MANUAL_ADJUSTMENT" | "INITIAL_STOCK"
  >("RESTOCK");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adjustInventoryAction({
        productId,
        changeQuantity: Number(changeQuantity),
        reason,
        note,
      });
      if (res.success) {
        toast.success(res.message || "Stock updated.");
        setNote("");
        router.refresh();
      } else {
        toast.error(res.error || "Adjustment failed.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="luxury-surface p-6 space-y-4">
      <h2 className="font-serif text-xl font-semibold text-gold">
        Adjust Stock (Ledger Recorded)
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Product</Label>
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) — Stock: {p.stock}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label>Change Qty (+/-)</Label>
          <Input
            type="number"
            required
            value={changeQuantity}
            onChange={(e) => setChangeQuantity(e.target.value)}
            placeholder="+10 or -2"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Reason</Label>
          <select
            value={reason}
            onChange={(e) =>
              setReason(e.target.value as typeof reason)
            }
            className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
          >
            <option value="RESTOCK">Restock</option>
            <option value="RETURNED">Returned</option>
            <option value="DAMAGED">Damaged</option>
            <option value="MANUAL_ADJUSTMENT">Manual Adjustment</option>
            <option value="INITIAL_STOCK">Initial Stock</option>
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
          <Label>Note (optional)</Label>
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Supplier invoice / adjustment note"
          />
        </div>

        <div className="flex items-end">
          <Button type="submit" disabled={saving || !productId} className="w-full">
            {saving ? "Saving..." : "Apply Adjustment"}
          </Button>
        </div>
      </div>
    </form>
  );
}
