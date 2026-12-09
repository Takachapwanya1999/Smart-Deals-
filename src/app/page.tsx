import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowRight,
  ArrowDown,
  CircleCheck,
  Globe2,
  Network,
  Headphones,
  MessageSquare,
  ShieldCheck,
  Fingerprint,
} from "lucide-react";
import { ServiceCards } from "@/components/site";
import { company, services } from "@/lib/catalogue";
import { siteUrl } from "@/lib/brand";
import { VehicleCards } from "@/components/vehicles";
import { configured, listVehicles } from "@/lib/db";
import { WorldMap } from "@/components/world-map";
export const metadata = { alternates: { canonical: "/" } };
const benefits = [
  ["Integrated business solutions", Network],
  ["Personalised client assistance", Fingerprint],
  ["Transparent service processes", ShieldCheck],
  ["Professional communication", MessageSquare],
  ["International business focus", Globe2],
  ["Dedicated client support", Headphones],
] as const;
const steps = [
  "Submit your enquiry",
  "Receive a personalised consultation",
  "Confirm your service requirements",
  "Receive updates throughout the process",
];
export default async function Home() {
  if (configured()) await connection();
  const url = siteUrl()?.origin;
  const vehicles = await listVehicles(3);
  const organization = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url,
    slogan: company.slogan,
    logo: url && url + "/assets/smart-deals-logo.jpeg",
  }).replace(/</g, "\\u003c");
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: organization }}
      />
      <section className="hero">
        <picture className="hero-image">
          <img
            src="/assets/homepage.webp"
            width={736}
            height={1308}
            alt=""
            fetchPriority="high"
          />
        </picture>
        <div className="hero-shade" />
        <div className="shell hero-content">
          <div className="eyebrow">{company.name}</div>
          <h1>
            Connecting People,
            <br className="desktop-break" /> Businesses and
            <br className="desktop-break" /> Opportunities Across Borders.
          </h1>
          <p className="hero-slogan">{company.slogan}</p>
          <p className="hero-description">
            Smart Deals Global provides integrated solutions in immigration,
            international travel, motor vehicles, logistics and global trade,
            helping individuals and businesses navigate opportunities beyond
            borders.
          </p>
          <div className="actions">
            <a className="button gold" href="#services">
              Explore Our Services <ArrowRight size={19} />
            </a>
            <Link className="button outline" href="/quote">
              Request a Free Enquiry <ArrowRight size={17} />
            </Link>
          </div>
        </div>
        <a
          href="#services"
          className="hero-scroll"
          aria-label="Scroll to services"
        >
          <ArrowDown size={21} />
        </a>
      </section>
      <section id="services" className="section services">
        <div className="shell">
          <div className="section-head">
            <div className="eyebrow">Our Services</div>
            <h2>Five divisions. One global outlook.</h2>
            <p>
              Practical support for people and businesses navigating
              cross-border opportunities.
            </p>
          </div>
          <ServiceCards />
        </div>
      </section>
      <section className="section navy">
        <div className="shell split">
          <div>
            <div className="eyebrow">About Smart Deals Global</div>
            <h2>Make your next international move with clarity.</h2>
            <p>
              We simplify international mobility, transportation and commercial
              transactions for individuals, families, entrepreneurs and
              corporate clients.
            </p>
            <Link className="button outline" href="/about">
              About Smart Deals Global <ArrowRight size={15} />
            </Link>
          </div>
          <div className="benefits">
            {benefits.map(([label, Icon]) => (
              <div key={label}>
                <Icon size={24} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell">
          <div className="section-head">
            <div className="eyebrow">How it works</div>
            <h2>From first enquiry to progress updates</h2>
          </div>
          <ol className="steps">
            {steps.map((step, i) => (
              <li key={step}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                <h3>{step}</h3>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="section navy">
        <div className="shell split">
          <div>
            <div className="eyebrow">International connectivity</div>
            <h2>Across borders, at every step.</h2>
            <p>
              Tell us where you’re starting and where you need to go so we can
              discuss the options for your journey or shipment.
            </p>
            <Link className="button outline" href="/quote">
              Discuss your route <ArrowRight size={16} />
            </Link>
          </div>
          <WorldMap />
        </div>
      </section>
      <section className="section soft">
        <div className="shell">
          <div className="section-head">
            <div className="eyebrow">Motor Vehicles</div>
            <h2>Vehicle marketplace</h2>
          </div>
          <VehicleCards vehicles={vehicles} />
          <div className="center">
            <Link href="/vehicles" className="button blue">
              View Marketplace <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="shell faq">
          <div>
            <div className="eyebrow">FAQs</div>
            <h2>Frequently asked questions</h2>
          </div>
          <div>
            {services.map((s) => (
              <details key={s.id}>
                <summary>
                  {s.faq}
                  <CircleCheck size={17} />
                </summary>
                <p>{s.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="section navy">
        <div className="shell split">
          <div>
            <div className="eyebrow">Get started</div>
            <h2>Your Next Opportunity Starts Here.</h2>
            <p>Tell us what you need or request a consultation.</p>
          </div>
          <div className="actions">
            <Link className="button gold" href="/quote">
              Request a Quote <ArrowRight size={17} />
            </Link>
            <Link className="button outline" href="/contact">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
