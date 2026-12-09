import { PageIntro } from "@/components/site";
import { Intake } from "@/components/intake";
import { readSettings } from "@/lib/db";
export const metadata = {
  title: "Contact Us",
  description:
    "Contact Smart Deals Global about immigration, travel, vehicles, logistics or international trade.",
  alternates: { canonical: "/contact" },
};
export default async function Contact() {
  const s = await readSettings();
  const embed =
    s.address && /^https:\/\/www\.google\.com\/maps\/embed\?/.test(s.map ?? "")
      ? s.map
      : undefined;
  return (
    <>
      <PageIntro label="Contact Us" title="Let’s talk about your next move." />
      <section className="section">
        <div className="shell split" style={{ alignItems: "start" }}>
          <div className="stack">
            <h2>Get in touch</h2>
            <p>Choose a business division or submit a general enquiry.</p>
            {s.email && (
              <a className="text-link" href={"mailto:" + s.email}>
                {s.email}
              </a>
            )}
            {s.phone && (
              <a className="text-link" href={"tel:" + s.phone}>
                {s.phone}
              </a>
            )}
            {s.whatsapp && (
              <a
                className="text-link"
                href={"https://wa.me/" + s.whatsapp.replace(/\D/g, "")}
              >
                WhatsApp Business →
              </a>
            )}
            {s.hours && <p>{s.hours}</p>}
            {s.address && <address>{s.address}</address>}
            {s.map && (
              <a className="text-link" href={s.map}>
                View office on Google Maps →
              </a>
            )}
            {embed && (
              <iframe
                title="Smart Deals Global office location"
                src={embed}
                loading="lazy"
                width="100%"
                height="280"
                referrerPolicy="no-referrer"
              />
            )}
            {s.linkedin && (
              <a className="text-link" href={s.linkedin}>
                LinkedIn →
              </a>
            )}
            {s.facebook && (
              <a className="text-link" href={s.facebook}>
                Facebook →
              </a>
            )}
          </div>
          <Intake initial="general" />
        </div>
      </section>
    </>
  );
}
