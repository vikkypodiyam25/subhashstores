import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, AuthError } from "@/lib/auth-guards";
import { hasPermission } from "@/lib/rbac";
import { uploadImageFile } from "@/lib/storage";
import { checkRateLimit } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAdmin();
    if (
      !hasPermission(user.role, "products:write") &&
      !hasPermission(user.role, "categories:write") &&
      !hasPermission(user.role, "banners:write") &&
      !hasPermission(user.role, "settings:write")
    ) {
      return NextResponse.json(
        { error: "You do not have permission to upload media." },
        { status: 403 }
      );
    }

    const rate = checkRateLimit(`upload:${user.id}`, 30, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Upload rate limit exceeded. Please wait a moment." },
        { status: 429 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "products");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    const result = await uploadImageFile(file, folder);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    const message =
      err instanceof Error ? err.message : "Failed to upload image.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
