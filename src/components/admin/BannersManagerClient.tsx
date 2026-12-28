"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBannerAction, saveBannerAction } from "@/actions/admin";
import { ImageUploadButton } from "@/components/admin/ImageUploadButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface BannerRow {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  imageUrl: string;
  ctaText: string | null;
  ctaUrl: string | null;
  secondaryCtaText: string | null;
  secondaryCtaUrl: string | null;
  placement: string;
  displayOrder: number;
  isActive: boolean;
}

export function BannersManagerClient({ banners }: { banners: BannerRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const empty = {
    title: "",
    subtitle: "",
    description: "",
    imageUrl: "",
    ctaText: "Explore Collection",
    ctaUrl: "/products",
    secondaryCtaText: "Shop Now",
    secondaryCtaUrl: "/categories",
    placement: "HERO" as "HERO" | "COLLECTION" | "PROMO",
    displayOrder: "1",
    isActive: true,
  };
  const [form, setForm] = useState(empty);

  function startEdit(b: BannerRow) {
    setEditingId(b.id);
    setForm({
      title: b.title,
      subtitle: b.subtitle || "",
      description: b.description || "",
      imageUrl: b.imageUrl,
      ctaText: b.ctaText || "",
      ctaUrl: b.ctaUrl || "",
      secondaryCtaText: b.secondaryCtaText || "",
      secondaryCtaUrl: b.secondaryCtaUrl || "",
      placement: (b.placement as "HERO" | "COLLECTION" | "PROMO") || "HERO",
      displayOrder: String(b.displayOrder),
      isActive: b.isActive,
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveBannerAction(
        { ...form, displayOrder: Number(form.displayOrder || 0) },
        editingId || undefined
      );
      if (res.success) {
        toast.success("Banner saved.");
        setEditingId(null);
        setForm(empty);
        router.refresh();
      } else {
        toast.error(res.error || "Could not save banner.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this banner?")) return;
    const res = await deleteBannerAction(id);
    if (res.success) {
      toast.success("Banner deleted.");
      router.refresh();
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-12">
      <form
        onSubmit={handleSave}
        className="xl:col-span-5 luxury-surface p-6 space-y-4 h-fit"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-gold">
            {editingId ? "Edit Banner" : "Add Homepage Banner"}
          </h2>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(null);
                setForm(empty);
              }}
            >
              Cancel
            </Button>
          )}
        </div>
        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Heading *</Label>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Subtitle</Label>
            <Input
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label>Image URL *</Label>
              <ImageUploadButton
                folder="banners"
                label="Upload"
                onUploaded={(url) => setForm({ ...form, imageUrl: url })}
              />
            </div>
            <Input
              required
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Primary CTA Text</Label>
              <Input
                value={form.ctaText}
                onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Primary CTA URL</Label>
              <Input
                value={form.ctaUrl}
                onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Placement</Label>
              <select
                value={form.placement}
                onChange={(e) =>
                  setForm({
                    ...form,
                    placement: e.target.value as "HERO" | "COLLECTION" | "PROMO",
                  })
                }
                className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
              >
                <option value="HERO">Hero</option>
                <option value="COLLECTION">Collection</option>
                <option value="PROMO">Promo</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Display Order</Label>
              <Input
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({ ...form, displayOrder: e.target.value })
                }
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="accent-[#C6A36A]"
            />
            Active
          </label>
        </div>
        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : editingId ? "Update Banner" : "Create Banner"}
        </Button>
      </form>

      <div className="xl:col-span-7 space-y-4">
        {banners.length === 0 ? (
          <div className="luxury-surface p-10 text-center text-soft-gray">
            No banners added yet.
          </div>
        ) : (
          banners.map((b) => (
            <div
              key={b.id}
              className="luxury-surface p-4 flex flex-col sm:flex-row gap-4"
            >
              <img
                src={b.imageUrl}
                alt={b.title}
                className="h-28 w-full sm:w-44 rounded object-cover border border-charcoal-border shrink-0"
              />
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge>{b.placement}</Badge>
                  <Badge variant={b.isActive ? "success" : "secondary"}>
                    {b.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <h3 className="font-serif text-lg font-semibold">{b.title}</h3>
                <p className="text-xs text-soft-gray line-clamp-2">
                  {b.description}
                </p>
                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="goldOutline"
                    onClick={() => startEdit(b)}
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-rose-400"
                    onClick={() => handleDelete(b.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
