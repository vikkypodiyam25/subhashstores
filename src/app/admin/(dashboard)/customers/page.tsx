import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CustomerStatusToggle } from "@/components/admin/CustomerStatusToggle";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";

  // Strictly select safe fields — NEVER expose passwordHash!
  const customers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { email: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
      _count: { select: { orders: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Accounts
        </p>
        <h1 className="font-serif text-3xl font-semibold">
          Customers ({customers.length})
        </h1>
      </div>

      <form className="flex max-w-md gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search name, email, or phone..."
          className="h-10 flex-1 rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white focus:border-gold focus:outline-none"
        />
        <Button type="submit" variant="goldOutline" size="sm">
          Search
        </Button>
      </form>

      <div className="luxury-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Phone</th>
              <th className="p-4 text-right">Orders</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-soft-gray">
                  No customers found.
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id}>
                  <td className="p-4 font-medium text-warm-white">{c.name}</td>
                  <td className="p-4 text-soft-gray">{c.email}</td>
                  <td className="p-4 text-soft-gray">{c.phone || "—"}</td>
                  <td className="p-4 text-right">{c._count.orders}</td>
                  <td className="p-4 text-xs text-soft-gray">
                    {formatDate(c.createdAt)}
                  </td>
                  <td className="p-4">
                    <Badge variant={c.isActive ? "success" : "danger"}>
                      {c.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                  <td className="p-4 text-right">
                    <CustomerStatusToggle
                      customerId={c.id}
                      isActive={c.isActive}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
