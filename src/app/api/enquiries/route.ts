import { createHmac } from "node:crypto";
import { intakeSchema } from "@/lib/intake";
import { serviceDb, sessionDb } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { BodyTooLarge, boundedBody } from "@/lib/request-body";
export async function POST(request: Request) {
  const db = serviceDb(),
    secret = process.env.INTAKE_RATE_SECRET;
  if (!db || !secret)
    return Response.json(
      { error: "Online enquiry intake is currently unavailable." },
      { status: 503 },
    );
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Invalid request format." }, { status: 415 });
  const origin = request.headers.get("origin");
  const allowed = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
    : new URL(request.url).origin;
  if (origin !== allowed)
    return Response.json({ error: "Invalid request origin." }, { status: 403 });
  let payload: unknown;
  try {
    payload = JSON.parse((await boundedBody(request, 18000)).toString("utf8"));
  } catch (error) {
    if (error instanceof BodyTooLarge)
      return Response.json({ error: "Enquiry is too large." }, { status: 413 });
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const validated = intakeSchema.safeParse(payload);
  if (!validated.success)
    return Response.json(
      { error: validated.error.issues[0].message },
      { status: 400 },
    );
  const { captcha, website, consent, ...details } = validated.data;
  const captchaSecret = process.env.TURNSTILE_SECRET_KEY;
  if (process.env.NODE_ENV === "production" && !captchaSecret)
    return Response.json(
      { error: "Enquiry verification is unavailable." },
      { status: 503 },
    );
  if (captchaSecret) {
    try {
      const result = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          body: new URLSearchParams({
            secret: captchaSecret,
            response: captcha ?? "",
          }),
          signal: AbortSignal.timeout(5000),
        },
      );
      const verification = await result.json();
      if (
        !verification.success ||
        verification.action !== "enquiry" ||
        verification.hostname !== new URL(allowed).hostname
      )
        return Response.json(
          { error: "Please complete the spam protection check and try again." },
          { status: 400 },
        );
    } catch {
      return Response.json(
        { error: "The verification service is temporarily unavailable." },
        { status: 503 },
      );
    }
  }
  const session = await sessionDb();
  const user = (await session?.auth.getUser())?.data.user;
  const userId =
    user?.email_confirmed_at &&
    user.email?.toLowerCase() === details.email.toLowerCase()
      ? user.id
      : null;
  const ipHeader = process.env.INTAKE_IP_HEADER;
  const ip = ipHeader
    ? request.headers.get(ipHeader)?.split(",")[0].trim()
    : undefined;
  const fingerprint = createHmac("sha256", secret)
    .update(ip || details.email.toLowerCase())
    .digest("hex");
  const { data, error } = await db
    .rpc("submit_enquiry", { payload: { ...details, userId }, fingerprint })
    .single<{ id: string; reference: string }>();
  if (error?.code === "PGRST116")
    return Response.json(
      { error: "Too many enquiries. Please try again later." },
      { status: 429 },
    );
  if (error || !data)
    return Response.json(
      { error: "Your enquiry could not be saved. Please try again." },
      { status: 503 },
    );
  const staff =
    process.env["ENQUIRY_EMAIL_" + details.division.toUpperCase()] ??
    process.env.ENQUIRY_EMAIL_GENERAL;
  const messages = [
    {
      audience: "client",
      to: details.email,
      subject: "Smart Deals Global enquiry " + data.reference,
      message:
        "Thank you for contacting Smart Deals Global. Your enquiry reference is " +
        data.reference +
        ".",
    },
    {
      audience: "staff",
      to: staff,
      subject: "New Smart Deals Global enquiry " + data.reference,
      message:
        "A new enquiry is available in the administration dashboard. Reference: " +
        data.reference,
    },
  ];
  await Promise.all(
    messages.map(async (mail) => {
      if (
        mail.to &&
        (await sendEmail(
          mail.to,
          mail.subject,
          mail.message,
          data.id + "-" + mail.audience,
        ))
      )
        await db
          .from("email_jobs")
          .update({ delivered_at: new Date().toISOString() })
          .eq("enquiry_id", data.id)
          .eq("audience", mail.audience);
    }),
  );
  return Response.json({ reference: data.reference }, { status: 201 });
}
