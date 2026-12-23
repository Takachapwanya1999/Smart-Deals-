import type { Metadata } from "next";
import { siteUrl } from "./brand";
import { company, services } from "./catalogue";

export const publicPages = [
  {
    path: "/",
    label: "Smart Deals Global",
    summary: "Choose a service and see how an enquiry works.",
  },
  {
    path: "/services",
    label: "All services",
    summary: "Compare all five divisions.",
  },
  {
    path: "/about",
    label: "About Smart Deals Global",
    summary: "Read about the company, its purpose and values.",
  },
  {
    path: "/vehicles",
    label: "Vehicle marketplace",
    summary: "Search published listings or request help sourcing a vehicle.",
  },
  {
    path: "/insights",
    label: "Preparation guides and articles",
    summary: "Find the details to gather before making an enquiry.",
  },
  {
    path: "/quote",
    label: "Start an enquiry",
    summary: "Choose a division or ask a general question.",
  },
  {
    path: "/contact",
    label: "Contact the team",
    summary: "Check current contact options and how to get help.",
  },
];

export const divisionPages = services.map((service) => ({
  path: "/services/" + service.slug,
  label: service.name,
  summary: service.description,
}));

export type PublicEntry = {
  path: string;
  label: string;
  lastModified?: string;
};
export const absolute = (path: string) => new URL(path, siteUrl()).href;

export function publicMetadata(
  path: string,
  title: string,
  description: string,
): Metadata {
  const displayTitle = path === "/" ? title : title + " | " + company.brand;
  const images = [absolute("/assets/social-mobility.jpg")];
  return {
    title: { absolute: displayTitle },
    description,
    alternates: { canonical: absolute(path) },
    openGraph: {
      title: displayTitle,
      description,
      siteName: company.brand,
      url: absolute(path),
      type: path.startsWith("/insights/") ? "article" : "website",
      locale: "en_ZA",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: displayTitle,
      description,
      images,
    },
  };
}

export const organisationId = absolute("/#organisation");
export const homeGraph = [
  {
    "@type": "Organization",
    "@id": organisationId,
    name: company.brand,
    legalName: company.name,
    url: absolute("/"),
    description: company.description,
    slogan: company.slogan,
    logo: absolute("/assets/wordmark.webp"),
    taxID: company.taxReferenceNumber,
    address: {
      "@type": "PostalAddress",
      streetAddress: "269 Von Willich, 66 Corporate Park Office",
      addressLocality: "Centurion",
      addressRegion: "Gauteng",
      addressCountry: "ZA",
    },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Smart Deals Global services",
      itemListElement: divisionPages.map(({ label, path }) => ({
        "@type": "Service",
        "@id": absolute(path + "#service"),
        name: label,
        url: absolute(path),
      })),
    },
  },
  {
    "@type": "WebSite",
    "@id": absolute("/#website"),
    name: company.brand,
    alternateName: company.name,
    inLanguage: "en-ZA",
    url: absolute("/"),
    publisher: { "@id": organisationId },
  },
];

export function detailGraph(
  section: string,
  name: string,
  path: string,
  entity: Record<string, unknown>,
) {
  const root = "/" + path.split("/")[1];
  return [
    { ...entity, name, url: absolute(path) },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        [company.brand, "/"],
        [section, root],
        [name, path],
      ].map(([label, href], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: label,
        item: absolute(href),
      })),
    },
  ];
}
