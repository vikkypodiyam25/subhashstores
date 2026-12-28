"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveStoreSettingsAction } from "@/actions/admin";
import { ImageUploadButton } from "@/components/admin/ImageUploadButton";
import type { StoreSettingsDTO } from "@/lib/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function StoreSettingsForm({
  initial,
}: {
  initial: StoreSettingsDTO;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    ...initial,
    logoUrl: initial.logoUrl || "",
    addressLine2: initial.addressLine2 || "",
    facebookUrl: initial.facebookUrl || "",
    businessHours: initial.businessHours || "",
    upiId: initial.upiId || "",
    serviceAreas: initial.serviceAreas || "",
    announcementText: initial.announcementText || "",
    aboutContent: initial.aboutContent || "",
    privacyPolicy: initial.privacyPolicy || "",
    termsConditions: initial.termsConditions || "",
    shippingPolicy: initial.shippingPolicy || "",
    returnPolicy: initial.returnPolicy || "",
    ogImageUrl: initial.ogImageUrl || "",
    taxRate: String(initial.taxRate),
    deliveryCharge: String(initial.deliveryCharge),
    freeDeliveryThreshold:
      initial.freeDeliveryThreshold !== null
        ? String(initial.freeDeliveryThreshold)
        : "",
    minOrderValue: String(initial.minOrderValue),
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveStoreSettingsAction({
        ...form,
        taxRate: Number(form.taxRate || 0),
        deliveryCharge: Number(form.deliveryCharge || 0),
        freeDeliveryThreshold: form.freeDeliveryThreshold
          ? Number(form.freeDeliveryThreshold)
          : null,
        minOrderValue: Number(form.minOrderValue || 0),
      });
      if (res.success) {
        toast.success(res.message || "Settings saved.");
        router.refresh();
      } else {
        toast.error(res.error || "Could not save settings.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      {/* Brand Identity */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Business Branding &amp; Contact
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Website Display Name *</Label>
            <Input
              required
              value={form.displayName}
              onChange={(e) =>
                setForm({ ...form, displayName: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Legal / Business Name *</Label>
            <Input
              required
              value={form.businessName}
              onChange={(e) =>
                setForm({ ...form, businessName: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Proprietor / Owner Name *</Label>
            <Input
              required
              value={form.ownerName}
              onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tagline *</Label>
            <Input
              required
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <div className="flex items-center justify-between">
              <Label>Logo URL (optional)</Label>
              <ImageUploadButton
                folder="branding"
                label="Upload Logo"
                onUploaded={(url) => setForm({ ...form, logoUrl: url })}
              />
            </div>
            <Input
              value={form.logoUrl}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Phone Number *</Label>
            <Input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>WhatsApp Number (with 91 prefix) *</Label>
            <Input
              required
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm({ ...form, whatsappNumber: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Email *</Label>
            <Input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Instagram Handle</Label>
            <Input
              value={form.instagramHandle}
              onChange={(e) =>
                setForm({ ...form, instagramHandle: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Instagram URL</Label>
            <Input
              value={form.instagramUrl}
              onChange={(e) =>
                setForm({ ...form, instagramUrl: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Store Address
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address Line 1 *</Label>
            <Input
              required
              value={form.addressLine1}
              onChange={(e) =>
                setForm({ ...form, addressLine1: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Address Line 2</Label>
            <Input
              value={form.addressLine2}
              onChange={(e) =>
                setForm({ ...form, addressLine2: e.target.value })
              }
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
            <Label>District *</Label>
            <Input
              required
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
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
          <div className="space-y-1.5">
            <Label>PIN Code *</Label>
            <Input
              required
              maxLength={6}
              value={form.pincode}
              onChange={(e) => setForm({ ...form, pincode: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Business Hours (displayed on Contact page)</Label>
            <Input
              value={form.businessHours}
              onChange={(e) =>
                setForm({ ...form, businessHours: e.target.value })
              }
              placeholder="e.g. Mon–Sun, 10:00 AM – 8:30 PM"
            />
          </div>
        </div>
      </div>

      {/* Fulfillment, Payment & Tax */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Payments, Delivery &amp; Tax Configuration
        </h2>
        <div className="flex flex-wrap gap-5 text-sm">
          {[
            { key: "codEnabled", label: "Cash on Delivery (COD)" },
            { key: "payAtStoreEnabled", label: "Pay at Store" },
            { key: "upiManualEnabled", label: "Manual UPI Confirmation" },
            { key: "deliveryEnabled", label: "Home Delivery" },
            { key: "pickupEnabled", label: "Store Pickup" },
            { key: "taxEnabled", label: "Enable Tax Calculation" },
          ].map((flag) => (
            <label key={flag.key} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form[flag.key as keyof typeof form] as boolean}
                onChange={(e) =>
                  setForm({ ...form, [flag.key]: e.target.checked })
                }
                className="accent-[#C6A36A]"
              />
              {flag.label}
            </label>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3 pt-2">
          <div className="space-y-1.5">
            <Label>Delivery Charge (₹)</Label>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={form.deliveryCharge}
              onChange={(e) =>
                setForm({ ...form, deliveryCharge: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Free Delivery Threshold (₹)</Label>
            <Input
              type="number"
              min="0"
              value={form.freeDeliveryThreshold}
              onChange={(e) =>
                setForm({ ...form, freeDeliveryThreshold: e.target.value })
              }
              placeholder="Optional"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Minimum Order Value (₹)</Label>
            <Input
              type="number"
              min="0"
              value={form.minOrderValue}
              onChange={(e) =>
                setForm({ ...form, minOrderValue: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tax Rate (%)</Label>
            <Input
              type="number"
              min="0"
              max="50"
              step="0.01"
              value={form.taxRate}
              onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>UPI ID (only if Manual UPI is enabled)</Label>
            <Input
              value={form.upiId}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              placeholder="merchant@upi"
            />
          </div>
        </div>
      </div>

      {/* Announcement & Policies */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Announcement Bar, Policies &amp; SEO
        </h2>
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.announcementActive}
              onChange={(e) =>
                setForm({ ...form, announcementActive: e.target.checked })
              }
              className="accent-[#C6A36A]"
            />
            Show Announcement Bar
          </label>
          <Input
            value={form.announcementText}
            onChange={(e) =>
              setForm({ ...form, announcementText: e.target.value })
            }
          />
          <div className="space-y-1.5">
            <Label>About Page Content</Label>
            <Textarea
              rows={3}
              value={form.aboutContent}
              onChange={(e) =>
                setForm({ ...form, aboutContent: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Shipping Policy</Label>
            <Textarea
              rows={3}
              value={form.shippingPolicy}
              onChange={(e) =>
                setForm({ ...form, shippingPolicy: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Return &amp; Cancellation Policy</Label>
            <Textarea
              rows={3}
              value={form.returnPolicy}
              onChange={(e) =>
                setForm({ ...form, returnPolicy: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Privacy Policy</Label>
            <Textarea
              rows={3}
              value={form.privacyPolicy}
              onChange={(e) =>
                setForm({ ...form, privacyPolicy: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Terms &amp; Conditions</Label>
            <Textarea
              rows={3}
              value={form.termsConditions}
              onChange={(e) =>
                setForm({ ...form, termsConditions: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Default SEO Title *</Label>
            <Input
              required
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Default SEO Description *</Label>
            <Textarea
              required
              rows={2}
              value={form.seoDescription}
              onChange={(e) =>
                setForm({ ...form, seoDescription: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? "Saving Settings..." : "Save Store Settings"}
      </Button>
    </form>
  );
}
