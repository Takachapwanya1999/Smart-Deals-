import { publicMetadata } from "@/lib/discovery";
import Image from "next/image";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { ServiceCards } from "@/components/site";

export const metadata = publicMetadata(
  "/about",
  "About Our Company",
  "Learn about Smart Deals Global’s purpose, principles and five business divisions.",
);

const values = [
  "Integrity",
  "Professionalism",
  "Transparency",
  "Accountability",
];

export default function About() {
  return (
    <>
      <section className="about-hero">
        <div className="shell about-hero-grid">
          <div className="about-hero-copy">
            <h1>Five divisions. One place to start.</h1>
            <p>
              Smart Deals Global (Pty) Ltd brings together support for
              relocation, travel, vehicle sourcing, logistics and international
              trade.
            </p>
            <div className="actions">
              <a className="button gold" href="#divisions">
                Explore our divisions <ArrowRight size={17} />
              </a>
              <a className="button button-outline-light" href="/quote">
                Start an enquiry
              </a>
            </div>
          </div>
          <figure className="about-visual">
            <Image
              src="/assets/hero-mobility.webp"
              fill
              priority
              sizes="(max-width: 760px) 100vw, 52vw"
              alt="An aircraft, container ship and vehicles moving through an international port"
            />
            <figcaption>
              <span>People</span>
              <span>Goods</span>
              <span>Opportunities</span>
            </figcaption>
          </figure>
        </div>
        <a className="about-scroll" href="#purpose" aria-label="Read our story">
          <ArrowDownRight size={20} />
        </a>
      </section>

      <section className="section about-purpose" id="purpose">
        <div className="shell about-purpose-grid">
          <div className="about-purpose-lead">
            <h2>Our mission</h2>
            <p>
              Help people and businesses understand which of our five service
              divisions fits their request and what information to share first.
            </p>
          </div>
          <div className="about-purpose-detail">
            <article>
              <h3>Our vision</h3>
              <p>
                Connect people, goods and opportunities through clear service
                conversations across borders.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="about-values-section">
        <div className="shell about-values-row">
          <h2>What guides us</h2>
          <p>
            We value integrity, professionalism, transparency and accountability
            in how we discuss and handle each request.
          </p>
          <ul aria-label="Smart Deals Global values">
            {values.map((value) => (
              <li key={value}>{value}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section about-commitment-section">
        <div className="shell about-commitment">
          <h2>Our commitment</h2>
          <p>
            Each division page explains the services available and the details
            that help the team understand an enquiry. Application outcomes and
            external availability depend on the relevant authorities and
            providers.
          </p>
        </div>
      </section>

      <section className="section soft about-divisions" id="divisions">
        <div className="shell">
          <div className="section-head">
            <h2>One company. Five specialist divisions.</h2>
            <p>Choose the service that best matches what you have in mind.</p>
          </div>
          <ServiceCards />
        </div>
      </section>

      <section className="section about-next-step">
        <div className="shell about-next-step-inner">
          <div>
            <h2>Choose the team for your next step.</h2>
            <p>
              Browse all five divisions, or start a general enquiry if you are
              still deciding where your request belongs.
            </p>
          </div>
          <div className="actions">
            <a className="button gold" href="/services">
              Compare services <ArrowRight size={17} />
            </a>
            <a className="button button-outline-light" href="/contact">
              Contact the team
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
