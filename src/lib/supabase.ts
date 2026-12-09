import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";

export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export function createSessionClient(
  config: NonNullable<ReturnType<typeof supabaseConfig>>,
  cookies: CookieMethodsServer,
) {
  return createServerClient(config.url, config.key, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
    },
    cookies,
  });
}
