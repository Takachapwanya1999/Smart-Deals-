import Link from "next/link";
import { ArrowRight, Mail, MessageCircle, Phone } from "lucide-react";
import { services } from "@/lib/catalogue";
import { readSettings } from "@/lib/db";

// No personal fields or tracking scripts if submission is unavailable.
export async function EnquiryOptions({
  division,
  vehicle,
  compact = false,
}: {
  division?: string;
  vehicle?: string;
  compact?: boolean;
}) {
  const selected = services.find((s) => s.id === division);
  const { email, whatsapp, phone } = await readSettings();
  const topic = selected?.name ?? "General enquiry";
  const message =
    "Hello Smart Deals Global, I would like to discuss " +
    (selected?.name ?? "a service enquiry") +
    ".";
  return (
    <div className="panel enquiry-options">
      <h2>{selected?.name ?? "Prepare your enquiry"}</h2>
      <p>
        Online submissions are temporarily unavailable.{" "}
        {email || phone || whatsapp
          ? "Contact the team directly using the details on this page."
          : "Use the preparation guides and return later to submit your request."}
      </p>
      {!compact && (email || phone || whatsapp) && (
        <div className="actions">
          {email && (
            <a
              className="button blue"
              href={"mailto:" + email + "?subject=" + encodeURIComponent(topic)}
            >
              <Mail size={17} /> {email}
            </a>
          )}
          {whatsapp && (
            <a
              className="button outline"
              href={
                "https://wa.me/" +
                whatsapp.replace(/\D/g, "") +
                "?text=" +
                encodeURIComponent(message)
              }
            >
              <MessageCircle size={17} /> WhatsApp
            </a>
          )}
          {phone && (
            <a className="button outline" href={"tel:" + phone}>
              <Phone size={17} /> {phone}
            </a>
          )}
        </div>
      )}
      {selected ? (
        <>
          <h3>What to have ready</h3>
          <ul>
            {selected.fields.map((field) => (
              <li key={field.name}>
                {field.label}
                {field.name === "vehicle" && vehicle ? " · " + vehicle : ""}
              </li>
            ))}
          </ul>
          <Link href={"/insights#" + selected.id} className="text-link">
            Read the guide <ArrowRight size={16} />
          </Link>
          <Link href="/quote" className="text-link">
            Choose another service
          </Link>
        </>
      ) : (
        <>
          <h3>Choose a service for a checklist</h3>
          <nav aria-label="Enquiry checklists">
            {services.map((s) => (
              <Link key={s.id} href={"/quote?division=" + s.id}>
                {s.name} <ArrowRight size={16} />
              </Link>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}
