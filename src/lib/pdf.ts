import "server-only";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brandImage } from "@/lib/brand";
type Bill = {
  id: string;
  kind: string;
  status: string;
  currency: string;
  lines: { description: string; cents: number }[];
  total_cents: number;
  discount_cents: number;
  created_at: string;
  issued_at?: string | null;
};
type Enquiry = { full_name: string; reference: string };
export async function makePdf(
  bill: Bill,
  enquiry: Enquiry,
  payment?: { reference: string; cents: number; created_at: string },
  paid = 0,
) {
  const pdf = await PDFDocument.create(),
    font = await pdf.embedFont(StandardFonts.Helvetica),
    bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const navy = rgb(0.027, 0.114, 0.286),
    money = (cents: number) => bill.currency + " " + (cents / 100).toFixed(2);
  let page = pdf.addPage([595, 842]),
    y = 770;
  const text = (value: string, size = 11, strong = false, x = 45) => {
    if (y < 65) {
      page = pdf.addPage([595, 842]);
      y = 790;
    }
    const face = strong ? bold : font;
    const safe = [...value]
      .map((char) => {
        try {
          face.encodeText(char);
          return char;
        } catch {
          return "?";
        }
      })
      .join("");
    page.drawText(safe, { x, y, size, font: face, color: navy });
    y -= size + 9;
  };
  const image = brandImage();
  if (image && /\.(jpe?g|png)$/.test(image)) {
    const bytes = await readFile(join(process.cwd(), "public", image));
    const logo = image.endsWith(".png")
      ? await pdf.embedPng(bytes)
      : await pdf.embedJpg(bytes);
    const size = logo.scaleToFit(125, 80);
    page.drawImage(logo, { x: 425, y: 740, ...size });
  }
  text("Smart Deals Global (Pty) Ltd", 20, true);
  text(
    (payment
      ? "Payment receipt"
      : bill.kind === "quotation"
        ? "Quotation"
        : "Invoice") +
      " · " +
      (payment ? "Recorded" : bill.status),
    16,
    true,
  );
  text("Document: " + bill.id.toUpperCase());
  text("Enquiry: " + enquiry.reference);
  text("Client: " + enquiry.full_name);
  text(
    (payment
      ? "Payment recorded: "
      : bill.issued_at
        ? "Issued: "
        : "Created: ") +
      new Date(payment?.created_at ?? bill.issued_at ?? bill.created_at)
        .toISOString()
        .slice(0, 10),
  );
  y -= 18;
  if (payment) {
    text("Payment reference: " + payment.reference);
    text("Amount received: " + money(payment.cents), 14, true);
  } else {
    for (const line of bill.lines) {
      const chunks = line.description.match(/.{1,70}(\s|$)|.{1,70}/gu) ?? [];
      chunks.forEach((chunk, index) =>
        text(
          (index ? "  " : "") +
            chunk +
            (index === chunks.length - 1 ? "   " + money(line.cents) : ""),
        ),
      );
    }
    y -= 10;
    if (bill.discount_cents) text("Discount: " + money(bill.discount_cents));
    text("Total: " + money(bill.total_cents), 15, true);
    if (bill.kind === "invoice") {
      text("Payments recorded: " + money(paid));
      text(
        "Outstanding: " + money(Math.max(0, bill.total_cents - paid)),
        12,
        true,
      );
    }
  }
  return pdf.save();
}
