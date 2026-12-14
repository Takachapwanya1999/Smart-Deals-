import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe2, ChevronDown, MessageCircle } from "lucide-react";
import { company, services } from "@/lib/catalogue";
import { serviceCardImages } from "@/lib/service-images";
import { readSettings } from "@/lib/db";
import { MobileMenu } from "@/components/mobile-menu";
const nav = [
  ["Vehicle Marketplace", "/vehicles"],
  ["Insights & Resources", "/insights"],
  ["About Us", "/about"],
  ["Contact Us", "/contact"],
];
function Logo({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      className={"brand " + (footer ? "footer-brand" : "")}
      href="/"
      aria-label="Smart Deals Global home"
    >
      <Image
        className="brand-logo"
        src="/assets/wordmark.webp"
        width={400}
        height={184}
        alt="Smart Deals Global"
        preload={!footer}
      />
      {!footer && (
        <Image
          className="brand-emblem"
          src="/assets/emblem.webp"
          width={256}
          height={176}
          alt=""
        />
      )}
    </Link>
  );
}
export async function Header() {
  const settings = await readSettings();
  return (
    <>
      <div className="topbar">
        <div className="shell">
          <span>
            <Globe2 size={14} /> {company.slogan}
          </span>
          <span>
            {settings.email && (
              <a href={"mailto:" + settings.email}>{settings.email}</a>
            )}
            <Link href="/track">Track a request</Link>
            <Link href="/portal">
              Client Portal <ArrowRight size={13} />
            </Link>
          </span>
        </div>
      </div>
      <header className="header">
        <div className="shell nav">
          <Logo />
          <nav aria-label="Main navigation" className="desktop-nav">
            <details>
              <summary>
                Services <ChevronDown size={13} />
              </summary>
              <div className="dropdown">
                <Link href="/services">All services</Link>
                {services.map((s) => (
                  <Link key={s.id} href={"/services/" + s.slug}>
                    {s.name}
                  </Link>
                ))}
              </div>
            </details>
            {nav.map(([name, href]) => (
              <Link key={href} href={href}>
                {name}
              </Link>
            ))}
          </nav>
          <Link href="/quote" className="button gold nav-quote">
            Start an enquiry <ArrowRight size={16} />
          </Link>
          <MobileMenu
            links={[
              { label: "Services", href: "/services" },
              ...nav.map(([label, href]) => ({ label, href })),
            ]}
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
        </div>
        <div>
          <h2>Our divisions</h2>
          {services.map((s) => (
            <Link key={s.id} href={"/services/" + s.slug}>
              {s.name}
            </Link>
          ))}
        </div>
        <div>
          <h2>Smart Deals Global</h2>
          {nav.map(([name, href]) => (
            <Link key={href} href={href}>
              {name}
            </Link>
          ))}
          <Link href="/track">Track a request</Link>
          <Link href="/portal">Client Portal</Link>
        </div>
        <div>
          <h2>Start a conversation</h2>
          <Link href="/quote">Start an enquiry</Link>
          {settings.email && (
            <a href={"mailto:" + settings.email}>{settings.email}</a>
          )}
          {settings.phone && (
            <a href={"tel:" + settings.phone}>{settings.phone}</a>
          )}
        </div>
      </div>
      <div className="shell footer-bottom">
        © {new Date().getFullYear()} {company.name}
        <nav aria-label="Resources and policies">
          <Link href="/insights">Resources</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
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
            <Link href={"/services/" + s.slug} prefetch={false}>
              Explore service<span className="sr-only">: {s.name}</span>{" "}
              <ArrowRight size={15} />
            </Link>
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
