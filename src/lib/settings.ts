import { prisma } from "./prisma";
import { toNumber } from "./money";

export interface StoreSettingsDTO {
  id: string;
  displayName: string;
  businessName: string;
  ownerName: string;
  tagline: string;
  logoUrl: string | null;
  phone: string;
  whatsappNumber: string;
  email: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  district: string;
  state: string;
  pincode: string;
  country: string;
  instagramHandle: string;
  instagramUrl: string;
  facebookUrl: string | null;
  businessHours: string | null;
  currency: string;
  currencySymbol: string;
  taxEnabled: boolean;
  taxRate: number;
  taxLabel: string;
  codEnabled: boolean;
  payAtStoreEnabled: boolean;
  upiManualEnabled: boolean;
  upiId: string | null;
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  deliveryCharge: number;
  freeDeliveryThreshold: number | null;
  minOrderValue: number;
  serviceAreas: string | null;
  announcementText: string | null;
  announcementActive: boolean;
  aboutContent: string | null;
  privacyPolicy: string | null;
  termsConditions: string | null;
  shippingPolicy: string | null;
  returnPolicy: string | null;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string | null;
  developedBy: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettingsDTO = {
  id: "default",
  displayName: "New Subhash General Stores",
  businessName: "New Subhash General Store",
  ownerName: "Deepak Jain",
  tagline: "Best Quality with Reasonable Rate",
  logoUrl: null,
  phone: "9009446633",
  whatsappNumber: "919009446633",
  email: "deepakjain4001@gmail.com",
  addressLine1: "High School Road, Infront of Hata Ground",
  addressLine2: "Jagdalpur, District Bastar",
  city: "Jagdalpur",
  district: "Bastar",
  state: "Chhattisgarh",
  pincode: "494001",
  country: "India",
  instagramHandle: "@jain_deepak",
  instagramUrl: "https://www.instagram.com/jain_deepak/",
  facebookUrl: null,
  businessHours: null,
  currency: "INR",
  currencySymbol: "₹",
  taxEnabled: false,
  taxRate: 0,
  taxLabel: "GST",
  codEnabled: true,
  payAtStoreEnabled: true,
  upiManualEnabled: false,
  upiId: null,
  deliveryEnabled: true,
  pickupEnabled: true,
  deliveryCharge: 0,
  freeDeliveryThreshold: null,
  minOrderValue: 0,
  serviceAreas: null,
  announcementText: "New Subhash General Stores — Best Quality with Reasonable Rate | Jagdalpur",
  announcementActive: true,
  aboutContent: null,
  privacyPolicy: null,
  termsConditions: null,
  shippingPolicy: null,
  returnPolicy: null,
  seoTitle:
    "New Subhash General Stores | Artificial Jewellery, Glass Bangles & Cosmetics — Jagdalpur",
  seoDescription:
    "Best Quality with Reasonable Rate. Shop Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products & Vardhman Wool at New Subhash General Stores, High School Road, Jagdalpur, Bastar.",
  ogImageUrl: "/images/banners/hero-main.jpg",
  developedBy: "Mirror Infotech Team",
};

export async function getStoreSettings(): Promise<StoreSettingsDTO> {
  try {
    const row = await prisma.storeSettings.findUnique({
      where: { id: "default" },
    });
    if (!row) return DEFAULT_STORE_SETTINGS;
    return {
      ...row,
      taxRate: toNumber(row.taxRate),
      deliveryCharge: toNumber(row.deliveryCharge),
      freeDeliveryThreshold:
        row.freeDeliveryThreshold !== null ? toNumber(row.freeDeliveryThreshold) : null,
      minOrderValue: toNumber(row.minOrderValue),
    };
  } catch {
    // Allows static generation / initial boot before DB migration finishes
    return DEFAULT_STORE_SETTINGS;
  }
}
