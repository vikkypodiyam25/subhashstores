"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { updateOrderStatusAction } from "@/actions/admin";
import { ORDER_STATUS_LABELS } from "@/lib/rbac";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function OrderStatusUpdater({
  orderId,
  currentStatus,
  currentPaymentStatus,
  allowedNextStatuses,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  currentPaymentStatus: PaymentStatus;
  allowedNextStatuses: OrderStatus[];
}) {
  const router = useRouter();
  const [newStatus, setNewStatus] = useState<OrderStatus>(currentStatus);
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>(currentPaymentStatus);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateOrderStatusAction({
        orderId,
        newStatus,
        paymentStatus,
        note,
      });
      if (res.success) {
        toast.success("Order updated.");
        setNote("");
        router.refresh();
      } else {
        toast.error(res.error || "Could not update order.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="luxury-surface p-6 space-y-4">
      <h2 className="font-serif text-lg font-semibold text-gold">
        Update Order Status
      </h2>

      <div className="space-y-1.5">
        <Label>Order Status</Label>
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
          className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
        >
          <option value={currentStatus}>
            {ORDER_STATUS_LABELS[currentStatus]} (Current)
          </option>
          {allowedNextStatuses.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <Label>Payment Status</Label>
        <select
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
          className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
        >
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="FAILED">Failed</option>
          <option value="REFUNDED">Refunded</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label>Status Note (saved in timeline)</Label>
        <Textarea
          rows={2}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional note for history / cancellation reason"
        />
      </div>

      <Button type="submit" disabled={saving} className="w-full">
        {saving ? "Updating..." : "Save Status Update"}
      </Button>
    </form>
  );
}
