import { existsSync } from "node:fs";
import { join } from "node:path";
export function brandImage() {
  return ["png", "jpg", "jpeg", "webp"]
    .map((ext) => "/assets/smart-deals-logo." + ext)
    .find((path) => existsSync(join(process.cwd(), "public", path)));
}
export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : undefined;
}
