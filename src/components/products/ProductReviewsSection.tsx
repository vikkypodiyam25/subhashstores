"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";
import { submitProductReviewAction } from "@/actions/orders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

interface ReviewDTO {
  id: string;
  rating: number;
  title: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  userName: string;
}

interface ProductReviewsSectionProps {
  productId: string;
  reviews: ReviewDTO[];
  isLoggedIn: boolean;
}

export function ProductReviewsSection({
  productId,
  reviews,
  isLoggedIn,
}: ProductReviewsSectionProps) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await submitProductReviewAction({
        productId,
        rating,
        title,
        comment,
      });
      if (res.success) {
        toast.success(res.message || "Review submitted.");
        setTitle("");
        setComment("");
      } else {
        toast.error(res.error || "Could not submit review.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-16 border-t border-charcoal-border pt-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Customer Feedback
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-warm-white">
            Product Reviews ({reviews.length})
          </h2>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="luxury-surface p-8 text-center text-sm text-soft-gray">
              No approved reviews yet. Be the first customer to review this product.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="luxury-surface p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-gold">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${
                          i < rev.rating ? "fill-gold text-gold" : "text-charcoal-border"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-soft-gray">
                    {formatDate(rev.createdAt)}
                  </span>
                </div>
                {rev.title && (
                  <h4 className="font-medium text-warm-white">{rev.title}</h4>
                )}
                <p className="text-sm text-soft-gray leading-relaxed">
                  {rev.comment}
                </p>
                <div className="flex items-center gap-2 pt-1 text-xs text-soft-gray">
                  <span className="font-medium text-champagne">
                    {rev.userName}
                  </span>
                  {rev.isVerifiedPurchase && (
                    <Badge variant="success" className="text-[10px]">
                      Verified Purchase
                    </Badge>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="luxury-surface p-6 space-y-4">
            <h3 className="font-serif text-lg font-semibold text-gold">
              Write a Review
            </h3>
            {!isLoggedIn ? (
              <div className="space-y-3 text-sm text-soft-gray">
                <p>Please sign in to submit a customer review.</p>
                <Button asChild variant="goldOutline" size="sm">
                  <Link href="/login">Sign In</Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs text-soft-gray">
                    Rating
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="p-1"
                        aria-label={`Rate ${star} stars`}
                      >
                        <Star
                          className={`h-6 w-6 transition-colors ${
                            star <= rating
                              ? "fill-gold text-gold"
                              : "text-charcoal-border hover:text-gold/50"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-soft-gray">
                    Title (optional)
                  </label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Summary of your experience"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs text-soft-gray">
                    Review
                  </label>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your feedback about the quality and design..."
                    required
                  />
                </div>
                <Button type="submit" disabled={submitting} className="w-full">
                  {submitting ? "Submitting..." : "Submit Review"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
