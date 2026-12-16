"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { staffSession } from "@/lib/staff";
import { finance, management, operates, staffRoles } from "@/lib/roles";
import { stages } from "@/lib/catalogue";
import {
  billingKind,
  isoCurrency,
  moneyText,
  parseLines,
  toCents,
} from "@/lib/billing";
import { sendEmail } from "@/lib/email";
import { makePdf } from "@/lib/pdf";
const input = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim();
const url = (str: string) => {
  try {
    return new URL(str).protocol === "https:";
  } catch {
    return false;
  }
};
const idField = z.uuid();
function finish(path: string, success: boolean) {
  redirect(path + "?notice=" + (success ? "saved" : "failed"));
}
export async function assignConsultant(form: FormData) {
  const { db, role } = await staffSession();
  const id = idField.safeParse(form.get("id")),
    raw = input(form, "consultant");
  if (!management(role) || !id.success) redirect("/admin");
  if (raw && !idField.safeParse(raw).success)
    redirect("/admin/enquiries/" + id.data + "?notice=failed");
  const { data } = await db.rpc("assign_consultant", {
    request_id: id.data,
    consultant_id: raw || null,
  });
  finish("/admin/enquiries/" + id.data, Boolean(data));
}
export async function updateStage(form: FormData) {
  const { db } = await staffSession();
  const id = idField.safeParse(form.get("id")),
    stage = z.enum(stages).safeParse(form.get("stage")),
    note = input(form, "note");
  if (!id.success || !stage.success || note.length > 1500)
    redirect("/admin?notice=failed");
  const { error } = await db
    .from("updates")
    .insert({ enquiry_id: id.data, stage: stage.data, note });
  finish("/admin/enquiries/" + id.data, !error);
}
export async function saveVehicle(form: FormData) {
  const { db, role } = await staffSession();
  if (!operates(role, "vehicles")) redirect("/admin");
  const id = input(form, "id");
  if (id && !idField.safeParse(id).success)
    redirect("/admin/vehicles?notice=failed");
  if (form.get("intent") === "remove" && id) {
    const { error } = await db.from("vehicles").delete().eq("id", id);
    finish("/admin/vehicles", !error);
  }
  const schema = z.object({
    make: z.string().min(1).max(80),
    model: z.string().min(1).max(80),
    year: z.coerce.number().int().min(1886).max(2100),
    mileage: z.coerce.number().int().min(0).max(10000000),
    fuel: z.string().min(1).max(60),
    transmission: z.enum(["Automatic", "Manual", "CVT", "Other"]),
    condition: z.string().min(1).max(100),
    origin: z.string().min(1).max(100),
    price: moneyText,
    currency: isoCurrency,
    availability: z.enum(["Available", "Reserved", "Sold"]),
    specifications: z.string().max(7000),
  });
  const parsed = schema.safeParse(
    Object.fromEntries(
      [...form.entries()].map(([key, value]) => [key, String(value).trim()]),
    ),
  );
  const images = input(form, "images").split(/\s+/).filter(Boolean);
  if (
    !parsed.success ||
    images.length > 12 ||
    images.some((src) => src.length > 500 || !url(src))
  )
    redirect("/admin/vehicles?notice=failed");
  const row = {
    ...parsed.data,
    price: toCents(parsed.data.price) / 100,
    images,
    published: form.has("published"),
  };
  const { error } = id
    ? await db.from("vehicles").update(row).eq("id", id)
    : await db.from("vehicles").insert(row);
  finish("/admin/vehicles", !error);
}
export async function saveSettings(form: FormData) {
  const { db, role } = await staffSession();
  if (!management(role)) redirect("/admin");
  const keys = [
    "email",
    "phone",
    "whatsapp",
    "hours",
    "address",
    "map",
    "linkedin",
    "facebook",
    "tiktok",
  ];
  // Avoid writing the new key on older deployments until the field is used.
  if (input(form, "instagram") || form.has("hadInstagram"))
    keys.push("instagram");
  const rows = keys.map((key) => ({ key, value: input(form, key) }));
  const valid = rows.every(
    ({ key, value }) =>
      !value ||
      (value.length <= 500 &&
        (key === "email"
          ? z.email().safeParse(value).success
          : ["phone", "whatsapp"].includes(key)
            ? /^\+?[\d ().-]{6,30}$/.test(value)
            : ["map", "linkedin", "facebook", "tiktok", "instagram"].includes(
                  key,
                )
              ? url(value)
              : true)),
  );
  if (!valid) redirect("/admin/settings?notice=failed");
  const { error } = await db.from("settings").upsert(rows);
  finish("/admin/settings", !error);
}
export async function saveContent(form: FormData) {
  const { db, role } = await staffSession();
  if (!management(role)) redirect("/admin");
  const slug = input(form, "slug"),
    title = input(form, "title"),
    body = input(form, "body");
  if (
    !/^[a-z0-9-]{1,100}$/.test(slug) ||
    !title ||
    title.length > 150 ||
    !body ||
    body.length > 30000
  )
    redirect("/admin/settings?notice=failed");
  const { error } = await db.from("content").upsert({
    slug,
    title,
    body,
    published: form.has("published"),
    updated_at: new Date().toISOString(),
  });
  finish("/admin/settings", !error);
}
export async function saveStaff(form: FormData) {
  const { db, role } = await staffSession();
  if (role !== "super_admin") redirect("/admin");
  const id = idField.safeParse(form.get("user")),
    assigned = z.enum(staffRoles).safeParse(form.get("role"));
  if (!id.success || (!assigned.success && form.get("intent") !== "remove"))
    redirect("/admin/settings?notice=failed");
  const { error } =
    form.get("intent") === "remove"
      ? await db.from("staff").delete().eq("user_id", id.data)
      : await db
          .from("staff")
          .upsert({ user_id: id.data, role: assigned.data });
  finish("/admin/settings", !error);
}
export async function createBilling(form: FormData) {
  const { db, role } = await staffSession();
  if (!finance(role)) redirect("/admin");
  const enquiry = idField.safeParse(form.get("enquiry")),
    kind = billingKind.safeParse(form.get("kind")),
    currency = isoCurrency.safeParse(form.get("currency")),
    discount = moneyText.safeParse(input(form, "discount") || "0");
  if (
    !enquiry.success ||
    !kind.success ||
    !currency.success ||
    !discount.success
  )
    redirect("/admin?notice=failed");
  const back = "/admin/enquiries/" + enquiry.data;
  let lines;
  try {
    lines = parseLines(input(form, "lines"));
  } catch {
    redirect(back + "?notice=failed");
  }
  const discountCents = toCents(discount.data),
    total = lines.reduce((sum, line) => sum + line.cents, 0) - discountCents;
  if (total < 0) redirect(back + "?notice=failed");
  const { error } = await db.from("billing").insert({
    enquiry_id: enquiry.data,
    kind: kind.data,
    currency: currency.data,
    lines,
    total_cents: total,
    discount_cents: discountCents,
    status: "draft",
  });
  finish(back, !error);
}
export async function billingAction(form: FormData) {
  const { db, role } = await staffSession();
  if (!finance(role)) redirect("/admin");
  const id = idField.safeParse(form.get("id"));
  if (!id.success) redirect("/admin");
  const { data: row } = await db
    .from("billing")
    .select("*")
    .eq("id", id.data)
    .maybeSingle();
  if (!row) redirect("/admin?notice=failed");
  const back = "/admin/enquiries/" + row.enquiry_id;
  const intent = form.get("intent");
  if (intent === "issue" && row.status === "draft") {
    const { data } = await db.rpc("issue_billing", { billing_id: row.id });
    finish(back, Boolean(data));
  }
  if (intent === "void" && ["issued", "draft"].includes(row.status)) {
    const { data } = await db.rpc("void_billing", { billing_id: row.id });
    finish(back, Boolean(data));
  }
  if (
    intent === "payment" &&
    row.kind === "invoice" &&
    row.status === "issued"
  ) {
    const amount = moneyText.safeParse(input(form, "amount")),
      reference = input(form, "reference");
    if (!amount.success || !reference || reference.length > 100)
      redirect(back + "?notice=failed");
    const { data } = await db.rpc("record_payment", {
      invoice: row.id,
      amount: toCents(amount.data),
      ref: reference,
    });
    finish(back, Boolean(data));
  }
  if (intent === "email" && !["draft", "void"].includes(row.status)) {
    const { data: enquiry } = await db
      .from("enquiries")
      .select("full_name,email,reference")
      .eq("id", row.enquiry_id)
      .maybeSingle();
    if (!enquiry) redirect(back + "?notice=failed");
    const pdf = await makePdf(row, enquiry);
    const sent = await sendEmail(
      enquiry.email,
      "Smart Deals Global " + row.kind,
      "Please find your " + row.kind + " attached.",
      row.id + "-" + row.status,
      {
        filename: row.kind + ".pdf",
        content: Buffer.from(pdf).toString("base64"),
      },
    );
    finish(back, sent);
  }
  redirect(back + "?notice=failed");
}
