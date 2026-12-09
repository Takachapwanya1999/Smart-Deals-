import { sessionDb } from "@/lib/db";
import { management, finance } from "@/lib/roles";

function cell(value: unknown) {
  const text = String(value ?? "");
  const safe = /^[\s\uFEFF]*[=+\-@]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function GET() {
  const db = await sessionDb(),
    user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) return new Response("Unauthorized", { status: 401 });
  const { data: staff } = await db
    .from("staff")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!staff || (!management(staff.role) && !finance(staff.role)))
    return new Response("Forbidden", { status: 403 });
  const rows = [["Reference", "Division", "Latest stage", "Received"]];
  for (let start = 0; start < 10000; start += 500) {
    const { data, error } = await db
      .from("operations_enquiries")
      .select("reference,division,stage,created_at")
      .order("created_at", { ascending: false })
      .order("reference")
      .range(start, start + 499);
    if (error) return new Response("Report unavailable", { status: 503 });
    rows.push(
      ...data.map((row) => [
        row.reference,
        row.division,
        row.stage ?? "",
        row.created_at,
      ]),
    );
    if (data.length < 500) break;
  }
  return new Response(rows.map((row) => row.map(cell).join(",")).join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=smart-deals-enquiries.csv",
      "Cache-Control": "private, no-store",
    },
  });
}
