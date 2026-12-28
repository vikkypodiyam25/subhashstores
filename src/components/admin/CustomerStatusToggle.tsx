"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { toggleCustomerStatusAction } from "@/actions/admin";
import { Button } from "@/components/ui/button";

export function CustomerStatusToggle({
  customerId,
  isActive,
}: {
  customerId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleToggle() {
    setBusy(true);
    try {
      const res = await toggleCustomerStatusAction(customerId, !isActive);
      if (res.success) {
        toast.success(res.message || "Updated.");
        router.refresh();
      } else {
        toast.error(res.error || "Could not update.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      size="sm"
      variant={isActive ? "outline" : "goldOutline"}
      disabled={busy}
      onClick={handleToggle}
    >
      {isActive ? "Deactivate" : "Activate"}
    </Button>
  );
}
