import { timingSafeEqual } from "node:crypto";
import { serviceDb } from "@/lib/db";
import { sendEmail } from "@/lib/email";
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET,
    header = request.headers.get("authorization");
  const expected = Buffer.from("Bearer " + (secret ?? "")),
    actual = Buffer.from(header ?? "");
  if (
    !secret ||
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  )
    return new Response("Unauthorized", { status: 401 });
  const db = serviceDb();
  if (!db) return new Response("Service unavailable", { status: 503 });
  const { data, error } = await db
    .from("email_jobs")
    .select("id,audience,enquiry_id,enquiries(reference,email,division)")
    .is("delivered_at", null)
    .order("id")
    .limit(20);
  if (error) return new Response("Service unavailable", { status: 503 });
  let delivered = 0;
  await Promise.all(
    (data ?? []).map(async (job) => {
      const e = Array.isArray(job.enquiries) ? job.enquiries[0] : job.enquiries;
      if (!e) return;
      const client = job.audience === "client";
      const to = client
        ? e.email
        : (process.env["ENQUIRY_EMAIL_" + e.division.toUpperCase()] ??
          process.env.ENQUIRY_EMAIL_GENERAL);
      if (!to) return;
      const subject =
        (client
          ? "Smart Deals Global enquiry "
          : "New Smart Deals Global enquiry ") + e.reference;
      const message =
        (client
          ? "Thank you for contacting Smart Deals Global. Your enquiry reference is "
          : "A new enquiry is available in the administration dashboard. Reference: ") +
        e.reference +
        (client ? "." : "");
      if (
        await sendEmail(
          to,
          subject,
          message,
          job.enquiry_id + "-" + job.audience,
        )
      ) {
        const { error: updateError } = await db
          .from("email_jobs")
          .update({ delivered_at: new Date().toISOString() })
          .eq("id", job.id);
        if (!updateError) delivered++;
      }
    }),
  );
  return Response.json({ delivered });
}
