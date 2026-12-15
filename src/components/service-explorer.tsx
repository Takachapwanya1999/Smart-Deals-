"use client";

import Image from "next/image";
import { BrowseLink } from "@/components/browse-link";
import { useState } from "react";
import {
  ArrowRight,
  BriefcaseBusiness,
  CarFront,
  Globe2,
  PackageCheck,
  Plane,
  type LucideIcon,
} from "lucide-react";
import { services } from "@/lib/catalogue";
import { serviceCardImages } from "@/lib/service-images";

const icons: Record<string, LucideIcon> = {
  immigration: Globe2,
  travel: Plane,
  vehicles: CarFront,
  logistics: PackageCheck,
  trade: BriefcaseBusiness,
};

export function ServiceExplorer({
  showOfferings = false,
}: {
  showOfferings?: boolean;
}) {
  const [activeId, setActiveId] = useState(services[0].id);
  const activeService = services.find((service) => service.id === activeId)!;
  const activeImage = serviceCardImages[activeService.id];
  const Icon = icons[activeService.id];

  return (
    <div
      className={`service-explorer${showOfferings ? " service-explorer-detailed" : ""}`}
    >
      <div
        className="service-picker"
        role="group"
        aria-label="Choose a service"
      >
        {services.map((service) => {
          const ServiceIcon = icons[service.id];
          const selected = service.id === activeId;
          return (
            <button
              className="service-choice"
              type="button"
              key={service.id}
              aria-pressed={selected}
              aria-controls="selected-service"
              onClick={() => setActiveId(service.id)}
            >
              <span className="service-choice-icon">
                <ServiceIcon size={19} strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="service-choice-name">{service.name}</span>
              <ArrowRight
                className="service-choice-arrow"
                size={17}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>

      <article
        className="plan-feature"
        id="selected-service"
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="plan-feature-image" key={activeService.id}>
          <Image
            src={activeImage.src}
            alt={activeImage.alt}
            fill
            sizes="(max-width: 700px) 100vw, 58vw"
          />
          <span className="plan-feature-image-mark">
            <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
          </span>
        </div>
        <div className="plan-feature-copy" key={`${activeService.id}-copy`}>
          <h3>{activeService.name}</h3>
          <p>{activeService.description}</p>
          {showOfferings && (
            <ul
              className="plan-feature-offerings"
              aria-label={`${activeService.name} support includes`}
            >
              {activeService.offerings.map((offering) => (
                <li key={offering}>{offering}</li>
              ))}
            </ul>
          )}
          <BrowseLink href={`/services/${activeService.slug}`}>
            Explore service
            <span className="sr-only">: {activeService.name}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </BrowseLink>
        </div>
      </article>
    </div>
  );
}
