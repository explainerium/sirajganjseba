import type { MetadataRoute } from "next";
import { SITE_NAME_BN, SITE_TAGLINE_BN } from "@/lib/constants";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME_BN,
    short_name: SITE_NAME_BN,
    description: SITE_TAGLINE_BN,
    theme_color: "#164863",
    background_color: "#fdfcf9",
    display: "standalone",
    orientation: "portrait",
    start_url: "/",
    lang: "bn",
    dir: "ltr",
    categories: ["government", "medical", "productivity"],
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
      },
      {
        src: "/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
      },
    ],
  };
}
