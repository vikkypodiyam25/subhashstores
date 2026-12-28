import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, AuthError } from "@/lib/auth-guards";
import { buildCsv } from "@/lib/utils";
import { toNumber } from "@/lib/money";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requirePermission("inventory:view");

    const products = await prisma.product.findMany({
      include: { category: { select: { name: true } } },
      orderBy: [{ stock: "asc" }, { name: "asc" }],
      take: 3000,
    });

    const headers = [
      "SKU",
      "Product Name",
      "Category",
      "Regular Price (INR)",
      "Sale Price (INR)",
      "Stock",
      "Low Stock Threshold",
      "Status",
      "Demo Data",
    ];

    const rows = products.map((p) => [
      p.sku,
      p.name,
      p.category.name,
      toNumber(p.regularPrice).toFixed(2),
      p.salePrice ? toNumber(p.salePrice).toFixed(2) : "",
      p.stock,
      p.lowStockThreshold,
      p.isActive ? "Active" : "Inactive",
      p.isDemoData ? "Yes" : "No",
    ]);

    const csv = buildCsv(headers, rows);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="nsgs-inventory-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to export inventory." },
      { status: 500 }
    );
  }
}
