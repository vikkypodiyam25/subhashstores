"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  deleteReviewAction,
  updateReviewApprovalAction,
} from "@/actions/admin";
import { Button } from "@/components/ui/button";

export function ReviewModerationButtons({
  id,
  isApproved,
}: {
  id: string;
  isApproved: boolean;
}) {
  const router = useRouter();
  return (
    <div className="flex gap-2 justify-end">
      <Button
        size="sm"
        variant={isApproved ? "outline" : "default"}
        onClick={async () => {
          const res = await updateReviewApprovalAction(id, !isApproved);
          if (res.success) {
            toast.success(isApproved ? "Review hidden" : "Review approved");
            router.refresh();
          }
        }}
      >
        {isApproved ? "Hide" : "Approve"}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        className="text-rose-400"
        onClick={async () => {
          if (!window.confirm("Delete this review?")) return;
          const res = await deleteReviewAction(id);
          if (res.success) {
            toast.success("Review deleted");
            router.refresh();
          }
        }}
      >
        Delete
      </Button>
    </div>
  );
}
