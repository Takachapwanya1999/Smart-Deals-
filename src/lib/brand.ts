import { existsSync } from "node:fs";
import { join } from "node:path";
export function brandImage() {
  const registeredLogo = "/assets/smart-deals-logo.jpeg";
  return existsSync(join(process.cwd(), "public", registeredLogo))
    ? registeredLogo
    : undefined;
}
export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined;
}
