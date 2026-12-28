import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, AuthError } from "@/lib/auth-guards";
import { buildCsv, formatDate } from "@/lib/utils";
import { toNumber } from "@/lib/money";
import type { OrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await requirePermission("orders:export");

    const status = req.nextUrl.searchParams.get("status");
    const where =
      status && status !== "ALL" ? { status: status as OrderStatus } : undefined;

    const orders = await prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: "desc" },
      take: 2000,
    });

    const headers = [
      "Order Number",
      "Date",
      "Status",
      "Fulfillment",
      "Payment Method",
      "Payment Status",
      "Customer Name",
      "Phone",
      "Email",
      "City",
      "PIN Code",
      "Items Count",
      "Subtotal (INR)",
      "Discount (INR)",
      "Delivery (INR)",
      "Tax (INR)",
      "Total (INR)",
      "Coupon",
    ];

    const rows = orders.map((order) => [
      order.orderNumber,
      formatDate(order.createdAt, true),
      order.status,
      order.fulfillmentMethod,
      order.paymentMethod,
      order.paymentStatus,
      order.customerName,
      order.customerPhone,
      order.customerEmail,
      order.shippingCity ?? "",
      order.shippingPincode ?? "",
      order.items.reduce((sum, i) => sum + i.quantity, 0),
      toNumber(order.subtotal).toFixed(2),
      toNumber(order.discountAmount).toFixed(2),
      toNumber(order.deliveryCharge).toFixed(2),
      toNumber(order.taxAmount).toFixed(2),
      toNumber(order.total).toFixed(2),
      order.couponCode ?? "",
    ]);

    const csv = buildCsv(headers, rows);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="nsgs-orders-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    return NextResponse.json(
      { error: "Failed to export orders." },
      { status: 500 }
    );
  }
}
