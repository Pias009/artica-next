import type { MetadataRoute } from "next";
import { DESCRIPTION, SITE_NAME } from "@/lib/site";

/**
 * Web app manifest (manifest.webmanifest) with 48px-multiple icons so Chrome, Android and search crawlers pick up
 * the Chime Long mark cleanly.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} Wholesale Footwear`,
    short_name: SITE_NAME,
    description: DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" },
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
    ],
  };
}
