"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { saveProductAction } from "@/actions/admin";
import { ImageUploadButton } from "@/components/admin/ImageUploadButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CategoryOpt {
  id: string;
  name: string;
  parentId: string | null;
}

interface ImageRow {
  url: string;
  altText: string;
  isPrimary: boolean;
}

interface VariantRow {
  id?: string;
  sku: string;
  type: "COLOR" | "SIZE" | "DESIGN" | "PACK_SIZE" | "OTHER";
  name: string;
  value: string;
  regularPrice: string;
  salePrice: string;
  stock: string;
  imageUrl: string;
  isActive: boolean;
}

interface InitialProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  shortDescription: string;
  description: string;
  brand: string;
  regularPrice: string;
  salePrice: string;
  stock: string;
  lowStockThreshold: string;
  categoryId: string;
  subcategoryId: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isTrending: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  tags: string;
  seoTitle: string;
  seoDescription: string;
  images: ImageRow[];
  variants: VariantRow[];
}

export function ProductFormClient({
  categories,
  initial,
}: {
  categories: CategoryOpt[];
  initial?: InitialProduct;
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  const mainCategories = categories.filter((c) => !c.parentId);

  const [form, setForm] = useState({
    name: initial?.name || "",
    slug: initial?.slug || "",
    sku: initial?.sku || "",
    shortDescription: initial?.shortDescription || "",
    description: initial?.description || "",
    brand: initial?.brand || "",
    regularPrice: initial?.regularPrice || "",
    salePrice: initial?.salePrice || "",
    stock: initial?.stock || "0",
    lowStockThreshold: initial?.lowStockThreshold || "5",
    categoryId: initial?.categoryId || mainCategories[0]?.id || "",
    subcategoryId: initial?.subcategoryId || "",
    isFeatured: initial?.isFeatured ?? false,
    isNewArrival: initial?.isNewArrival ?? false,
    isTrending: initial?.isTrending ?? false,
    isBestSeller: initial?.isBestSeller ?? false,
    isActive: initial?.isActive ?? true,
    tags: initial?.tags || "",
    seoTitle: initial?.seoTitle || "",
    seoDescription: initial?.seoDescription || "",
  });

  const [images, setImages] = useState<ImageRow[]>(initial?.images || []);
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [variants, setVariants] = useState<VariantRow[]>(initial?.variants || []);

  const subcategories = categories.filter(
    (c) => c.parentId === form.categoryId
  );

  function addImage(url: string) {
    if (!url.trim()) return;
    setImages((prev) => [
      ...prev,
      { url: url.trim(), altText: form.name || "Product image", isPrimary: prev.length === 0 },
    ]);
    setManualImageUrl("");
  }

  function setPrimaryImage(idx: number) {
    setImages((prev) => prev.map((img, i) => ({ ...img, isPrimary: i === idx })));
  }

  function removeImage(idx: number) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (next.length && !next.some((i) => i.isPrimary)) {
        next[0].isPrimary = true;
      }
      return next;
    });
  }

  function addVariant() {
    setVariants((prev) => [
      ...prev,
      {
        sku: `${form.sku || "SKU"}-V${prev.length + 1}`,
        type: "COLOR",
        name: "Color",
        value: "",
        regularPrice: "",
        salePrice: "",
        stock: "0",
        imageUrl: "",
        isActive: true,
      },
    ]);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        regularPrice: Number(form.regularPrice),
        salePrice: form.salePrice ? Number(form.salePrice) : null,
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        subcategoryId: form.subcategoryId || null,
        tags: form.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        images: images.map((img, idx) => ({
          url: img.url,
          altText: img.altText,
          displayOrder: idx,
          isPrimary: img.isPrimary,
        })),
        variants: variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          type: v.type,
          name: v.name,
          value: v.value,
          regularPrice: v.regularPrice ? Number(v.regularPrice) : null,
          salePrice: v.salePrice ? Number(v.salePrice) : null,
          stock: Number(v.stock || 0),
          imageUrl: v.imageUrl || "",
          isActive: v.isActive,
        })),
      };

      const res = await saveProductAction(payload, initial?.id);
      if (res.success) {
        toast.success(res.message || "Product saved!");
        router.push("/admin/products");
        router.refresh();
      } else {
        toast.error(res.error || "Could not save product.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Basic Information
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Product Name *</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Gold-Plated Bridal Necklace Set"
            />
          </div>
          <div className="space-y-1.5">
            <Label>SKU *</Label>
            <Input
              required
              value={form.sku}
              onChange={(e) =>
                setForm({ ...form, sku: e.target.value.toUpperCase() })
              }
              placeholder="AJ-001"
            />
          </div>
          <div className="space-y-1.5">
            <Label>SEO Slug (auto-generated if empty)</Label>
            <Input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="gold-plated-bridal-necklace-set"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Primary Category *</Label>
            <select
              required
              value={form.categoryId}
              onChange={(e) =>
                setForm({
                  ...form,
                  categoryId: e.target.value,
                  subcategoryId: "",
                })
              }
              className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white focus:border-gold focus:outline-none"
            >
              {mainCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Subcategory (optional)</Label>
            <select
              value={form.subcategoryId}
              onChange={(e) =>
                setForm({ ...form, subcategoryId: e.target.value })
              }
              className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white focus:border-gold focus:outline-none"
            >
              <option value="">None</option>
              {subcategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label>Brand (optional)</Label>
            <Input
              value={form.brand}
              onChange={(e) => setForm({ ...form, brand: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tags (comma separated)</Label>
            <Input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="bridal, festive, gold"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Short Description</Label>
            <Input
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Full Description *</Label>
            <Textarea
              required
              rows={5}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      {/* Pricing & Inventory */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          Pricing &amp; Stock
        </h2>
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label>Regular Price (₹) *</Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.regularPrice}
              onChange={(e) =>
                setForm({ ...form, regularPrice: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label>Sale Price (₹)</Label>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={form.salePrice}
              onChange={(e) => setForm({ ...form, salePrice: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Stock Qty *</Label>
            <Input
              type="number"
              min="0"
              required
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Low Stock Alert</Label>
            <Input
              type="number"
              min="0"
              value={form.lowStockThreshold}
              onChange={(e) =>
                setForm({ ...form, lowStockThreshold: e.target.value })
              }
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-2">
          {[
            { key: "isActive", label: "Active (Visible on Store)" },
            { key: "isFeatured", label: "Featured" },
            { key: "isNewArrival", label: "New Arrival" },
            { key: "isTrending", label: "Trending" },
            { key: "isBestSeller", label: "Best Seller" },
          ].map((flag) => (
            <label
              key={flag.key}
              className="flex cursor-pointer items-center gap-2 text-sm"
            >
              <input
                type="checkbox"
                checked={form[flag.key as keyof typeof form] as boolean}
                onChange={(e) =>
                  setForm({ ...form, [flag.key]: e.target.checked })
                }
                className="accent-[#C6A36A] h-4 w-4"
              />
              {flag.label}
            </label>
          ))}
        </div>
      </div>

      {/* Image Gallery */}
      <div className="luxury-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Product Image Gallery
          </h2>
          <ImageUploadButton folder="products" onUploaded={addImage} />
        </div>

        <div className="flex gap-2">
          <Input
            value={manualImageUrl}
            onChange={(e) => setManualImageUrl(e.target.value)}
            placeholder="Or paste image URL (e.g. /images/categories/artificial-jewellery.jpg)"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => addImage(manualImageUrl)}
          >
            Add URL
          </Button>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className={`relative rounded-lg border p-2 space-y-2 ${
                  img.isPrimary ? "border-gold bg-gold/10" : "border-charcoal-border bg-obsidian"
                }`}
              >
                <img
                  src={img.url}
                  alt={img.altText}
                  className="aspect-square w-full rounded object-cover"
                />
                <div className="flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => setPrimaryImage(idx)}
                    className={`inline-flex items-center gap-1 text-[11px] ${
                      img.isPrimary ? "text-gold font-semibold" : "text-soft-gray hover:text-gold"
                    }`}
                  >
                    <Star className={`h-3 w-3 ${img.isPrimary ? "fill-gold" : ""}`} />
                    {img.isPrimary ? "Primary" : "Set Primary"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="text-rose-400 hover:text-rose-300"
                    aria-label="Remove image"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Optional Variants */}
      <div className="luxury-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-gold">
            Variants (Optional: Color, Size, Design, Pack Size)
          </h2>
          <Button type="button" variant="goldOutline" size="sm" onClick={addVariant}>
            <Plus className="h-3.5 w-3.5" /> Add Variant
          </Button>
        </div>

        {variants.map((v, idx) => (
          <div
            key={idx}
            className="grid gap-3 rounded-lg border border-charcoal-border bg-obsidian p-4 sm:grid-cols-6"
          >
            <Input
              placeholder="SKU"
              value={v.sku}
              onChange={(e) => {
                const next = [...variants];
                next[idx].sku = e.target.value.toUpperCase();
                setVariants(next);
              }}
            />
            <select
              value={v.type}
              onChange={(e) => {
                const next = [...variants];
                next[idx].type = e.target.value as VariantRow["type"];
                setVariants(next);
              }}
              className="h-10 rounded-md border border-charcoal-border bg-charcoal px-2 text-xs text-warm-white"
            >
              <option value="COLOR">Color</option>
              <option value="SIZE">Size</option>
              <option value="DESIGN">Design</option>
              <option value="PACK_SIZE">Pack Size</option>
              <option value="OTHER">Other</option>
            </select>
            <Input
              placeholder="Label (e.g. Size)"
              value={v.name}
              onChange={(e) => {
                const next = [...variants];
                next[idx].name = e.target.value;
                setVariants(next);
              }}
            />
            <Input
              placeholder="Value (e.g. 2.6)"
              value={v.value}
              onChange={(e) => {
                const next = [...variants];
                next[idx].value = e.target.value;
                setVariants(next);
              }}
            />
            <Input
              type="number"
              min="0"
              placeholder="Stock"
              value={v.stock}
              onChange={(e) => {
                const next = [...variants];
                next[idx].stock = e.target.value;
                setVariants(next);
              }}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-rose-400"
              onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
            >
              <Trash2 className="h-4 w-4" /> Remove
            </Button>
          </div>
        ))}
      </div>

      {/* SEO */}
      <div className="luxury-surface p-6 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-gold">
          SEO Metadata (Optional)
        </h2>
        <div className="grid gap-4">
          <div className="space-y-1.5">
            <Label>SEO Title</Label>
            <Input
              value={form.seoTitle}
              onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>SEO Description</Label>
            <Textarea
              rows={2}
              value={form.seoDescription}
              onChange={(e) =>
                setForm({ ...form, seoDescription: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Saving..." : initial ? "Update Product" : "Create Product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
