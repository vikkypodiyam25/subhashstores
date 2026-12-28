import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  displayName?: string;
  tagline?: string;
  logoUrl?: string | null;
  href?: string;
  showTagline?: boolean;
  compact?: boolean;
  className?: string;
}

export function BrandLogo({
  displayName = "New Subhash General Stores",
  tagline = "Best Quality with Reasonable Rate",
  logoUrl,
  href = "/",
  showTagline = false,
  compact = false,
  className,
}: BrandLogoProps) {
  const content = (
    <div className={cn("flex items-center gap-3 group", className)}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={displayName}
          className={cn(
            "object-contain rounded border border-gold/40 bg-obsidian",
            compact ? "h-9 w-9" : "h-11 w-11"
          )}
        />
      ) : (
        <div
          className={cn(
            "relative flex items-center justify-center rounded-md border border-gold/60 bg-gradient-to-br from-charcoal via-obsidian to-charcoal transition-colors group-hover:border-gold shrink-0",
            compact ? "h-9 w-9" : "h-11 w-11"
          )}
        >
          <span
            className={cn(
              "font-serif font-bold text-gold tracking-wider",
              compact ? "text-sm" : "text-base"
            )}
          >
            NS
          </span>
          <span className="absolute inset-0.5 rounded-[3px] border border-gold/20 pointer-events-none" />
        </div>
      )}
      <div className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-serif font-semibold tracking-wide text-gold-gradient truncate",
            compact ? "text-base" : "text-base sm:text-lg"
          )}
        >
          {displayName}
        </span>
        {showTagline && (
          <span className="block text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-soft-gray truncate">
            {tagline}
          </span>
        )}
      </div>
    </div>
  );

  if (!href) return content;
  return <Link href={href}>{content}</Link>;
}
