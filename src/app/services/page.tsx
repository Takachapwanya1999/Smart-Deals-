import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { MovingGlobe } from "@/components/moving-globe";
import { ServiceExplorer } from "@/components/service-explorer";

export const metadata = {
  title: "Services",
  description:
    "Compare immigration and relocation, travel, motor vehicle, logistics and international trade services from Smart Deals Global.",
  alternates: { canonical: "/services" },
};

export default function Services() {
  return (
    <>
      <section className="service-index-hero">
        <div className="shell service-index-hero-inner">
          <div className="service-index-copy">
            <p className="eyebrow">Five divisions · one starting point</p>
            <h1>Five services for plans that cross borders.</h1>
            <p className="service-index-description">
              Compare the divisions, then open the service page that best matches
              your travel, relocation, vehicle, freight or trade request.
            </p>
            <div className="actions">
              <a className="button gold" href="#service-selector">
                Find your service <ArrowDown size={16} />
              </a>
              <Link className="button outline" href="/quote">
                Start an enquiry
              </Link>
            </div>
            <p className="service-index-note">
              Five specialist divisions, with a clear enquiry path for each.
            </p>
          </div>
          <div className="service-index-globe service-globe-crop" aria-hidden="true">
            <MovingGlobe haloClearance />
          </div>
        </div>
      </section>

      <section id="service-selector" className="section services service-index-selector">
        <div className="shell">
          <div className="section-head section-head-wide">
            <div>
              <h2>Choose the division that fits.</h2>
            </div>
            <p>
              Select a service to explore the support it offers and open its
              dedicated page.
            </p>
          </div>
          <ServiceExplorer showOfferings />
        </div>
      </section>

      <section className="section how-section service-index-next">
        <div className="shell how-layout">
          <div className="how-intro">
            <h2>Not sure which division fits?</h2>
            <p>
              Start a general enquiry and describe what you are planning. The
              form will ask for the details needed to understand your request.
            </p>
            <Link className="button gold" href="/quote">
              Start an enquiry <ArrowRight size={17} />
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
                <p>The enquiry form asks for details that match your request.</p>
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
    </>
  );
}
