import { existsSync } from "node:fs";
import { join } from "node:path";
export function brandImage() {
  const registeredLogo = "/assets/smart-deals-logo.jpeg";
  return existsSync(join(process.cwd(), "public", registeredLogo))
    ? registeredLogo
    : undefined;
}
export function siteUrl() {
  // Canonicals and public guides must never depend on an incoming Host header.
  const url = new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://smartdealsglobal.org",
  );
  return new URL(url.origin);
}
