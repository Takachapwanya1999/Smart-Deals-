import { shortGuide, textGuide } from "@/lib/site-guide";

export function GET() {
  return textGuide(shortGuide(), "/llms.txt");
}
