import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/brand";
import { services } from "@/lib/catalogue";
import { publicDb } from "@/lib/db";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = siteUrl();
  if (!url) return [];
  const db = publicDb();
  const [vehicles, articles] = await Promise.all([
    db?.from("vehicles").select("id").eq("published", true),
    db?.from("content").select("slug").eq("published", true),
  ]);
  return [
    "/",
    "/services",
    "/about",
    "/quote",
    "/contact",
    "/vehicles",
    "/track",
    "/insights",
    ...services.map((s) => "/services/" + s.slug),
    ...(vehicles?.data ?? []).map((v) => "/vehicles/" + v.id),
    ...(articles?.data ?? []).map((a) => "/insights/" + a.slug),
  ].map((path) => ({ url: new URL(path, url).href }));
}
