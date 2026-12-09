"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionDb } from "@/lib/db";

export async function offerConsultation(form: FormData) {
  const id = z.uuid().safeParse(form.get("id"));
  const starts = z.iso
    .datetime({ local: true, precision: -1 })
    .safeParse(form.get("starts"));
  const db = await sessionDb();
  if (!id.success || !db) redirect("/admin?notice=failed");
  const { data } = starts.success
    ? await db.rpc("offer_consultation", {
        request_id: id.data,
        starts: starts.data + "+02:00",
      })
    : { data: false };
  redirect(
    "/admin/enquiries/" + id.data + "?notice=" + (data ? "saved" : "failed"),
  );
}
export async function respondConsultation(form: FormData) {
  const request = z.uuid().safeParse(form.get("request")),
    slot = z.uuid().safeParse(form.get("slot"));
  const decision = z
      .enum(["confirm", "withdraw"])
      .safeParse(form.get("decision")),
    db = await sessionDb();
  if (!request.success || !slot.success || !decision.success || !db)
    redirect("/portal");
  const { data } = await db.rpc("respond_consultation", {
    slot_id: slot.data,
    decision: decision.data,
  });
  const scope =
    decision.data === "withdraw" ? "/admin/enquiries/" : "/portal/requests/";
  redirect(scope + request.data + "?notice=" + (data ? "saved" : "failed"));
}
