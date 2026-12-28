"use client";

import { useState } from "react";
import { toast } from "sonner";
import { changePasswordAction, updateProfileAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForms({
  initialName,
  email,
  initialPhone,
}: {
  initialName: string;
  email: string;
  initialPhone: string;
}) {
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPwd, setSavingPwd] = useState(false);

  async function handleProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await updateProfileAction({ name, phone });
      if (res.success) toast.success(res.message || "Profile updated.");
      else toast.error(res.error || "Failed to update profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    setSavingPwd(true);
    try {
      const res = await changePasswordAction(passwords);
      if (res.success) {
        toast.success(res.message || "Password updated.");
        setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        toast.error(res.error || "Failed to change password.");
      }
    } finally {
      setSavingPwd(false);
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleProfile} className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Profile Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Full Name</Label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mobile Number</Label>
            <Input
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Email Address</Label>
            <Input value={email} disabled />
          </div>
        </div>
        <Button type="submit" disabled={savingProfile}>
          {savingProfile ? "Saving..." : "Save Profile"}
        </Button>
      </form>

      <form onSubmit={handlePassword} className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Change Password
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Current Password</Label>
            <Input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, currentPassword: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>New Password</Label>
            <Input
              type="password"
              required
              value={passwords.newPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, newPassword: e.target.value })
              }
              placeholder="Min 8 chars, upper+lower+number"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Confirm New Password</Label>
            <Input
              type="password"
              required
              value={passwords.confirmPassword}
              onChange={(e) =>
                setPasswords({ ...passwords, confirmPassword: e.target.value })
              }
            />
          </div>
        </div>
        <Button type="submit" variant="goldOutline" disabled={savingPwd}>
          {savingPwd ? "Updating..." : "Update Password"}
        </Button>
      </form>
    </div>
  );
}
