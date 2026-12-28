import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-guards";
import { getStoreSettings } from "@/lib/settings";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const [settings, user] = await Promise.all([
    getStoreSettings(),
    getCurrentUser(),
  ]);

  const addresses = user
    ? await prisma.address.findMany({
        where: { userId: user.id },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      })
    : [];

  return (
    <CheckoutClient
      settings={settings}
      user={
        user
          ? { name: user.name, email: user.email, phone: user.phone }
          : null
      }
      addresses={addresses}
    />
  );
}
