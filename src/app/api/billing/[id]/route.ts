import { z } from "zod";
import { sessionDb } from "@/lib/db";
import { makePdf } from "@/lib/pdf";
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params,
    db = await sessionDb();
  if (!db || !(await db.auth.getUser()).data.user)
    return new Response("Authentication required", { status: 401 });
  if (!z.uuid().safeParse(id).success)
    return new Response("Document unavailable", { status: 404 });
  const { data: bill } = await db
    .from("billing")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!bill) return new Response("Document unavailable", { status: 404 });
  const { data: enquiry } = await db
    .from("enquiries")
    .select("full_name,reference")
    .eq("id", bill.enquiry_id)
    .maybeSingle();
  if (!enquiry) return new Response("Document unavailable", { status: 404 });
  const paymentId = new URL(request.url).searchParams.get("payment");
  const { data: payments } =
    bill.kind === "invoice"
      ? await db
          .from("payments")
          .select("id,reference,cents,created_at")
          .eq("invoice_id", id)
      : { data: [] };
  const payment = payments?.find((p) => p.id === paymentId);
  if (paymentId && !payment)
    return new Response("Receipt unavailable", { status: 404 });
  const paid = (payments ?? []).reduce(
    (total, p) => total + Number(p.cents),
    0,
  );
  const bytes = await makePdf(bill, enquiry, payment, paid);
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        "attachment; filename=" +
        (payment ? "receipt" : bill.kind) +
        "-" +
        id +
        ".pdf",
      "Cache-Control": "private, no-store",
    },
  });
}
