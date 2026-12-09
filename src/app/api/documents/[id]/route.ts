import { z } from "zod";
import { serviceDb, sessionDb } from "@/lib/db";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params,
    db = await sessionDb(),
    service = serviceDb();
  if (!db || !service || !(await db.auth.getUser()).data.user)
    return new Response("Authentication required", { status: 401 });
  if (!z.uuid().safeParse(id).success)
    return new Response("Document unavailable", { status: 404 });
  const { data } = await db
    .from("documents")
    .select("path,filename")
    .eq("id", id)
    .eq("state", "clean")
    .maybeSingle();
  if (!data) return new Response("Document unavailable", { status: 404 });
  const { data: signed } = await service.storage
    .from("client-documents")
    .createSignedUrl(data.path, 60, { download: data.filename });
  if (!signed) return new Response("Document unavailable", { status: 503 });
  return new Response(null, {
    status: 303,
    headers: {
      Location: signed.signedUrl,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
