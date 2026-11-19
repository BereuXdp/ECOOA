import type { MetadataRoute } from "next";
import { MARCA } from "@/lib/marca";

/**
 * Gera /sitemap.xml. Só entra a landing: as telas do sistema exigem login
 * e não devem aparecer no Google.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${MARCA.site}/`,
      lastModified: new Date("2026-11-19"),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
