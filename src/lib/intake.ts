import { z } from "zod";
import { services } from "./catalogue";
const required = z.string().trim().min(1).max(180);
export const intakeSchema = z
  .object({
    fullName: required,
    email: z.email().max(254),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d ().-]{6,30}$/),
    country: required,
    division: z
      .string()
      .refine((v) => v === "general" || services.some((s) => s.id === v)),
    method: z.enum(["Email", "Telephone", "WhatsApp"]),
    consent: z.literal(true),
    notes: z.string().trim().max(3000),
    details: z.record(z.string(), z.string().trim().max(600)),
    website: z.literal("").optional(),
    captcha: z.string().max(4096).optional(),
  })
  .superRefine((data, ctx) => {
    const fields = services.find((s) => s.id === data.division)?.fields ?? [];
    for (const field of fields) {
      const value = data.details[field.name];
      const valid = !value
        ? field.optional
        : field.options
          ? field.options.includes(value)
          : field.type === "date"
            ? z.iso.date().safeParse(value).success
            : field.type === "number"
              ? /^\d+(\.\d+)?$/.test(value) &&
                Number(value) > 0 &&
                Number(value) <= 100000000 &&
                (field.name !== "travellers" || Number.isInteger(Number(value)))
              : true;
      if (!valid)
        ctx.addIssue({
          code: "custom",
          path: ["details", field.name],
          message: "Enter a valid " + field.label.toLowerCase() + ".",
        });
    }
    if (
      Object.keys(data.details).some(
        (key) => !fields.some((field) => field.name === key),
      )
    )
      ctx.addIssue({
        code: "custom",
        path: ["details"],
        message: "Unexpected service field.",
      });
    if (
      data.division === "travel" &&
      data.details.returnDate &&
      data.details.returnDate < data.details.departure
    )
      ctx.addIssue({
        code: "custom",
        path: ["details", "returnDate"],
        message: "Return date must follow departure.",
      });
  });
