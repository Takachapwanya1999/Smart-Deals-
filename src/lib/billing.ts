import { z } from "zod";
export const moneyText = z
  .string()
  .regex(
    /^\d{1,9}(\.\d{1,2})?$/,
    "Use a non-negative amount with at most two decimal places.",
  );
export function toCents(value: string) {
  const [whole, fraction = ""] = value.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}
export const billingKind = z.enum(["quotation", "invoice"]);
export const isoCurrency = z.string().regex(/^[A-Z]{3}$/);
export function parseLines(text: string) {
  const lines = text
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line) => {
      const separator = line.lastIndexOf("|"),
        description = line.slice(0, separator).trim(),
        value = line.slice(separator + 1).trim();
      if (
        separator < 1 ||
        !description ||
        description.length > 160 ||
        !moneyText.safeParse(value).success
      )
        throw new Error("Use one description | amount per line.");
      return { description, cents: toCents(value) };
    });
  if (!lines.length || lines.length > 50) throw new Error("Enter 1–50 items.");
  return lines;
}
