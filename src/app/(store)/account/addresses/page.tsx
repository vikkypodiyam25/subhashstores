import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-guards";
import { prisma } from "@/lib/prisma";
import { AddressBookClient } from "@/components/account/AddressBookClient";

export const dynamic = "force-dynamic";

export default async function AddressesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold">My Addresses</h1>
        <p className="text-sm text-soft-gray mt-1">
          Save delivery addresses for faster checkout.
        </p>
      </div>
      <AddressBookClient addresses={addresses} />
    </div>
  );
}
