import "server-only";
import { officeAddress } from "./office";
import { socialProfiles } from "./social";
import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { canAcceptEnquiries } from "./enquiry-availability";
import { cache } from "react";
import { cookies } from "next/headers";
import { createSessionClient, supabaseConfig } from "./supabase";

export const configured = () => Boolean(supabaseConfig());
export function publicDb() {
  const config = supabaseConfig();
  if (!config) return null;
  return createClient(config.url, config.key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const deadline = AbortSignal.timeout(4500);
        return fetch(input, {
          ...init,
          cache: "no-store",
          signal: init?.signal
            ? AbortSignal.any([init.signal, deadline])
            : deadline,
        });
      },
    },
  });
}
export async function sessionDb() {
  const config = supabaseConfig();
  if (!config) return null;
  const jar = await cookies();
  return createSessionClient(config, {
    getAll: () => jar.getAll(),
    setAll: (values) => {
      try {
        values.forEach(({ name, value, options }) =>
          jar.set(name, value, options),
        );
      } catch {
        /* Server Components cannot set response cookies. */
      }
    },
  });
}
export function turnstileSiteKey() {
  return (
    process.env.TURNSTILE_SITE_KEY || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY
  );
}

export function intakeAvailable() {
  return canAcceptEnquiries({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    serviceKey: process.env.SUPABASE_SECRET_KEY,
    rateSecret: process.env.INTAKE_RATE_SECRET,
    siteKey: turnstileSiteKey(),
    captchaSecret: process.env.TURNSTILE_SECRET_KEY,
    production: process.env.NODE_ENV === "production",
  });
}

export function serviceDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  return url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null;
}
export type Vehicle = {
  id: string;
  make: string;
  model: string;
  year: number;
  mileage: number;
  fuel: string;
  transmission: string;
  condition: string;
  origin: string;
  price: number;
  currency: string;
  availability: string;
  specifications: string;
  images: string[];
  published: boolean;
};
export const currency = (amount: number, code = "ZAR") =>
  new Intl.NumberFormat("en-ZA", { style: "currency", currency: code }).format(
    amount,
  );
export type VehicleSummary = Pick<
  Vehicle,
  | "id"
  | "make"
  | "model"
  | "year"
  | "images"
  | "mileage"
  | "transmission"
  | "availability"
  | "price"
  | "currency"
>;

export async function listVehicles(
  limit = 30,
  filter: Record<string, string> = {},
) {
  const db = publicDb();
  if (!db) return [];
  let query = db
    .from("vehicles")
    .select(
      "id,make,model,year,images,mileage,transmission,availability,price,currency",
    )
    .eq("published", true);
  for (const key of ["make", "model"] as const)
    if (filter[key])
      query = query.ilike(
        key,
        "%" + filter[key].slice(0, 60).replace(/[%_\\]/g, "") + "%",
      );
  if (filter.q) {
    const term = filter.q
      .slice(0, 60)
      .replace(/[%_\\,.():]/g, "")
      .trim();
    if (term) {
      const match = `%${term}%`;
      query = query.or(
        `make.ilike.${match},model.ilike.${match},specifications.ilike.${match}`,
      );
    }
  }
  if (filter.fuel)
    query = query.ilike(
      "fuel",
      "%" + filter.fuel.slice(0, 40).replace(/[%_\\]/g, "") + "%",
    );
  for (const key of ["transmission", "availability"] as const)
    if (filter[key]) query = query.eq(key, filter[key].slice(0, 40));
  if (/^\d{4}$/.test(filter.year ?? ""))
    query = query.eq("year", Number(filter.year));
  if (/^\d{1,10}$/.test(filter.price ?? ""))
    query = query
      .eq("currency", filter.currency || "ZAR")
      .lte("price", Number(filter.price));
  if (/^\d{1,7}$/.test(filter.mileage ?? ""))
    query = query.lte("mileage", Number(filter.mileage));
  if (filter.exclude) query = query.neq("id", filter.exclude);
  if (/^\d{1,5}$/.test(filter.page ?? "")) {
    const start = (Math.max(1, Number(filter.page)) - 1) * limit;
    query = query.range(start, start + limit - 1);
  }
  const { data, error, status } = await query
    .order("created_at", { ascending: false })
    .order("id")
    .limit(limit);
  if (error) {
    console.error("Vehicle inventory query failed", {
      status,
      code: error.code || (status === 0 ? "NETWORK_ERROR" : "UNKNOWN"),
    });
    return null;
  }
  return (data ?? []) as VehicleSummary[];
}
export const readSettings = cache(async () => {
  // Dokploy injects optional public contact details at runtime.
  await connection();
  const db = publicDb();
  const result = await db
    ?.from("settings")
    .select("key,value")
    .in("key", [
      "email",
      "phone",
      "whatsapp",
      "address",
      "hours",
      "map",
      "linkedin",
      ...socialProfiles.map(({ key }) => key),
    ]);
  const data = result?.data;
  const settings = Object.fromEntries(
    (data ?? []).map((row) => [row.key, row.value]),
  ) as Record<string, string>;
  const email = process.env.PUBLIC_CONTACT_EMAIL?.trim();
  settings.address = settings.address?.trim() || officeAddress;
  const whatsapp = process.env.PUBLIC_CONTACT_WHATSAPP?.replace(/\D/g, "");
  if (!settings.email?.trim())
    settings.email =
      email && /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(email)
        ? email
        : "smartdealsglobal55@gmail.com";
  if (!settings.whatsapp?.trim())
    settings.whatsapp =
      whatsapp && /^[1-9]\d{6,14}$/.test(whatsapp)
        ? "+" + whatsapp
        : "+27818480896";
  for (const { key, url } of socialProfiles) {
    if (!settings[key]?.trim()) settings[key] = url;
  }
  return settings;
});
