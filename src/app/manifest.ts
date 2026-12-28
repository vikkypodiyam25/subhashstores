import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "New Subhash General Stores",
    short_name: "Subhash Stores",
    description:
      "Best Quality with Reasonable Rate — Artificial Jewellery, Glass Bangles, Branded Cosmetics, Beauty Parlour Products & Vardhman Wool in Jagdalpur.",
    start_url: "/",
    display: "standalone",
    background_color: "#0C1713",
    theme_color: "#C6A36A",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
