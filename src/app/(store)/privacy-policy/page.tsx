import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

function PolicyLayout({
  title,
  content,
  fallback,
}: {
  title: string;
  content?: string | null;
  fallback: string;
}) {
  return (
    <div className="container max-w-3xl py-12 sm:py-16 space-y-6">
      <div className="space-y-2 border-b border-charcoal-border pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold">
          Store Policy
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-warm-white">
          {title}
        </h1>
      </div>
      <div className="luxury-surface p-8 text-sm sm:text-base leading-relaxed text-soft-gray whitespace-pre-line">
        {content && content.trim() ? content : fallback}
      </div>
    </div>
  );
}

export default async function PrivacyPolicyPage() {
  const settings = await getStoreSettings();
  return (
    <PolicyLayout
      title="Privacy Policy"
      content={settings.privacyPolicy}
      fallback={`${settings.displayName} collects only the information needed to process your account, orders, and store enquiries (such as your name, email address, mobile number, and delivery address).\n\nPasswords are stored strictly as secure cryptographic hashes. We never sell customer personal information.\n\nThis policy text can be customized anytime from Admin → Store Settings. For privacy questions, contact ${settings.email}.`}
    />
  );
}
