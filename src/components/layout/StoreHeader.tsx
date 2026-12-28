"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
  ArrowRight,
} from "lucide-react";
import { BrandLogo } from "@/components/common/BrandLogo";
import { useCart } from "@/components/cart/CartProvider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/money";
import { buildGeneralEnquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { StoreSettingsDTO } from "@/lib/settings";
import { cn } from "@/lib/utils";

interface HeaderCategory {
  id: string;
  name: string;
  slug: string;
}

interface SearchProductHit {
  id: string;
  name: string;
  slug: string;
  sku: string;
  regularPrice: number;
  salePrice: number | null;
  stock: number;
  categoryName: string;
  imageUrl: string;
}

interface StoreHeaderProps {
  settings: StoreSettingsDTO;
  categories: HeaderCategory[];
  userName?: string | null;
}

export function StoreHeader({
  settings,
  categories,
  userName,
}: StoreHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount, wishlistIds } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{
    products: SearchProductHit[];
    categories: HeaderCategory[];
  }>({ products: [], categories: [] });
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setShowDropdown(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setSuggestions({ products: [], categories: [] });
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          const data = await res.json();
          setSuggestions({
            products: data.products || [],
            categories: data.categories || [],
          });
          setShowDropdown(true);
        }
      } catch {
        // ignore transient search error
      } finally {
        setSearching(false);
      }
    }, 260);

    return () => clearTimeout(timer);
  }, [query]);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setShowDropdown(false);
    setSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(trimmed)}`);
  }

  const whatsappUrl = buildWhatsAppUrl(
    buildGeneralEnquiryMessage(settings.displayName),
    settings.whatsappNumber
  );

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/products", label: "Shop All" },
    { href: "/categories", label: "Categories" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-gold/15 bg-obsidian/90 shadow-[0_12px_32px_rgba(2,9,6,0.28)] backdrop-blur-xl">
      {/* Announcement Bar */}
      {settings.announcementActive && settings.announcementText && (
        <div className="border-b border-gold/20 bg-gradient-to-r from-obsidian via-gold-900/40 to-obsidian px-4 py-2 text-center text-xs tracking-wide text-champagne">
          <p className="container truncate">{settings.announcementText}</p>
        </div>
      )}

      {/* Main Header Row */}
      <div className="container flex h-16 sm:h-20 items-center justify-between gap-3">
        {/* Left: Mobile Menu + Brand Logo */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden rounded-md p-2 text-warm-white hover:bg-charcoal hover:text-gold"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>

          <BrandLogo
            displayName={settings.displayName}
            tagline={settings.tagline}
            logoUrl={settings.logoUrl}
            showTagline
          />
        </div>

        {/* Center: Desktop Search Bar */}
        <div ref={searchRef} className="hidden lg:block relative flex-1 max-w-md mx-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-soft-gray" />
            <Input
              type="search"
              value={query}
              onFocus={() => {
                if (query.trim().length >= 2) setShowDropdown(true);
              }}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search jewellery, bangles, SKU, cosmetics..."
              className="pl-10 pr-4 bg-charcoal/90 border-charcoal-border focus-visible:border-gold rounded-full h-10"
            />
          </form>

          {/* Search Suggestions Dropdown */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-12 z-50 rounded-lg border border-charcoal-border bg-charcoal p-3 shadow-2xl">
              {searching ? (
                <p className="py-4 text-center text-xs text-soft-gray">
                  Searching catalog...
                </p>
              ) : suggestions.products.length === 0 &&
                suggestions.categories.length === 0 ? (
                <p className="py-4 text-center text-xs text-soft-gray">
                  No matches found for &ldquo;{query}&rdquo;
                </p>
              ) : (
                <div className="space-y-3">
                  {suggestions.categories.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gold">
                        Categories
                      </p>
                      <div className="flex flex-wrap gap-1.5 px-1">
                        {suggestions.categories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/categories/${cat.slug}`}
                            onClick={() => setShowDropdown(false)}
                            className="rounded-full border border-charcoal-border bg-obsidian px-2.5 py-1 text-xs text-warm-white hover:border-gold hover:text-gold"
                          >
                            {cat.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {suggestions.products.length > 0 && (
                    <div>
                      <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-gold">
                        Products
                      </p>
                      <div className="space-y-1">
                        {suggestions.products.map((prod) => (
                          <Link
                            key={prod.id}
                            href={`/products/${prod.slug}`}
                            onClick={() => setShowDropdown(false)}
                            className="flex items-center gap-3 rounded-md p-2 hover:bg-charcoal-light transition-colors"
                          >
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="h-10 w-10 rounded object-cover border border-charcoal-border"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-warm-white">
                                {prod.name}
                              </p>
                              <p className="text-xs text-soft-gray">
                                {prod.categoryName} • SKU: {prod.sku}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-gold shrink-0">
                              {formatCurrency(
                                prod.salePrice ?? prod.regularPrice,
                                settings.currencySymbol
                              )}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md border border-gold/30 py-2 text-xs font-medium text-gold hover:bg-gold/10"
                  >
                    View all results for &ldquo;{query}&rdquo;
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            className="lg:hidden rounded-md p-2 text-warm-white hover:bg-charcoal hover:text-gold"
            aria-label="Search products"
          >
            <Search className="h-5 w-5" />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[#2AA45F]/40 bg-[#1F8A4D]/15 px-3 py-1.5 text-xs font-medium text-[#52D187] hover:bg-[#1F8A4D]/25 transition-colors"
            title="Chat on WhatsApp"
          >
            <MessageCircle className="h-4 w-4" />
            <span className="hidden xl:inline">WhatsApp</span>
          </a>

          <Link
            href="/wishlist"
            aria-label="Wishlist"
            className="relative rounded-md p-2 text-warm-white hover:bg-charcoal hover:text-gold transition-colors"
          >
            <Heart className="h-5 w-5" />
            {wishlistIds.size > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-obsidian">
                {wishlistIds.size}
              </span>
            )}
          </Link>

          <Link
            href={userName ? "/account" : "/login"}
            aria-label={userName ? "My Account" : "Sign In"}
            className="flex items-center gap-1.5 rounded-md p-2 text-warm-white hover:bg-charcoal hover:text-gold transition-colors"
          >
            <User className="h-5 w-5" />
            <span className="hidden xl:inline text-xs font-medium max-w-[90px] truncate">
              {userName ? userName.split(" ")[0] : "Account"}
            </span>
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping Cart"
            className="relative flex items-center gap-1.5 rounded-md border border-gold/40 bg-charcoal px-2.5 sm:px-3 py-2 text-warm-white hover:border-gold hover:text-gold transition-colors"
          >
            <ShoppingBag className="h-4 w-4 text-gold" />
            <span className="hidden sm:inline text-xs font-semibold">Cart</span>
            <span
              data-testid="cart-counter"
              className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-obsidian"
            >
              {itemCount}
            </span>
          </Link>
        </div>
      </div>

      {/* Desktop Secondary Navigation */}
      <nav
        aria-label="Primary navigation"
        className="hidden border-t border-charcoal-border/80 bg-luxury-black/75 backdrop-blur-lg lg:block"
      >
        <div className="container flex h-11 items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                  pathname === link.href
                    ? "text-gold"
                    : "text-soft-gray hover:text-warm-white"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className={cn(
                  "whitespace-nowrap text-xs transition-colors",
                  pathname === `/categories/${cat.slug}`
                    ? "text-gold font-medium"
                    : "text-soft-gray/90 hover:text-champagne"
                )}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      {/* Mobile Search Bar */}
      {searchOpen && (
        <div className="lg:hidden border-t border-charcoal-border bg-charcoal p-3">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, categories, SKU..."
              autoFocus
            />
            <Button type="submit" size="sm">
              Search
            </Button>
          </form>
        </div>
      )}

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-charcoal-border bg-obsidian px-4 py-5 space-y-5 animate-fade-in">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "block rounded-md px-3 py-2.5 text-sm font-medium",
                  pathname === link.href
                    ? "bg-gold/10 text-gold"
                    : "text-warm-white hover:bg-charcoal"
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="gold-divider" />

          <div>
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold">
              Collections
            </p>
            <div className="space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="block rounded-md px-3 py-2 text-sm text-soft-gray hover:bg-charcoal hover:text-champagne"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="gold-divider" />

          <div className="flex flex-col gap-2">
            <Button asChild variant="goldOutline" className="w-full justify-center">
              <Link href={userName ? "/account" : "/login"}>
                {userName ? "My Account" : "Sign In / Register"}
              </Link>
            </Button>
            <Button asChild variant="whatsapp" className="w-full justify-center">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                Enquire on WhatsApp
              </a>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
