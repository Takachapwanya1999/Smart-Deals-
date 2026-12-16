import { NextResponse, type NextRequest } from "next/server";
import { createSessionClient, supabaseConfig } from "@/lib/supabase";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const settings = supabaseConfig();
  if (!settings) return response;

  const db = createSessionClient(settings, {
    getAll: () => request.cookies.getAll(),
    setAll(values, headers) {
      values.forEach(({ name, value }) => request.cookies.set(name, value));
      const updated = NextResponse.next({ request });
      response.cookies
        .getAll()
        .forEach((cookie) => updated.cookies.set(cookie));
      values.forEach(({ name, value, options }) =>
        updated.cookies.set(name, value, options),
      );
      Object.entries(headers).forEach(([name, value]) =>
        updated.headers.set(name, value),
      );
      response = updated;
    },
  });
  await db.auth.getUser();
  return response;
}
export const config = {
  matcher: [
    "/portal/:path*",
    "/quote",
    "/contact",
    "/admin/:path*",
    "/track",
    "/api/enquiries",
    "/api/documents/:path*",
    "/api/billing/:path*",
    "/api/reports/:path*",
  ],
};
