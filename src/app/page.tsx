import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ArrowRight, CircleCheck, Globe2 } from "lucide-react";
import { ServiceExplorer } from "@/components/service-explorer";
import { VehicleCards } from "@/components/vehicles";
import { WorldMap } from "@/components/world-map";
import { MovingGlobe } from "@/components/moving-globe";
import { configured, listVehicles, publicDb } from "@/lib/db";
import { company, services } from "@/lib/catalogue";
import { siteUrl } from "@/lib/brand";

export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  if (configured()) await connection();
  const url = siteUrl()?.origin;
  const organization = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url,
    slogan: company.slogan,
    logo: url && url + "/assets/wordmark.webp",
  }).replace(/</g, "\\u003c");
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: organization }}
      />
      <section className="hero hero-home">
        <div className="shell hero-content">
          <p className="hero-kicker">International mobility &amp; trade</p>
          <h1>
            Your next move,
            <br />
            <span>across borders.</span>
          </h1>
          <p className="hero-description">
            Plan a relocation, book a trip or move goods overseas. Explore
            support for travel, immigration, vehicle sourcing, freight and
            trade.
          </p>
          <div className="actions">
            <a className="button gold" href="#services">
              Find your service <ArrowRight size={18} />
            </a>
            <Link className="button outline" href="/quote">
              Start an enquiry
            </Link>
          </div>
        </div>
        <div className="hero-globe-wrap">
          <MovingGlobe />
        </div>
      </section>

      <section id="services" className="section services">
        <div className="shell">
          <div className="section-head section-head-wide">
            <div>
              <h2>What are you planning?</h2>
            </div>
            <p>
              Select a service to see what it covers and how to get started.
            </p>
          </div>
          <ServiceExplorer />
          <div className="section-foot-link">
            <Link href="/services">
              Compare all services <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section route-section navy">
        <div className="shell split">
          <div className="stack">
            <h2>What to have ready</h2>
            <p>
              For travel or freight, start with your route and dates. For
              relocation, tell us where you want to live. For a vehicle or trade
              enquiry, describe the item and your budget.
            </p>
            <Link className="button outline" href="/insights">
              Read the preparation guides <ArrowRight size={16} />
            </Link>
          </div>
          <WorldMap />
        </div>
      </section>

      <Suspense fallback={null}>
        <FeaturedVehicles />
      </Suspense>

      <section className="section resources-section soft">
        <div className="shell">
          <div className="section-head section-head-wide">
            <h2>Practical guides</h2>
            <Link className="text-link" href="/insights">
              View all guides <ArrowRight size={16} />
            </Link>
          </div>
          <Suspense fallback={<GuideLinks guides={startingGuides} />}>
            <FeaturedGuides />
          </Suspense>
        </div>
      </section>

      <section className="section faq-section">
        <div className="shell faq">
          <div>
            <h2>Common questions</h2>
            <p>
              Answers to questions about our services and the enquiry process.
            </p>
          </div>
          <div>
            {services.map((service) => (
              <details key={service.id}>
                <summary>
                  {service.faq}
                  <CircleCheck aria-hidden="true" size={17} />
                </summary>
                <p>{service.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section enquiry-section navy">
        <div className="shell enquiry-panel">
          <div>
            <h2>Start your enquiry</h2>
            <p>Choose a service to see your next steps.</p>
          </div>
          <form action="/quote" method="get" className="home-service-form">
            <label className="field">
              Which service do you need?
              <select name="division" defaultValue="" required>
                <option value="" disabled>
                  Select a service
                </option>
                {services.map((service) => (
                  <option value={service.id} key={service.id}>
                    {service.name}
                  </option>
                ))}
                <option value="general">I’m not sure yet</option>
              </select>
            </label>
            <button className="button gold">
              Continue <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

async function FeaturedVehicles() {
  const vehicles = await listVehicles(3);
  if (!vehicles?.length) return null;
  return (
    <section className="section marketplace-section">
      <div className="shell">
        <div className="section-head section-head-wide">
          <h2>Latest vehicles</h2>
          <Link className="text-link" href="/vehicles">
            View marketplace <ArrowRight size={16} />
          </Link>
        </div>
        <VehicleCards vehicles={vehicles} />
      </div>
    </section>
  );
}

const startingGuides = [
  { href: "/insights#immigration", title: "Prepare for relocation" },
  { href: "/insights#travel", title: "Plan your trip" },
  { href: "/insights#logistics", title: "Arrange a shipment" },
];

async function FeaturedGuides() {
  const result = await publicDb()
    ?.from("content")
    .select("slug,title")
    .eq("published", true)
    .order("title")
    .limit(3);
  const guides = result?.data?.map(({ slug, title }) => ({
    title,
    href: "/insights/" + slug,
  }));
  return <GuideLinks guides={guides?.length ? guides : startingGuides} />;
}

function GuideLinks({ guides }: { guides: typeof startingGuides }) {
  return (
    <div className="resource-preview-list">
      {guides.map(({ title, href }) => (
        <Link className="resource-preview" href={href} key={href}>
          <span className="resource-mark">
            <Globe2 size={20} />
          </span>
          <strong>{title}</strong>
          <ArrowRight size={17} />
        </Link>
      ))}
    </div>
  );
}
