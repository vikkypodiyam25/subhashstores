import { prisma } from "@/lib/prisma";
import { BannersManagerClient } from "@/components/admin/BannersManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const banners = await prisma.banner.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Storefront Content
        </p>
        <h1 className="font-serif text-3xl font-semibold">Homepage Banners</h1>
      </div>
      <BannersManagerClient banners={banners} />
    </div>
  );
}
