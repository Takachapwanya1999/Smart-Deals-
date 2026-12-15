import { publicMetadata } from "@/lib/discovery";
import { EnquiryOptions } from "@/components/enquiry-options";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  Smartphone,
  MessageCircle,
} from "lucide-react";
import { PageIntro } from "@/components/site";
import { Intake } from "@/components/intake";
import { readSettings, intakeAvailable } from "@/lib/db";
import { services } from "@/lib/catalogue";

export const metadata = publicMetadata(
  "/contact",
  "Contact Us",
  "Contact Smart Deals Global about relocation, travel, motor vehicles, logistics and international trade.",
);

export default async function Contact() {
  const settings = await readSettings();
  const online = intakeAvailable();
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
            label: "Mobile",
            value: settings.phone,
            href: `tel:${settings.phone}`,
            icon: Smartphone,
          },
        ]
      : []),
    ...(settings.whatsapp
      ? [
          {
            label: "WhatsApp",
            value: settings.whatsapp,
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
        title="Contact Smart Deals Global"
        description="Get help with relocation, travel, vehicles, logistics or international trade."
      />
      <section className="section contact-section">
        <div className="shell contact-layout">
          <aside className="contact-sidebar">
            <h2>{channels.length ? "Contact details" : "Before you start"}</h2>
            <p>
              Keep identity documents and financial details private. Only share
              them through a verified, secure channel.
            </p>
            {channels.length > 0 && (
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
              {settings.tiktok && (
                <a href={settings.tiktok}>
                  TikTok <ArrowRight size={14} />
                </a>
              )}
            </div>
          </aside>
          <div className="contact-form-wrap">
            {online ? (
              <>
                <div className="contact-form-heading">
                  <h2>Tell us a little about your plans.</h2>
                  <p>All fields are required unless marked optional.</p>
                </div>
                <Intake initial="general" />
              </>
            ) : (
              <EnquiryOptions compact />
            )}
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
