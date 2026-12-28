"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteAddressAction,
  saveAddressAction,
  setDefaultAddressAction,
} from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface AddressDTO {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export function AddressBookClient({
  addresses,
}: {
  addresses: AddressDTO[];
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "Jagdalpur",
    state: "Chhattisgarh",
    pincode: "494001",
    isDefault: false,
  });
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveAddressAction(form);
      if (res.success) {
        toast.success("Address saved.");
        setForm({
          label: "Home",
          fullName: "",
          phone: "",
          line1: "",
          line2: "",
          landmark: "",
          city: "Jagdalpur",
          state: "Chhattisgarh",
          pincode: "494001",
          isDefault: false,
        });
        router.refresh();
      } else {
        toast.error(res.error || "Failed to save address.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {addresses.map((addr) => (
          <div
            key={addr.id}
            className="luxury-surface p-5 space-y-2.5 flex flex-col justify-between"
          >
            <div className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
                  <MapPin className="h-4 w-4" />
                  {addr.label}
                </span>
                {addr.isDefault && <Badge variant="solid">Default</Badge>}
              </div>
              <p className="text-sm font-medium text-warm-white">
                {addr.fullName}
              </p>
              <p className="text-xs text-soft-gray leading-relaxed">
                {addr.line1}
                {addr.line2 ? `, ${addr.line2}` : ""}
                {addr.landmark ? ` (Near ${addr.landmark})` : ""}
                <br />
                {addr.city}, {addr.state} - {addr.pincode}
                <br />
                Phone: {addr.phone}
              </p>
            </div>
            <div className="flex gap-2 pt-2 border-t border-charcoal-border/60">
              {!addr.isDefault && (
                <Button
                  size="sm"
                  variant="goldOutline"
                  onClick={async () => {
                    await setDefaultAddressAction(addr.id);
                    router.refresh();
                  }}
                >
                  Set Default
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                className="text-rose-400 hover:text-rose-300"
                onClick={async () => {
                  await deleteAddressAction(addr.id);
                  router.refresh();
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </Button>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Add New Address
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Label</Label>
            <Input
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="Home / Work"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Full Name *</Label>
            <Input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Mobile Number *</Label>
            <Input
              required
              maxLength={10}
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>PIN Code *</Label>
            <Input
              required
              maxLength={6}
              value={form.pincode}
              onChange={(e) =>
                setForm({ ...form, pincode: e.target.value.replace(/\D/g, "") })
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address Line 1 *</Label>
            <Input
              required
              value={form.line1}
              onChange={(e) => setForm({ ...form, line1: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>City *</Label>
            <Input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>State *</Label>
            <Input
              required
              value={form.state}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
            />
          </div>
        </div>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Address"}
        </Button>
      </form>
    </div>
  );
}
