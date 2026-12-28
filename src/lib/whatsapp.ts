export const DEFAULT_WHATSAPP_NUMBER = "919009446633";
export const DEFAULT_STORE_DISPLAY_NAME = "New Subhash General Stores";

export function normalizeWhatsAppNumber(raw?: string | null): string {
  const digits = (raw ?? DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits || DEFAULT_WHATSAPP_NUMBER;
}

export function buildWhatsAppUrl(message: string, phoneNumber?: string | null): string {
  const normalized = normalizeWhatsAppNumber(phoneNumber);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildGeneralEnquiryMessage(storeName = DEFAULT_STORE_DISPLAY_NAME): string {
  return `Hello ${storeName}, I would like to enquire about your products.`;
}

export function buildProductEnquiryMessage(params: {
  storeName?: string;
  productName: string;
  sku?: string;
  variantLabel?: string | null;
  price?: string | null;
  productUrl?: string | null;
}): string {
  const store = params.storeName ?? DEFAULT_STORE_DISPLAY_NAME;
  const lines = [
    `Hello ${store}, I would like to enquire about this product:`,
    `Product: ${params.productName}`,
  ];
  if (params.sku) lines.push(`SKU: ${params.sku}`);
  if (params.variantLabel) lines.push(`Variant: ${params.variantLabel}`);
  if (params.price) lines.push(`Price: ${params.price}`);
  if (params.productUrl) lines.push(`Link: ${params.productUrl}`);
  return lines.join("\n");
}

export function buildCartEnquiryMessage(params: {
  storeName?: string;
  items: Array<{ name: string; quantity: number; variantLabel?: string | null; lineTotal?: string }>;
  total?: string;
}): string {
  const store = params.storeName ?? DEFAULT_STORE_DISPLAY_NAME;
  const lines = [`Hello ${store}, I would like to enquire about the items in my cart:`];
  params.items.forEach((item, idx) => {
    const variant = item.variantLabel ? ` (${item.variantLabel})` : "";
    const price = item.lineTotal ? ` - ${item.lineTotal}` : "";
    lines.push(`${idx + 1}. ${item.name}${variant} x ${item.quantity}${price}`);
  });
  if (params.total) {
    lines.push(`Estimated Total: ${params.total}`);
  }
  return lines.join("\n");
}

export function buildOrderWhatsAppMessage(params: {
  storeName?: string;
  orderNumber: string;
  status?: string;
  total?: string;
  customerName?: string;
  fromAdmin?: boolean;
}): string {
  const store = params.storeName ?? DEFAULT_STORE_DISPLAY_NAME;
  if (params.fromAdmin) {
    const greeting = params.customerName ? `Hello ${params.customerName},` : "Hello,";
    const lines = [
      `${greeting} this is ${store} regarding your order ${params.orderNumber}.`,
    ];
    if (params.status) lines.push(`Current Status: ${params.status}`);
    if (params.total) lines.push(`Order Total: ${params.total}`);
    return lines.join("\n");
  }
  const lines = [
    `Hello ${store}, I have a query regarding my order:`,
    `Order Number: ${params.orderNumber}`,
  ];
  if (params.status) lines.push(`Status: ${params.status}`);
  if (params.total) lines.push(`Total: ${params.total}`);
  return lines.join("\n");
}
