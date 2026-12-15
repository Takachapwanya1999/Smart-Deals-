import { absolute, detailGraph, organisationId, publicMetadata } from "@/lib/discovery";
import { StructuredData } from "@/components/structured-data";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, CircleCheck } from "lucide-react";
import { MovingGlobe } from "@/components/moving-globe";
import {
  internationalVisaDestinations,
  services,
  southAfricanVisaServices,
} from "@/lib/catalogue";
import { serviceImages } from "@/lib/service-images";

const serviceStories = {
  immigration: {
    heading: "Make an international move easier to plan.",
    overview:
      "A move can involve immigration paperwork, appointments and practical decisions about settling in. This division can discuss administrative support and relocation planning for the country and visa category you have in mind.",
    fit: "For individuals, families, students and professionals planning a move across borders.",
    next: "Start with your destination, visa category and preferred timing. Keep identity documents for verified secure submission if they are needed later.",
  },
  travel: {
    heading: "Bring the parts of a journey into one plan.",
    overview:
      "Travel & Mobility can discuss flights, accommodation, airport transfers, group or corporate travel, itinerary planning and travel insurance enquiries around your dates and preferences.",
    fit: "For personal trips, holidays, group journeys and corporate travel planning.",
    next: "Share departure and destination cities, travel dates, number of travellers and preferred class. Include your budget if you have one.",
  },
  vehicles: {
    heading: "Search the marketplace or describe what you need.",
    overview:
      "The Motor Vehicles division handles marketplace enquiries as well as vehicle sourcing, procurement, import or export coordination and transportation requests.",
    fit: "For people looking through current listings or searching for a particular make, model or budget.",
    next: "Share the make and model, budget and any listing reference. You can also browse published vehicles before enquiring.",
  },
  logistics: {
    heading: "Plan a shipment around its route and cargo.",
    overview:
      "Logistics & Clearing can discuss road, air and sea freight, cross-border transport, freight forwarding, cargo handling, warehousing coordination and customs clearance coordination.",
    fit: "For individuals or businesses arranging cargo movement, vehicle transport or freight coordination.",
    next: "Prepare the origin and destination, collection and delivery details, cargo description, weight and dimensions, and preferred transport method.",
  },
  trade: {
    heading: "Get the moving parts of a trade request in view.",
    overview:
      "Import & Export can discuss product sourcing, supplier and procurement coordination, trade documentation, customs compliance coordination and commercial cargo transportation.",
    fit: "For businesses and buyers planning an import, export or product sourcing enquiry.",
    next: "Describe the product, quantity, origin, destination, expected value and timeframe. Include any document requirements you already know.",
  },
} as const;

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  return service
    ? publicMetadata("/services/" + slug, service.searchTitle, service.description)
    : {};
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = services.find((item) => item.slug === slug);
  if (!service) notFound();
  const story = serviceStories[service.id];
  const path = "/services/" + service.slug;
  return (
    <>
      <StructuredData graph={detailGraph("Services",service.name,path,{
        "@type":"Service", "@id":absolute(path+"#service"),
        serviceType:service.name, description:service.description,provider:{"@id":organisationId}
      })} />
      <section className={`service-detail-hero service-detail-hero-${service.id}`}>
        <div className="shell service-detail-hero-inner">
          <div className="service-detail-hero-copy">
            <p className="eyebrow">{service.name}</p>
            <h1>{service.title}</h1>
            <p className="service-detail-hero-description">{service.description}</p>
            <div className="actions">
              <Link className="button gold" href={`/quote?division=${service.id}`}>
                Enquire about this service <ArrowRight size={17} />
              </Link>
              <a className="button outline" href="#service-support">
                Explore this service <ArrowDown size={16} />
              </a>
              {service.id === "vehicles" && (
                <Link className="service-hero-market-link" href="/vehicles">
                  Browse vehicles
                </Link>
              )}
            </div>
          </div>
          <div className="service-detail-hero-globe service-globe-crop" aria-hidden="true">
            <MovingGlobe haloClearance />
          </div>
        </div>
      </section>
      <section id="service-support" className="section service-story">
        <div className="shell service-story-grid">
          <div className="service-feature-image">
            <Image
              {...serviceImages[service.id]}
              fill
              sizes="(max-width: 800px) 94vw, 48vw"
              priority
            />
          </div>
          <div className="service-story-copy">
            <h2>{story.heading}</h2>
            <p>{story.overview}</p>
            <p className="service-audience">
              <strong>Useful when:</strong> {story.fit}
            </p>
            <Link className="text-link" href={`/quote?division=${service.id}`}>
              Enquire about {service.name.toLowerCase()}{" "}
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {service.id === "immigration" && (
        <section className="section visa-services">
          <div className="shell">
            <h2>Visa services</h2>
            <div className="visa-groups">
              {[
                { title: "South African visas and permits", items: southAfricanVisaServices },
                { title: "International visa destinations", items: internationalVisaDestinations },
              ].map(({ title, items }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <ul className="offering-list">
                    {items.map((item) => (
                      <li key={item}>
                        <CircleCheck size={17} aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link className="button blue" href="/quote?division=immigration">
              Enquire about a visa <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      <section className="section soft">
        <div className="shell service-detail-layout">
          <div>
            <h2>What you can discuss with this division.</h2>
            <ul className="offering-list">
              {service.offerings.map((offering) => (
                <li key={offering}>
                  <CircleCheck size={18} aria-hidden="true" />
                  {offering}
                </li>
              ))}
            </ul>
          </div>
          <aside className="prepare-panel">
            <h2>Start with a few useful details.</h2>
            <p>{story.next}</p>
            <ul>
              {service.fields.slice(0, 5).map((field) => (
                <li key={field.name}>
                  {field.label}
                  {field.optional ? " (optional)" : ""}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <section className="section service-process">
        <div className="shell">
          <div className="section-head">
            <h2>A clearer start to your request.</h2>
          </div>
          <ol className="service-steps">
            <li>
              <span>1</span>
              <h3>Describe the plan</h3>
              <p>
                Use the division form to share your route, destination, item or
                service need.
              </p>
            </li>
            <li>
              <span>2</span>
              <h3>Review the requirements</h3>
              <p>
                The details help the team understand what you are asking about
                and discuss the next steps.
              </p>
            </li>
            <li>
              <span>3</span>
              <h3>Use your client account</h3>
              <p>
                Sign in with a verified account to view updates linked to your
                request.
              </p>
            </li>
          </ol>
          {service.id === "immigration" && (
            <p className="notice service-notice">
              Visa decisions are made by the relevant immigration authorities.
              Approval cannot be guaranteed.
            </p>
          )}
        </div>
      </section>

      <section className="section navy service-close">
        <div className="shell split">
          <div>
            <h2>Tell us what you have in mind.</h2>
            <p>We’ll open the enquiry form with {service.name} selected.</p>
          </div>
          <div className="actions">
            <Link
              className="button gold"
              href={`/quote?division=${service.id}`}
            >
              Start an enquiry <ArrowRight size={17} />
            </Link>
            {service.id === "vehicles" && (
              <Link className="button outline" href="/vehicles">
                Browse vehicles
              </Link>
            )}
            {(service.id === "immigration" || service.id === "trade") && (
              <Link className="button outline" href="/insights">
                Read practical guides
              </Link>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
