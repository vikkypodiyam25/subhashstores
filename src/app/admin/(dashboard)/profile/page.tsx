import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { formatDate } from "@/lib/utils";
import { ProfileForms } from "@/components/account/ProfileForms";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");

  const logs = await prisma.adminActivityLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Administrator
        </p>
        <h1 className="font-serif text-3xl font-semibold">Admin Profile</h1>
      </div>

      <ProfileForms
        initialName={user.name}
        email={user.email}
        initialPhone={user.phone || ""}
      />

      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Recent Activity Log
        </h2>
        {logs.length === 0 ? (
          <p className="text-sm text-soft-gray">No recorded actions yet.</p>
        ) : (
          <div className="space-y-2 text-sm">
            {logs.map((l) => (
              <div
                key={l.id}
                className="flex items-center justify-between border-b border-charcoal-border/60 pb-2"
              >
                <div>
                  <span className="font-mono text-xs text-gold">
                    {l.action}
                  </span>
                  <span className="text-soft-gray text-xs ml-2">
                    ({l.entityType})
                  </span>
                </div>
                <span className="text-xs text-soft-gray">
                  {formatDate(l.createdAt, true)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
