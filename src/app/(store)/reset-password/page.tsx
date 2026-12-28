"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { resetPasswordAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await resetPasswordAction({
        token,
        password,
        confirmPassword,
      });
      if (res.success) {
        toast.success(res.message || "Password updated!");
        router.push("/login");
      } else {
        toast.error(res.error || "Invalid or expired token.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-16 flex items-center justify-center">
      <div className="luxury-surface w-full max-w-md p-8 space-y-6 border-gold/30">
        <div className="space-y-2 text-center">
          <h1 className="font-serif text-2xl font-semibold">Set New Password</h1>
          <p className="text-sm text-soft-gray">
            Choose a strong password for your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="password">New Password</Label>
            <Input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 8 chars, upper, lower & number"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading || !token}>
            {loading ? "Updating..." : "Update Password"}
          </Button>
        </form>

        <p className="text-center text-sm text-soft-gray">
          <Link href="/login" className="text-gold hover:underline">
            ← Back to Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
