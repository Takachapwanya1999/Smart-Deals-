import { intakeAvailable, readSettings } from "@/lib/db";
import { publicDirectory } from "@/lib/public-directory";
import { fullGuide, textGuide } from "@/lib/site-guide";

export async function GET() {
  const [entries, settings] = await Promise.all([
    publicDirectory(),
    readSettings(),
  ]);
  return textGuide(
    fullGuide(entries, settings, intakeAvailable()),
    "/llms-full.txt",
  );
}
