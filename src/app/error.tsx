"use client";

import { Button } from "@/components/ui/button";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="luxury-surface max-w-md w-full p-10 text-center space-y-5 border-gold/30">
        <h1 className="font-serif text-2xl font-semibold text-warm-white">
          Something Went Wrong
        </h1>
        <p className="text-sm text-soft-gray">
          We encountered an unexpected issue loading this page. Please try again.
        </p>
        <Button onClick={reset}>Try Again</Button>
      </div>
    </div>
  );
}
