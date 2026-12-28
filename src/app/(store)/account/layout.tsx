import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  MapPin,
  Package,
  User,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth-guards";
import { AccountLogoutButton } from "@/components/account/AccountLogoutButton";

export const dynamic = "force-dynamic";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?callbackUrl=/account");

  const links = [
    { href: "/account", label: "Overview", icon: LayoutDashboard },
    { href: "/account/orders", label: "My Orders", icon: Package },
    { href: "/account/addresses", label: "Addresses", icon: MapPin },
    { href: "/wishlist", label: "Wishlist", icon: Heart },
    { href: "/account/profile", label: "Profile & Security", icon: User },
  ];

  return (
    <div className="container py-10 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <div className="luxury-surface p-5 space-y-5 lg:sticky lg:top-28 border-gold/25">
            <div className="border-b border-charcoal-border pb-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-gold">
                Customer Account
              </p>
              <p className="mt-1 font-serif text-lg font-semibold truncate">
                {user.name}
              </p>
              <p className="text-xs text-soft-gray truncate">{user.email}</p>
            </div>
            <nav className="space-y-1">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-soft-gray hover:bg-charcoal-light hover:text-gold transition-colors"
                >
                  <link.icon className="h-4 w-4 text-gold/80" />
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="border-t border-charcoal-border pt-4">
              <AccountLogoutButton />
            </div>
          </div>
        </aside>
        <div className="lg:col-span-9 min-w-0">{children}</div>
      </div>
    </div>
  );
}
