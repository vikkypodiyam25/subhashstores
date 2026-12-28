import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-guards";
import { ProfileForms } from "@/components/account/ProfileForms";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">Profile &amp; Security</h1>
        <p className="text-sm text-soft-gray mt-1">
          Keep your personal details and password up to date.
        </p>
      </div>
      <ProfileForms
        initialName={user.name}
        email={user.email}
        initialPhone={user.phone || ""}
      />
    </div>
  );
}
