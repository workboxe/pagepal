import type { MetadataRoute } from "next";
import { brand } from "@shared/data";
import { palette } from "@shared/theme";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${brand.name} ${brand.portalName}`,
    short_name: brand.name,
    description: brand.description,
    start_url: "/shop",
    display: "standalone",
    background_color: palette.light.background,
    theme_color: palette.light.primary,
    icons: [{ src: brand.logo.webIcon, sizes: "512x512", type: "image/png" }],
  };
}
