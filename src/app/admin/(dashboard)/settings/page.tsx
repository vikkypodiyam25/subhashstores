import { getStoreSettings } from "@/lib/settings";
import { StoreSettingsForm } from "@/components/admin/StoreSettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Configuration
        </p>
        <h1 className="font-serif text-3xl font-semibold">Store Settings</h1>
        <p className="text-xs text-soft-gray mt-1">
          Edit business name, contact info, WhatsApp, payment options, delivery rules, policies, and SEO defaults.
        </p>
      </div>
      <StoreSettingsForm initial={settings} />
    </div>
  );
}
