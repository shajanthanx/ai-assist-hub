import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "Asset Hub",
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#010102",
    theme_color: "#5e6ad2",
    icons: [
      { src: "/logo.png", sizes: "256x256", type: "image/png", purpose: "any" },
      { src: "/logo-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
