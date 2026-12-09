import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/brand";
export default function robots(): MetadataRoute.Robots {
  const url = siteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: url ? "/" : undefined,
      disallow: url ? ["/admin", "/portal", "/api", "/auth"] : "/",
    },
    sitemap: url ? new URL("/sitemap.xml", url).href : undefined,
  };
}
