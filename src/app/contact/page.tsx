import { publicMetadata } from "@/lib/discovery";
import { EnquiryOptions } from "@/components/enquiry-options";
import { SocialLinks } from "@/components/social-links";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Mail,
  MapPin,
  Navigation,
  Smartphone,
  MessageCircle,
} from "lucide-react";
import { PageIntro } from "@/components/site";
import { EnquiryForm } from "@/components/enquiry-form";
import { readSettings, intakeAvailable } from "@/lib/db";
import { services } from "@/lib/catalogue";
import { officeAddress, officeLinks } from "@/lib/office";

export const metadata = publicMetadata(
  "/contact",
  "Contact Us",
  "Contact Smart Deals Global about relocation, travel, motor vehicles, logistics and international trade.",
);

export default async function Contact() {
  const settings = await readSettings();
  const online = intakeAvailable();
  const office = officeLinks(settings.address, settings.map);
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
            <a className="contact-detail text-link" href="#office">
              <MapPin size={18} aria-hidden="true" />
              <span>
                {settings.address}
                <br />
                View map and directions
              </span>
            </a>
            <SocialLinks settings={settings} />
            {settings.linkedin && (
              <div className="contact-social-links">
                <a href={settings.linkedin}>
                  LinkedIn <ArrowRight size={14} />
                </a>
              </div>
            )}
          </aside>
          <div className="contact-form-wrap">
            {online ? (
              <>
                <div className="contact-form-heading">
                  <h2>Tell us a little about your plans.</h2>
                  <p>All fields are required unless marked optional.</p>
                </div>
                <EnquiryForm initial="general" />
              </>
            ) : (
              <EnquiryOptions compact />
            )}
          </div>
        </div>
      </section>
      <section
        id="office"
        className="shell office-visit"
        aria-labelledby="office-title"
      >
        <div>
          <h2 id="office-title">Visit Smart Deals</h2>
          <address>
            {settings.address === officeAddress ? (
              <>
                <strong>Corporate 66 Office Park</strong>
                <br />
                269 Von Willich Avenue
                <br />
                Die Hoewes, Centurion, South Africa
              </>
            ) : (
              settings.address
            )}
          </address>
          <p>Visits are by appointment. Please contact us before travelling.</p>
          <div className="actions">
            <a
              className="button gold"
              href={office.directions}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Navigation size={17} aria-hidden="true" /> Get directions in
              Google Maps
            </a>
            {office.waze && (
              <a
                className="text-link"
                href={office.waze}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open in Waze <ArrowRight size={16} />
              </a>
            )}
            {office.location && (
              <a className="text-link" href={office.location}>
                View location
              </a>
            )}
          </div>
        </div>
        <iframe
          className="contact-map"
          title="Map to the Smart Deals office"
          src={office.embed}
          loading="lazy"
          width="100%"
          height="360"
          referrerPolicy="no-referrer"
          allowFullScreen
        />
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
