"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { sessionDb } from "@/lib/db";
const emailSchema = z.email().max(254);
const passwordSchema = z.string().min(12).max(72);
export async function authenticate(form: FormData) {
  const db = await sessionDb();
  if (!db) redirect("/portal?notice=unavailable");
  const email = emailSchema.safeParse(form.get("email")),
    password = String(form.get("password") ?? ""),
    action = form.get("intent");
  if (!email.success) redirect("/portal?notice=invalid");
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : undefined);
  if (action === "reset") {
    if (!base) redirect("/portal?notice=unavailable");
    await db.auth.resetPasswordForEmail(email.data, {
      redirectTo: new URL("/auth/confirm", base).href,
    });
    redirect("/portal?notice=reset");
  }
  if (!passwordSchema.safeParse(password).success)
    redirect("/portal?notice=invalid");
  if (action === "signup") {
    if (!base) redirect("/portal?notice=unavailable");
    const { error } = await db.auth.signUp({
      email: email.data,
      password,
      options: { emailRedirectTo: new URL("/auth/confirm", base).href },
    });
    if (error) redirect("/portal?notice=signup-error");
    redirect("/portal?notice=signup");
  }
  const { error } = await db.auth.signInWithPassword({
    email: email.data,
    password,
  });
  if (error) redirect("/portal?notice=invalid");
  redirect("/portal");
}
export async function signOut() {
  await (await sessionDb())?.auth.signOut();
  redirect("/portal");
}
export async function resetPassword(form: FormData) {
  const db = await sessionDb(),
    password = passwordSchema.safeParse(form.get("password"));
  if (!db || !password.success) redirect("/portal/reset?notice=invalid");
  const { error } = await db.auth.updateUser({ password: password.data });
  redirect(error ? "/portal/reset?notice=invalid" : "/portal?notice=password");
}
export async function claim(form: FormData) {
  const db = await sessionDb(),
    ref = String(form.get("reference") ?? "")
      .trim()
      .toUpperCase();
  const back = form.get("tracking") === "yes" ? "/track" : "/portal";
  if (!db || !/^SDG-[A-F0-9]{24}$/.test(ref))
    redirect(back + "?notice=claim-error");
  const { data } = await db.rpc("claim_enquiry", { ref });
  redirect(data ? back + "?notice=claimed" : back + "?notice=claim-error");
}
export async function saveProfile(form: FormData) {
  const db = await sessionDb(),
    user = (await db?.auth.getUser())?.data.user;
  const full_name = String(form.get("name") ?? "").trim(),
    phone = String(form.get("phone") ?? "").trim();
  if (!db || !user || !full_name || full_name.length > 160 || phone.length > 32)
    redirect("/portal?notice=invalid");
  const { error } = await db
    .from("profiles")
    .upsert({ user_id: user.id, full_name, phone });
  redirect(error ? "/portal?notice=invalid" : "/portal?notice=profile");
}
export async function sendMessage(form: FormData) {
  const db = await sessionDb(),
    id = z.uuid().safeParse(form.get("id")),
    body = String(form.get("body") ?? "").trim();
  const fromAdmin = form.get("scope") === "admin";
  const back = fromAdmin ? "/admin/enquiries/" : "/portal/requests/";
  if (!db || !id.success || !body || body.length > 3000)
    redirect(fromAdmin ? "/admin?notice=invalid" : "/portal?notice=invalid");
  const { error } = await db
    .from("messages")
    .insert({ enquiry_id: id.data, body });
  revalidatePath(back + id.data);
  redirect(
    back + id.data + (error ? "?notice=message-error" : "?notice=message-sent"),
  );
}
export async function decide(form: FormData) {
  const db = await sessionDb(),
    id = z.uuid().safeParse(form.get("id")),
    request = z.uuid().safeParse(form.get("request")),
    decision = z.enum(["accepted", "declined"]).safeParse(form.get("decision"));
  if (!db || !id.success || !request.success || !decision.success)
    redirect("/portal?notice=invalid");
  const { data } = await db.rpc("decide_quote", {
    quote_id: id.data,
    decision: decision.data,
  });
  redirect(
    "/portal/requests/" +
      request.data +
      "?notice=" +
      (data ? "quote-updated" : "quote-error"),
  );
}
