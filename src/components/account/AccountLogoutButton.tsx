"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";

export function AccountLogoutButton() {
  const router = useRouter();
  async function handleLogout() {
    await logoutAction();
    router.push("/");
    router.refresh();
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleLogout}
      className="w-full justify-start text-rose-400 hover:bg-rose-500/10 hover:text-rose-300"
    >
      <LogOut className="h-4 w-4" />
      Sign Out
    </Button>
  );
}
