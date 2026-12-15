import "server-only";
import { publicDb } from "./db";
import type { PublicEntry } from "./discovery";

// Read only published titles and link identifiers, using the anonymous client.
// Page through the catalogue so a full first response cannot hide later pages.
export async function publicDirectory(): Promise<PublicEntry[]> {
  const db = publicDb();
  if (!db) return [];
  const batch = 500;
  const records = await Promise.all(
    (["content", "vehicles"] as const).map(async (table) => {
      const articles = table === "content";
      const entries: PublicEntry[] = [];
      for (let start = 0; ; start += batch) {
        const query = articles
          ? db
              .from("content")
              .select("slug,title,updated_at")
              .eq("published", true)
              .order("slug")
          : db
              .from("vehicles")
              .select("id,make,model,year")
              .eq("published", true)
              .order("id");
        const { data, error } = await query.range(start, start + batch - 1);
        if (error || !data) break;
        for (const row of data) {
          if ("slug" in row && /^[a-z0-9-]+$/.test(row.slug)) {
            entries.push({
              path: "/insights/" + row.slug,
              label: row.title,
              lastModified: row.updated_at,
            });
          } else if ("id" in row && /^[a-f0-9-]{36}$/i.test(row.id)) {
            entries.push({
              path: "/vehicles/" + row.id,
              label: [row.year, row.make, row.model].join(" "),
            });
          }
        }
        if (data.length < batch) break;
      }
      return entries;
    }),
  );
  return records.flat();
}
