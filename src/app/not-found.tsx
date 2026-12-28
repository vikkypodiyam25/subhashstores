import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="luxury-surface max-w-md w-full p-10 text-center space-y-5 border-gold/30">
        <p className="font-serif text-6xl font-bold text-gold">404</p>
        <h1 className="font-serif text-2xl font-semibold text-warm-white">
          Page Not Found
        </h1>
        <p className="text-sm text-soft-gray">
          The page or product you are looking for could not be found.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/">Go Home</Link>
          </Button>
          <Button asChild variant="goldOutline">
            <Link href="/products">Shop Products</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
