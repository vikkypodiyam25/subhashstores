"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function DeleteActionButton({
  id,
  action,
  label = "item",
}: {
  id: string;
  action: (id: string) => Promise<{ success: boolean; error?: string; message?: string }>;
  label?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    if (!window.confirm(`Are you sure you want to delete this ${label}?`)) {
      return;
    }
    setBusy(true);
    try {
      const res = await action(id);
      if (res.success) {
        toast.success(res.message || "Deleted.");
        router.refresh();
      } else {
        toast.error(res.error || "Could not delete.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      size="iconSm"
      variant="ghost"
      disabled={busy}
      onClick={handleDelete}
      aria-label={`Delete ${label}`}
      className="text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
