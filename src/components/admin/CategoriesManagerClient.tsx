"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteCategoryAction, saveCategoryAction } from "@/actions/admin";
import { ImageUploadButton } from "@/components/admin/ImageUploadButton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  parentId: string | null;
  displayOrder: number;
  isActive: boolean;
  isFeatured: boolean;
  isMerchandising: boolean;
  seoTitle: string | null;
  seoDescription: string | null;
  _count: { products: number };
}

export function CategoriesManagerClient({
  categories,
}: {
  categories: CategoryRow[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const emptyForm = {
    name: "",
    slug: "",
    description: "",
    imageUrl: "",
    parentId: "",
    displayOrder: "0",
    isActive: true,
    isFeatured: false,
    isMerchandising: false,
    seoTitle: "",
    seoDescription: "",
  };
  const [form, setForm] = useState(emptyForm);

  const mainCategories = categories.filter((c) => !c.parentId);

  function startEdit(cat: CategoryRow) {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      imageUrl: cat.imageUrl || "",
      parentId: cat.parentId || "",
      displayOrder: String(cat.displayOrder),
      isActive: cat.isActive,
      isFeatured: cat.isFeatured,
      isMerchandising: cat.isMerchandising,
      seoTitle: cat.seoTitle || "",
      seoDescription: cat.seoDescription || "",
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveCategoryAction(
        {
          ...form,
          displayOrder: Number(form.displayOrder || 0),
          parentId: form.parentId || null,
        },
        editingId || undefined
      );
      if (res.success) {
        toast.success(res.message || "Category saved.");
        setEditingId(null);
        setForm(emptyForm);
        router.refresh();
      } else {
        toast.error(res.error || "Could not save category.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this category?")) return;
    const res = await deleteCategoryAction(id);
    if (res.success) {
      toast.success("Category deleted.");
      router.refresh();
    } else {
      toast.error(res.error || "Cannot delete category.");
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
            {editingId ? "Edit Category" : "Add Category / Subcategory"}
          </h2>
          {editingId && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
              }}
            >
              Cancel Edit
            </Button>
          )}
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <Label>Category Name *</Label>
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>SEO Slug (optional)</Label>
            <Input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-from-name"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Parent Category (leave empty for Main Category)</Label>
            <select
              value={form.parentId}
              onChange={(e) => setForm({ ...form, parentId: e.target.value })}
              className="h-10 w-full rounded-md border border-charcoal-border bg-obsidian px-3 text-sm text-warm-white"
            >
              <option value="">None (Main Category)</option>
              {mainCategories
                .filter((m) => m.id !== editingId)
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
            </select>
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
              <Label>Image URL</Label>
              <ImageUploadButton
                folder="categories"
                label="Upload"
                onUploaded={(url) => setForm({ ...form, imageUrl: url })}
              />
            </div>
            <Input
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="/images/categories/..."
            />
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
          <div className="flex flex-wrap gap-4 pt-1 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.checked })
                }
                className="accent-[#C6A36A]"
              />
              Active
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm({ ...form, isFeatured: e.target.checked })
                }
                className="accent-[#C6A36A]"
              />
              Featured on Home
            </label>
          </div>
        </div>

        <Button type="submit" disabled={saving} className="w-full">
          {saving ? "Saving..." : editingId ? "Update Category" : "Create Category"}
        </Button>
      </form>

      <div className="xl:col-span-7 luxury-surface overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-charcoal-border text-left text-xs uppercase tracking-wider text-soft-gray">
              <th className="p-4">Category</th>
              <th className="p-4">Type</th>
              <th className="p-4 text-right">Order</th>
              <th className="p-4 text-right">Items</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-border/60">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    {cat.imageUrl && (
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="h-10 w-10 rounded border border-charcoal-border object-cover shrink-0"
                      />
                    )}
                    <div>
                      <p className="font-medium text-warm-white">
                        {cat.parentId ? "↳ " : ""}
                        {cat.name}
                      </p>
                      <p className="text-[11px] text-soft-gray font-mono">
                        /{cat.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-xs text-soft-gray">
                  {cat.parentId
                    ? "Subcategory"
                    : cat.isMerchandising
                    ? "Merchandising"
                    : "Main"}
                </td>
                <td className="p-4 text-right text-soft-gray">
                  {cat.displayOrder}
                </td>
                <td className="p-4 text-right">{cat._count.products}</td>
                <td className="p-4">
                  <Badge variant={cat.isActive ? "success" : "secondary"}>
                    {cat.isActive ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1">
                    <Button
                      size="iconSm"
                      variant="ghost"
                      onClick={() => startEdit(cat)}
                    >
                      <Pencil className="h-4 w-4 text-gold" />
                    </Button>
                    <Button
                      size="iconSm"
                      variant="ghost"
                      className="text-rose-400"
                      onClick={() => handleDelete(cat.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
