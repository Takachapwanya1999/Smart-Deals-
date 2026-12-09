import "server-only";
import { redirect } from "next/navigation";
import { sessionDb } from "@/lib/db";
export async function staffSession() {
  const db = await sessionDb();
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user) redirect("/portal");
  const { data } = await db
    .from("staff")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!data) redirect("/portal");
  return { db, user, role: data.role as string };
}
