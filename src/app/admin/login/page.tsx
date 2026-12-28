"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { loginAction } from "@/actions/auth";
import { BrandLogo } from "@/components/common/BrandLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginAction({
        email,
        password,
        requireAdminRole: true,
      });
      if (res.success) {
        toast.success("Signed in to Admin Dashboard");
        router.push("/admin");
        router.refresh();
      } else {
        toast.error(res.error || "Invalid administrator credentials.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-obsidian px-4 py-12">
      <div className="luxury-surface w-full max-w-md p-8 space-y-6 border-gold/40 shadow-luxury-card">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo compact href="" />
          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-gold">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Portal
          </div>
          <h1 className="font-serif text-2xl font-semibold text-warm-white">
            Store Management Login
          </h1>
          <p className="text-xs text-soft-gray">
            Authorized personnel only. Protected by role-based access control.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-email">Admin Email</Label>
            <Input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@yourdomain.com"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="admin-password">Password</Label>
            <Input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
            />
          </div>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? "Verifying..." : "Sign In to Dashboard"}
          </Button>
        </form>

        <div className="border-t border-charcoal-border pt-4 text-center">
          <Link href="/" className="text-xs text-soft-gray hover:text-gold">
            ← Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
