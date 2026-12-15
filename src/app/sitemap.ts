import type { MetadataRoute } from "next";
import { absolute, divisionPages, publicPages } from "@/lib/discovery";
import { publicDirectory } from "@/lib/public-directory";

// The anonymous publication list can change after the deployment build.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries = await publicDirectory();
  return [
    ...[...publicPages, ...divisionPages].map((page) => ({
      url: absolute(page.path),
    })),
    ...entries.map(({ path, lastModified }) => ({
      url: absolute(path),
      lastModified,
    })),
  ];
}
