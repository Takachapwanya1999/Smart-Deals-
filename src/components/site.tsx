import { BrowseLink } from "@/components/browse-link";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, MessageCircle } from "lucide-react";
import { company, services } from "@/lib/catalogue";
import { serviceCardImages } from "@/lib/service-images";
import { configured, readSettings } from "@/lib/db";
import { Navigation } from "@/components/mobile-menu";
import { SocialLinks } from "@/components/social-links";
import { officeLinks } from "@/lib/office";
const nav = [
  ["Vehicles", "/vehicles"],
  ["Guides", "/insights"],
  ["About", "/about"],
  ["Contact", "/contact"],
];
function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      className={"brand " + (footer ? "footer-brand" : "")}
      href="/"
      aria-label="Smart Deals Global home"
    >
      <picture>
        {!footer && (
          <source media="(max-width: 650px)" srcSet="/assets/emblem.webp" />
        )}
        <img
          className="brand-logo"
          src="/assets/wordmark.webp"
          width={400}
          height={184}
          alt="Smart Deals Global"
          loading={footer ? "lazy" : "eager"}
        />
      </picture>
    </Link>
  );
}
export function Header() {
  return (
    <>
      <div className="topbar">
        <div className="shell">
          <span>
            <Globe2 size={14} /> {company.slogan}
          </span>
          <span>
            {configured() ? (
              <>
                <Link prefetch={false} href="/track">
                  Track a request
                </Link>
                <Link prefetch={false} href="/portal">
                  Client Portal <ArrowRight size={13} />
                </Link>
              </>
            ) : (
              <Link href="/contact">
                Contact the team <ArrowRight size={13} />
              </Link>
            )}
          </span>
        </div>
      </div>
      <header className="header">
        <div className="shell nav">
          <Logo />
          <Navigation
            links={nav}
            divisions={services.map((s) => [s.name, "/services/" + s.slug])}
            accounts={configured()}
          />
        </div>
      </header>
    </>
  );
}
export async function Footer() {
  const settings = await readSettings();
  const whatsapp = settings.whatsapp?.replace(/\D/g, "");
  return (
    <footer>
      <div className="shell footer-grid">
        <div>
          <Logo footer />
          <p>{company.slogan}</p>
          <a
            href={officeLinks(settings.address).directions}
            className="footer-office"
            target="_blank"
            rel="noopener noreferrer"
          >
            {settings.address}
            <strong>
              View map and directions <ArrowRight size={15} />
            </strong>
          </a>
        </div>
        <div>
          <h2>Our divisions</h2>
          {services.map((s) => (
            <BrowseLink key={s.id} href={"/services/" + s.slug}>
              {s.name}
            </BrowseLink>
          ))}
        </div>
        <div>
          <h2>Smart Deals Global</h2>
          {nav.map(([name, href]) => (
            <BrowseLink key={href} href={href}>
              {name}
            </BrowseLink>
          ))}
          {configured() && (
            <>
              <BrowseLink href="/track">Track a request</BrowseLink>
              <BrowseLink href="/portal">Client Portal</BrowseLink>
            </>
          )}
        </div>
        <div>
          <h2>Start a conversation</h2>
          <BrowseLink href="/quote">Start an enquiry</BrowseLink>
          {settings.email && (
            <a href={"mailto:" + settings.email}>{settings.email}</a>
          )}
          {settings.phone && (
            <a href={"tel:" + settings.phone}>{settings.phone}</a>
          )}
          {whatsapp && (
            <a href={"https://wa.me/" + whatsapp}>
              WhatsApp {settings.whatsapp}
            </a>
          )}
          <SocialLinks settings={settings} />
        </div>
      </div>
      <div className="shell footer-bottom">
        © {new Date().getFullYear()} {company.name}
        <nav aria-label="Resources and policies">
          <BrowseLink href="/insights">Resources</BrowseLink>
          <a href="/llms-full.txt">Site guide (text)</a>
          <BrowseLink href="/privacy-policy">Privacy Policy</BrowseLink>
        </nav>
      </div>
      {whatsapp && (
        <a
          className="whatsapp"
          href={"https://wa.me/" + whatsapp}
          aria-label="Contact Smart Deals on WhatsApp"
        >
          <MessageCircle />
        </a>
      )}
    </footer>
  );
}
export function ServiceCards() {
  return (
    <div className="cards">
      {services.map((s) => (
        <article key={s.id} className="service-card">
          <div className="card-image">
            <Image
              {...serviceCardImages[s.id]}
              fill
              sizes="(max-width: 650px) 46vw, (max-width: 900px) 30vw, (max-width: 1415px) 18vw, 250px"
            />
          </div>
          <div className="card-content">
            <h3>{s.name}</h3>
            <p>{s.description}</p>
            <BrowseLink href={"/services/" + s.slug}>
              Explore service<span className="sr-only">: {s.name}</span>{" "}
              <ArrowRight size={15} />
            </BrowseLink>
          </div>
        </article>
      ))}
    </div>
  );
}
export function PageIntro({
  title,
  description,
}: {
  label?: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="page-intro">
      <div className="shell">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}
