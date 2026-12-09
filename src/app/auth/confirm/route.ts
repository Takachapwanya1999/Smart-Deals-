import { NextResponse } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { sessionDb } from "@/lib/db";
export async function GET(request: Request) {
  const url = new URL(request.url);
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? url.origin;
  const db = await sessionDb(),
    token = url.searchParams.get("token_hash"),
    code = url.searchParams.get("code"),
    type = url.searchParams.get("type");
  if (
    db &&
    token &&
    type &&
    ["email", "signup", "recovery", "invite"].includes(type)
  ) {
    const { error } = await db.auth.verifyOtp({
      token_hash: token,
      type: type as EmailOtpType,
    });
    if (!error)
      return NextResponse.redirect(
        new URL(type === "recovery" ? "/portal/reset" : "/portal", base),
      );
  }
  if (db && code) {
    const { error } = await db.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/portal/reset", base));
  }
  return NextResponse.redirect(new URL("/portal?notice=auth-link", base));
}
