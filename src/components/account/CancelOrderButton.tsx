"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cancelCustomerOrderAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCancel() {
    setBusy(true);
    try {
      const res = await cancelCustomerOrderAction(orderId, reason);
      if (res.success) {
        toast.success("Order cancelled and stock restored.");
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Could not cancel order.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <Button variant="destructive" size="sm" onClick={() => setOpen(true)}>
        Cancel Order
      </Button>
    );
  }

  return (
    <div className="luxury-surface p-4 space-y-3 border-rose-500/40">
      <p className="text-xs font-medium text-rose-300">
        Please provide a reason for cancelling this order:
      </p>
      <Input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason (optional)"
      />
      <div className="flex gap-2">
        <Button
          variant="destructive"
          size="sm"
          disabled={busy}
          onClick={handleCancel}
        >
          {busy ? "Cancelling..." : "Confirm Cancellation"}
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Keep Order
        </Button>
      </div>
    </div>
  );
}
