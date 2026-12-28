"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  UserCircle,
  Users,
  Warehouse,
  X,
  ExternalLink,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { BrandLogo } from "@/components/common/BrandLogo";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/inventory", label: "Inventory", icon: Warehouse },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Store Settings", icon: Settings },
  { href: "/admin/profile", label: "Admin Profile", icon: UserCircle },
];

export function AdminSidebar({
  userName,
  userRole,
  storeName,
}: {
  userName: string;
  userRole: string;
  storeName: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await logoutAction();
    router.push("/admin/login");
    router.refresh();
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-1">
          <BrandLogo displayName={storeName} compact href="/admin" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden text-soft-gray hover:text-gold"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-gold/15 text-gold border border-gold/30"
                    : "text-soft-gray hover:bg-charcoal-light hover:text-warm-white border border-transparent"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-charcoal-border pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-md border border-charcoal-border bg-obsidian px-3 py-2 text-xs text-champagne hover:border-gold/50"
        >
          View Storefront
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="px-2">
          <p className="truncate text-sm font-medium text-warm-white">
            {userName}
          </p>
          <p className="text-[11px] uppercase tracking-wider text-gold">
            {userRole.replace("_", " ")}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-charcoal-border bg-obsidian px-4 py-3">
        <BrandLogo displayName={storeName} compact href="/admin" />
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="rounded-md border border-charcoal-border p-2 text-warm-white hover:text-gold"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-charcoal-border bg-obsidian min-h-screen sticky top-0 h-screen overflow-y-auto">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/75"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[85vw] border-r border-charcoal-border bg-obsidian h-full overflow-y-auto">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
