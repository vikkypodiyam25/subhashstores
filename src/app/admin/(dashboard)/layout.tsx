import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-guards";
import { isAdminRole } from "@/lib/rbac";
import { getStoreSettings } from "@/lib/settings";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) {
    redirect("/admin/login");
  }

  const settings = await getStoreSettings();

  return (
    <div className="min-h-screen bg-luxury-black text-warm-white lg:flex">
      <AdminSidebar
        userName={user.name}
        userRole={user.role}
        storeName={settings.displayName}
      />
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
