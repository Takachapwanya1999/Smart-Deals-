import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  CarFront,
  Globe2,
  Plane,
  Ship,
  ChevronDown,
  MessageCircle,
} from "lucide-react";
import { company, services } from "@/lib/catalogue";
import { serviceCardImages } from "@/lib/service-images";
import { brandImage } from "@/lib/brand";
import { readSettings } from "@/lib/db";
import { MobileMenu } from "@/components/mobile-menu";
const icons = [Globe2, Plane, CarFront, Ship, BriefcaseBusiness];
const nav = [
  ["About Us", "/about"],
  ["Vehicle Marketplace", "/vehicles"],
  ["Track Your Request", "/track"],
  ["Insights & Resources", "/insights"],
  ["Contact Us", "/contact"],
];
function Logo({ footer = false }: { footer?: boolean }) {
  const image = brandImage();
  return (
    <Link
      className={"brand " + (footer ? "footer-brand" : "")}
      href="/"
      aria-label="Smart Deals Global home"
    >
      {image ? (
        <>
          {footer ? (
            <Image src={image} width={144} height={96} alt="" />
          ) : (
            <>
              <Image
                className="brand-wordmark"
                src="/assets/wordmark.webp"
                width={108}
                height={59}
                alt=""
              />
              <Image
                className="brand-emblem"
                src="/assets/emblem.webp"
                width={48}
                height={28}
                alt=""
              />
            </>
          )}
        </>
      ) : (
        <span>
          <b>SMART DEALS</b>
          <small>GLOBAL (PTY) LTD</small>
        </span>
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
            <Link href="/">Home</Link>
            <Link href="/about">About Us</Link>
            <details>
              <summary>
                Our Services <ChevronDown size={13} />
              </summary>
              <div className="dropdown">
                {services.map((s) => (
                  <Link key={s.id} href={"/services/" + s.slug}>
                    {s.name}
                  </Link>
                ))}
              </div>
            </details>
            {nav.slice(1).map(([name, href]) => (
              <Link key={href} href={href}>
                {name}
              </Link>
            ))}
          </nav>
          <Link href="/quote" className="button gold nav-quote">
            Request a Quote <ArrowRight size={16} />
          </Link>
          <MobileMenu
            links={[
              { label: "Home", href: "/" },
              ...nav.map(([label, href]) => ({ label, href })),
              ...services.map((s) => ({
                label: s.name,
                href: "/services/" + s.slug,
              })),
              { label: "Client Portal", href: "/portal" },
              { label: "Request a Quote", href: "/quote" },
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
          <Link href="/portal">Client Portal</Link>
        </div>
        <div>
          <h2>Start a conversation</h2>
          <Link href="/quote">Request a quote</Link>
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
        <Link href="/insights">Resources & policies</Link>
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
      {services.map((s, i) => {
        const Icon = icons[i];
        return (
          <article key={s.id} className="service-card">
            <div className="card-image">
              <Image
                {...serviceCardImages[s.id]}
                fill
                sizes="(max-width: 650px) 46vw, (max-width: 900px) 30vw, (max-width: 1415px) 18vw, 250px"
              />
            </div>
            <div className="card-content">
              <div className="card-icon">
                <Icon size={22} />
              </div>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <Link href={"/services/" + s.slug} prefetch={false}>
                Learn more<span className="sr-only"> about {s.name}</span>{" "}
                <ArrowRight size={15} />
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
export function PageIntro({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="page-intro">
      <div className="shell">
        <div className="eyebrow">{label}</div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </section>
  );
}
