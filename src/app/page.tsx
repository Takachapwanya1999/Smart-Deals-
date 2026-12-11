import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowDown,
  ArrowRight,
  CircleCheck,
  Globe2,
  Plane,
  PackageCheck,
} from "lucide-react";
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
  const [vehicles, resources] = await Promise.all([
    listVehicles(3),
    publicDb()
      ?.from("content")
      .select("slug,title")
      .eq("published", true)
      .order("title")
      .limit(3),
  ]);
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
          <h1>Some journeys begin with a passport. Others with a shipment.</h1>
          <p className="hero-description">
            Start with the right support for relocation, travel, vehicle
            sourcing, freight or international trade. Five divisions, one clear
            place to begin.
          </p>
          <div className="actions">
            <a className="button gold" href="#services">
              Find your service <ArrowRight size={18} />
            </a>
            <Link className="button outline" href="/quote">
              Start an enquiry
            </Link>
          </div>
          <div className="hero-note">
            <CircleCheck size={17} /> Choose a division before sharing your
            details
          </div>
        </div>
        <div className="hero-globe-wrap"><MovingGlobe /></div>
        <a
          href="#services"
          className="hero-scroll"
          aria-label="Scroll to services"
        >
          <ArrowDown size={20} />
        </a>
      </section>

      <section id="services" className="section services">
        <div className="shell">
          <div className="section-head section-head-wide">
            <div>
              <h2>What are you planning?</h2>
            </div>
            <p>
              Choose one of five divisions to see what it covers and the details
              that will help us understand your request.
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

      <section className="section how-section">
        <div className="shell how-layout">
          <div className="how-intro">
            <h2>Start with the plan. We’ll help you find the next step.</h2>
            <p>
              Each enquiry starts with your needs and the information relevant
              to that division. You can review the details before submitting.
            </p>
            <Link className="text-link" href="/about">
              How Smart Deals Global works <ArrowRight size={16} />
            </Link>
          </div>
          <ol className="journey-list">
            <li>
              <span>01</span>
              <div>
                <h3>Choose a service</h3>
                <p>Relocation, travel, vehicles, logistics or trade.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>Share the essentials</h3>
                <p>
                  The enquiry form asks for details that match your request.
                </p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>Discuss what follows</h3>
                <p>
                  Availability, requirements and outcomes depend on the service
                  and relevant providers or authorities.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section route-section navy">
        <div className="shell split">
          <div className="stack">
            <h2>People, goods and vehicles each follow a different route.</h2>
            <p>
              For travel and freight, share where the journey or shipment starts
              and where it needs to go. For relocation, trade or a vehicle
              search, start with the destination or item you have in mind.
            </p>
            <Link className="button outline" href="/services">
              Explore the five divisions <ArrowRight size={16} />
            </Link>
          </div>
          <WorldMap />
        </div>
      </section>

      <section className="section marketplace-section">
        <div className="shell">
          <div className="section-head section-head-wide">
            <div>
              <h2>Find a vehicle or ask us to source one.</h2>
            </div>
            <p>
              Browse published listings by make, model, fuel type and other
              details. No listings are shown unless they are published in the
              marketplace.
            </p>
          </div>
          <VehicleCards vehicles={vehicles} />
          <div className="section-foot-link">
            <Link href="/vehicles">
              Search the vehicle marketplace <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section resources-section soft">
        <div className="shell">
          <div className="section-head section-head-wide">
            <div>
              <h2>Useful details for your next conversation.</h2>
            </div>
            <p>
              Read practical starting guides for relocation, travel, vehicle
              sourcing and international trade.
            </p>
          </div>
          <div className="resource-preview-list">
            {resources?.data?.length ? (
              resources.data.map((item) => (
                <Link
                  className="resource-preview"
                  href={`/insights/${item.slug}`}
                  key={item.slug}
                >
                  <span className="resource-mark">
                    <Globe2 size={20} />
                  </span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>Open this published guide</small>
                  </span>
                  <ArrowRight size={17} />
                </Link>
              ))
            ) : (
              <>
                <Link className="resource-preview" href="/insights#immigration">
                  <span className="resource-mark">
                    <Globe2 size={20} />
                  </span>
                  <span>
                    <strong>Plan a relocation enquiry</strong>
                    <small>
                      Organise your destination, dates and questions before you
                      enquire.
                    </small>
                  </span>
                  <ArrowRight size={17} />
                </Link>
                <Link className="resource-preview" href="/insights#travel">
                  <span className="resource-mark">
                    <Plane size={20} />
                  </span>
                  <span>
                    <strong>Prepare for travel planning</strong>
                    <small>
                      Gather route, dates, traveller numbers and preferences.
                    </small>
                  </span>
                  <ArrowRight size={17} />
                </Link>
                <Link className="resource-preview" href="/insights#trade">
                  <span className="resource-mark">
                    <PackageCheck size={20} />
                  </span>
                  <span>
                    <strong>Describe a shipment or trade request</strong>
                    <small>
                      Start with the goods, origin, destination and timeframe.
                    </small>
                  </span>
                  <ArrowRight size={17} />
                </Link>
              </>
            )}
          </div>
          <div className="section-foot-link">
            <Link href="/insights">
              Visit Insights & Resources <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section faq-section">
        <div className="shell faq">
          <div>
            <h2>Good to know before you start.</h2>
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
            <h2>Tell us where you’d like to begin.</h2>
            <p>
              Choose the service that fits best. We’ll open the matching enquiry
              form.
            </p>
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
              Continue to enquiry <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
