"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";

export type ResourceGuide = {
  id: string;
  name: string;
  slug: string;
  title: string;
  summary: string;
  image: { src: string; alt: string };
  details: string[];
};

export function ResourceLibrary({ guides }: { guides: ResourceGuide[] }) {
  const [activeService, setActiveService] = useState("all");
  const [query, setQuery] = useState("");
  const filteredGuides = useMemo(() => {
    const search = query.trim().toLocaleLowerCase();
    return guides.filter((guide) => {
      const matchesService = activeService === "all" || guide.id === activeService;
      const searchable = [guide.name, guide.title, guide.summary, ...guide.details]
        .join(" ")
        .toLocaleLowerCase();
      return matchesService && (!search || searchable.includes(search));
    });
  }, [activeService, guides, query]);

  const reset = () => {
    setActiveService("all");
    setQuery("");
  };

  return (
    <section id="guides" className="resource-library-section">
      <div className="shell">
        <div className="section-head section-head-wide resource-library-heading">
          <div>
            <h2>Find a useful place to start.</h2>
          </div>
          <p>
            Search the preparation guides or choose a division. Each guide shows
            the details that help make an enquiry clearer.
          </p>
        </div>

        <div className="resource-controls">
          <label className="resource-search" htmlFor="resource-search">
            <Search size={19} aria-hidden="true" />
            <span className="sr-only">Search preparation guides</span>
            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by service or detail"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </label>

          <div className="resource-filters" role="group" aria-label="Filter by division">
            <button
              type="button"
              aria-pressed={activeService === "all"}
              onClick={() => setActiveService("all")}
            >
              All guides
            </button>
            {guides.map((guide) => (
              <button
                type="button"
                key={guide.id}
                aria-pressed={activeService === guide.id}
                onClick={() => setActiveService(guide.id)}
              >
                {guide.name}
              </button>
            ))}
          </div>
        </div>

        <div className="resource-results" aria-live="polite" aria-atomic="true">
          <p className="resource-results-count">
            {filteredGuides.length === 1
              ? "1 preparation guide"
              : `${filteredGuides.length} preparation guides`}
          </p>
          {filteredGuides.length ? (
            <div className="resource-guide-list">
              {filteredGuides.map((guide) => (
                <article className="resource-guide" id={guide.id} key={guide.id}>
                  <div className="resource-guide-image">
                    <Image
                      src={guide.image.src}
                      alt={guide.image.alt}
                      fill
                      sizes="(max-width: 700px) 92vw, 34vw"
                    />
                  </div>
                  <div className="resource-guide-copy">
                    <p className="resource-guide-kicker">{guide.name} · Preparation guide</p>
                    <h3>{guide.title}</h3>
                    <p>{guide.summary}</p>
                    <div className="guide-details">
                      <strong>Useful details to gather</strong>
                      <ul>
                        {guide.details.map((detail) => <li key={detail}>{detail}</li>)}
                      </ul>
                    </div>
                    <div className="resource-guide-actions">
                      <Link className="text-link" href={`/services/${guide.slug}`}>
                        Explore {guide.name.toLowerCase()} <ArrowRight size={16} />
                      </Link>
                      <Link className="resource-enquiry-link" href={`/quote?division=${guide.id}`}>
                        Start this enquiry
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="resource-empty-state">
              <h3>No guides match those details.</h3>
              <p>Try another search or show all five divisions.</p>
              <button className="text-link" type="button" onClick={reset}>
                Clear filters <X size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
