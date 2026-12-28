"use client";

import { useRef, useState } from "react";
import { UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface ImageUploadButtonProps {
  folder?: "products" | "categories" | "banners" | "branding";
  onUploaded: (url: string) => void;
  label?: string;
}

export function ImageUploadButton({
  folder = "products",
  onUploaded,
  label = "Upload Image",
}: ImageUploadButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        toast.error(data.error || "Image upload failed.");
        return;
      }
      onUploaded(data.url);
      toast.success(
        data.provider === "cloudinary"
          ? "Uploaded to Cloudinary"
          : "Uploaded to local storage"
      );
    } catch {
      toast.error("Failed to upload image.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleFileChange}
        className="hidden"
      />
      <Button
        type="button"
        variant="goldOutline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
      >
        <UploadCloud className="h-4 w-4" />
        {uploading ? "Uploading..." : label}
      </Button>
    </>
  );
}
