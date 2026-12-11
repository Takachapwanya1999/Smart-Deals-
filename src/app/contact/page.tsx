import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  Phone,
  MessageCircle,
} from "lucide-react";
import { PageIntro } from "@/components/site";
import { Intake } from "@/components/intake";
import { readSettings } from "@/lib/db";
import { services } from "@/lib/catalogue";

export const metadata = {
  title: "Contact Us",
  description:
    "Contact Smart Deals Global about relocation, travel, motor vehicles, logistics and international trade.",
  alternates: { canonical: "/contact" },
};

export default async function Contact() {
  const settings = await readSettings();
  const embed =
    settings.address &&
    /^https:\/\/www\.google\.com\/maps\/embed\?/.test(settings.map ?? "")
      ? settings.map
      : undefined;
  const channels = [
    ...(settings.email
      ? [
          {
            label: "Email",
            value: settings.email,
            href: `mailto:${settings.email}`,
            icon: Mail,
          },
        ]
      : []),
    ...(settings.phone
      ? [
          {
            label: "Telephone",
            value: settings.phone,
            href: `tel:${settings.phone}`,
            icon: Phone,
          },
        ]
      : []),
    ...(settings.whatsapp
      ? [
          {
            label: "WhatsApp Business",
            value: "Message us on WhatsApp",
            href: `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`,
            icon: MessageCircle,
          },
        ]
      : []),
  ];

  return (
    <>
      <PageIntro
        label="Contact Us"
        title="Let’s start with what you need."
        description="Choose a service division and share the main details in the enquiry form. If you are not sure where your request fits, select General enquiry."
      />
      <section className="section contact-section">
        <div className="shell contact-layout">
          <aside className="contact-sidebar">
            <h2>Pick the way that works for you.</h2>
            <p>
              The enquiry form is a good starting point. It helps route your
              request and asks for details related to the service you choose.
            </p>
            {channels.length > 0 ? (
              <div className="contact-channels">
                {channels.map(({ label, value, href, icon: Icon }) => (
                  <a href={href} key={label}>
                    <Icon size={19} aria-hidden="true" />
                    <span>
                      <small>{label}</small>
                      <strong>{value}</strong>
                    </span>
                    <ArrowRight size={16} />
                  </a>
                ))}
              </div>
            ) : (
              <div className="contact-channels-empty">
                <MessageCircle size={19} />
                <span>Use the enquiry form to send your request.</span>
              </div>
            )}
            {settings.hours && (
              <p className="contact-detail">
                <Clock3 size={17} />
                <span>{settings.hours}</span>
              </p>
            )}
            {settings.address && (
              <p className="contact-detail">
                <MapPin size={17} />
                <span>{settings.address}</span>
              </p>
            )}
            {settings.map && (
              <a className="text-link" href={settings.map}>
                View office location <ArrowRight size={15} />
              </a>
            )}
            {embed && (
              <iframe
                className="contact-map"
                title="Smart Deals Global office location"
                src={embed}
                loading="lazy"
                width="100%"
                height="260"
                referrerPolicy="no-referrer"
              />
            )}
            <div className="contact-social-links">
              {settings.linkedin && (
                <a href={settings.linkedin}>
                  LinkedIn <ArrowRight size={14} />
                </a>
              )}
              {settings.facebook && (
                <a href={settings.facebook}>
                  Facebook <ArrowRight size={14} />
                </a>
              )}
            </div>
          </aside>
          <div className="contact-form-wrap">
            <div className="contact-form-heading">
              <h2>Tell us a little about your plans.</h2>
              <p>
                Required fields are marked in the form. You do not need to share
                identity documents through this form.
              </p>
            </div>
            <Intake initial="general" />
          </div>
        </div>
      </section>
      <section className="section soft contact-service-links">
        <div className="shell">
          <div>
            <h2>Explore the service divisions.</h2>
          </div>
          <nav aria-label="Service divisions">
            {services.map((service) => (
              <Link key={service.id} href={`/services/${service.slug}`}>
                {service.name}
                <ArrowRight size={15} />
              </Link>
            ))}
          </nav>
        </div>
      </section>
    </>
  );
}
