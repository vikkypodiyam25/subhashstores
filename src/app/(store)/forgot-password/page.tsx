"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { requestPasswordResetAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await requestPasswordResetAction({ email });
      if (res.success) {
        setSubmittedMessage(res.message || "Request processed.");
        toast.success("Password reset request processed.");
      } else {
        toast.error(res.error || "Unable to process request.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-16 flex items-center justify-center">
      <div className="luxury-surface w-full max-w-md p-8 space-y-6 border-gold/30">
        <div className="space-y-2 text-center">
          <h1 className="font-serif text-2xl font-semibold">Reset Password</h1>
          <p className="text-sm text-soft-gray">
            Enter your registered email address to request a reset link.
          </p>
        </div>

        {submittedMessage ? (
          <div className="rounded-lg border border-gold/40 bg-gold/10 p-4 text-sm text-champagne leading-relaxed">
            {submittedMessage}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Processing..." : "Request Reset Link"}
            </Button>
          </form>
        )}

        <p className="text-center text-sm text-soft-gray">
          <Link href="/login" className="text-gold hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
