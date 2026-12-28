import { Star } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ReviewModerationButtons } from "@/components/admin/ReviewModerationButtons";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const reviews = await prisma.productReview.findMany({
    include: {
      product: { select: { name: true, slug: true } },
      user: { select: { name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Moderation
        </p>
        <h1 className="font-serif text-3xl font-semibold">
          Product Reviews ({reviews.length})
        </h1>
      </div>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="luxury-surface p-10 text-center text-soft-gray">
            No customer reviews submitted yet.
          </div>
        ) : (
          reviews.map((rev) => (
            <div key={rev.id} className="luxury-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-warm-white">
                    {rev.product.name}
                  </p>
                  <p className="text-xs text-soft-gray">
                    By {rev.user.name} • {formatDate(rev.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-gold text-sm font-semibold">
                    <Star className="h-4 w-4 fill-gold" /> {rev.rating}/5
                  </span>
                  <Badge variant={rev.isApproved ? "success" : "warning"}>
                    {rev.isApproved ? "Approved" : "Pending"}
                  </Badge>
                </div>
              </div>
              {rev.title && (
                <p className="text-sm font-medium text-champagne">{rev.title}</p>
              )}
              <p className="text-sm text-soft-gray">{rev.comment}</p>
              <ReviewModerationButtons
                id={rev.id}
                isApproved={rev.isApproved}
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
