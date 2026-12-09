import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { serviceDb, sessionDb } from "@/lib/db";
import { BodyTooLarge, boundedBody } from "@/lib/request-body";
const max = 10 * 1024 * 1024;
function fileType(data: Buffer) {
  if (data.subarray(0, 5).toString() === "%PDF-") return "application/pdf";
  if (
    data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return "image/png";
  if (data.subarray(0, 3).equals(Buffer.from([255, 216, 255])))
    return "image/jpeg";
  return null;
}
export async function POST(request: Request) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
  if (request.headers.get("origin") !== new URL(base).origin)
    return new Response("Invalid origin", { status: 403 });
  const db = await sessionDb(),
    service = serviceDb(),
    scanner = process.env.DOCUMENT_SCAN_URL,
    token = process.env.DOCUMENT_SCAN_TOKEN;
  const user = (await db?.auth.getUser())?.data.user;
  if (!db || !user || !service)
    return new Response("Authentication required", { status: 401 });
  if (
    !scanner ||
    !token ||
    (process.env.NODE_ENV === "production" &&
      new URL(scanner).protocol !== "https:")
  )
    return new Response("Document uploads are temporarily unavailable.", {
      status: 503,
    });
  const media = request.headers.get("content-type") ?? "";
  if (!media.toLowerCase().startsWith("multipart/form-data;"))
    return new Response("Invalid upload format.", { status: 415 });
  let form: FormData;
  try {
    const bytes = await boundedBody(request, max + 65536);
    form = await new Response(bytes, {
      headers: { "Content-Type": media },
    }).formData();
  } catch (error) {
    if (error instanceof BodyTooLarge)
      return new Response("Invalid upload size.", { status: 413 });
    return new Response("Invalid upload.", { status: 400 });
  }
  const id = z.uuid().safeParse(form.get("id")),
    file = form.get("file");
  if (!id.success || !(file instanceof File) || !file.size || file.size > max)
    return new Response("Select a supported file up to 10 MB.", {
      status: 400,
    });
  const { data: enquiry } = await db
    .from("enquiries")
    .select("id")
    .eq("id", id.data)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!enquiry) return new Response("Request unavailable.", { status: 404 });
  const bytes = Buffer.from(await file.arrayBuffer()),
    mime = fileType(bytes);
  if (!mime || mime !== file.type)
    return new Response("Only valid PDF, PNG and JPEG files are accepted.", {
      status: 415,
    });
  const { count } = await service
    .from("documents")
    .select("id", { count: "exact", head: true })
    .eq("uploader", user.id)
    .gte("created_at", new Date(Date.now() - 3600000).toISOString());
  if (count === null || count >= 15)
    return new Response("Upload limit reached. Try again later.", {
      status: 429,
    });
  try {
    const scan = await fetch(scanner, {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": mime },
      body: bytes,
      signal: AbortSignal.timeout(12000),
      redirect: "error",
    });
    if (!scan.ok || !(await scan.json()).clean)
      return new Response("The file could not pass document verification.", {
        status: 422,
      });
  } catch {
    return new Response("Document verification is temporarily unavailable.", {
      status: 503,
    });
  }
  const path = id.data + "/" + randomUUID();
  const { error: storageError } = await service.storage
    .from("client-documents")
    .upload(path, bytes, { contentType: mime, upsert: false });
  if (storageError)
    return new Response("The upload could not be saved.", { status: 503 });
  const filename =
    file.name.replace(/[\u0000-\u001f\u007f/\\]/g, "-").slice(0, 180) ||
    "document";
  const { error } = await service.from("documents").insert({
    enquiry_id: id.data,
    path,
    filename,
    mime,
    uploader: user.id,
    state: "clean",
  });
  if (error) {
    await service.storage.from("client-documents").remove([path]);
    return new Response("The upload could not be saved.", { status: 503 });
  }
  return NextResponse.redirect(
    new URL("/portal/requests/" + id.data + "?notice=uploaded", base),
    303,
  );
}
