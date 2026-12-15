import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { siteUrl } from "@/lib/brand";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const url = siteUrl();
  // Preserve the crawl block on unconfigured previews. The verified public
  // site can still advertise its canonical URLs when the build omitted the URL.
  const publish =
    Boolean(process.env.NEXT_PUBLIC_SITE_URL) ||
    (await headers()).get("host") === url.host;
  return {
    rules: {
      userAgent: "*",
      allow: publish ? "/" : undefined,
      disallow: publish
        ? ["/admin", "/portal", "/api", "/auth", "/track"]
        : "/",
    },
    sitemap: publish ? new URL("/sitemap.xml", url).href : undefined,
  };
}
