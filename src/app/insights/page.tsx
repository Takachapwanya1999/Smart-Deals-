import Link from "next/link";
import { ArrowRight, CircleHelp } from "lucide-react";
import { MovingGlobe } from "@/components/moving-globe";
import { ResourceLibrary } from "@/components/resource-library";
import { publicDb } from "@/lib/db";
import { services } from "@/lib/catalogue";
import { serviceCardImages } from "@/lib/service-images";

export const metadata = {
  title: "Insights & Resources",
  description:
    "Practical preparation guides for relocation, travel, vehicles, freight and international trade enquiries.",
  alternates: { canonical: "/insights" },
};

const guideCopy: Record<string, { title: string; summary: string }> = {
  immigration: {
    title: "Prepare for a relocation conversation",
    summary:
      "Start with your destination, the move you are planning and the questions you need answered. Keep identity documents for verified secure submission.",
  },
  travel: {
    title: "Get your travel details together",
    summary:
      "Note departure and destination cities, dates, traveller numbers, preferred class and the parts of the itinerary that can change.",
  },
  vehicles: {
    title: "Describe the vehicle you are looking for",
    summary:
      "Make a note of the make, model, approximate budget, condition preferences and any marketplace listing reference.",
  },
  logistics: {
    title: "Outline a freight or transport request",
    summary:
      "Gather origin and destination, collection and delivery details, cargo description, weight, dimensions and preferred transport method.",
  },
  trade: {
    title: "Prepare an import or export enquiry",
    summary:
      "Write down the product, quantity, origin, destination, expected value and timeframe. Include any documentation requirements you already know.",
  },
};

export default async function Insights() {
  const { data } =
    (await publicDb()
      ?.from("content")
      .select("slug,title")
      .eq("published", true)
      .order("title")) ?? {};
  const guides = services.map((service) => {
    const guide = guideCopy[service.id];
    return {
      id: service.id,
      name: service.name,
      slug: service.slug,
      title: guide.title,
      summary: guide.summary,
      image: serviceCardImages[service.id],
      details: service.fields.slice(0, 4).map((field) => field.label),
    };
  });
  return (
    <>
      <section className="insights-hero">
        <div className="shell insights-hero-inner">
          <div className="insights-hero-copy">
            <p className="eyebrow">Insights &amp; Resources</p>
            <h1>Know what to bring to the conversation.</h1>
            <p className="insights-hero-description">
              Prepare the details that help make your service enquiry clear.
              Start with the information you already have.
            </p>
            <div className="actions">
              <a className="button gold" href="#guides">
                Browse the guides <ArrowRight size={16} />
              </a>
              <Link className="button outline" href="/services">
                Explore services
              </Link>
            </div>
          </div>
          <div className="insights-hero-globe" aria-hidden="true">
            <MovingGlobe haloClearance />
          </div>
        </div>
      </section>

      <ResourceLibrary guides={guides} />

      <section className="section soft resource-note-section">
        <div className="shell resource-note">
          <span className="resource-note-icon">
            <CircleHelp size={23} />
          </span>
          <div>
            <h2>Confirm requirements with the right source.</h2>
            <p>
              Forms, permits, visa decisions, transport availability and pricing
              can depend on the relevant authority or provider. Use these guides
              to prepare your enquiry, then confirm specific requirements for
              your situation.
            </p>
          </div>
          <Link className="button blue" href="/contact">
            Ask a question <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="section published-resources">
        <div className="shell">
          <div className="section-head section-head-wide">
            <div>
              <h2>More from Smart Deals Global.</h2>
            </div>
            <p>Company policies and resources.</p>
          </div>
          <div className="published-resource-list">
            <Link href="/privacy-policy">
              <span>Privacy Policy</span>
              <ArrowRight size={16} />
            </Link>
            {data?.map((item) => (
              <Link key={item.slug} href={`/insights/${item.slug}`}>
                <span>{item.title}</span>
                <ArrowRight size={16} />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
