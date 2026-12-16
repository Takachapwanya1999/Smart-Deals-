import { socialProfiles } from "./social";
import {
  company,
  services,
  internationalVisaDestinations,
  southAfricanVisaServices,
} from "./catalogue";
import {
  absolute,
  divisionPages,
  publicPages,
  type PublicEntry,
} from "./discovery";
import { guideCopy } from "./guide-copy";

// Database titles and contact labels are text, never Markdown or a destination.
function plain(value: string) {
  return value
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\\\[\]<>*_`]/g, "\\$&");
}
function link(label: string, path: string) {
  return "[" + plain(label) + "](" + absolute(path) + ")";
}

function list(pages: typeof publicPages) {
  return pages.map(
    ({ label, path, summary }) => "- " + link(label, path) + " — " + summary,
  );
}

const overview = [
  "# " + company.brand,
  "",
  "> " +
    company.name +
    " helps people and businesses plan international moves, arrange travel, source vehicles, transport goods and manage imports and exports.",
  "",
  "The team can discuss requirements and quotations. Immigration authorities decide visa applications. Travel prices, bookings and vehicle availability need confirmation from the relevant provider.",
  "",
  "## Services",
  "",
  ...list(divisionPages),
  "",
  "## Public website",
  "",
  ...list(publicPages),
  "- " +
    link("Privacy policy draft", "/privacy-policy") +
    " — Read the draft covering enquiry and account information.",
];

export function shortGuide() {
  return [
    ...overview,
    "",
    "## Detailed information",
    "",
    "- " +
      link("Complete site guide", "/llms-full.txt") +
      " — Service checklists, visa categories, destinations, FAQs, contact options and links to published articles and vehicles.",
    "- " +
      link("XML sitemap", "/sitemap.xml") +
      " — Public pages and published listings.",
    "",
    "Request tracking requires a verified client account. Keep personal records and identity documents out of public enquiries.",
    "",
  ].join("\n");
}

export function fullGuide(
  entries: PublicEntry[],
  settings: Record<string, string>,
  online: boolean,
) {
  const lines = [
    ...overview,
    "",
    "## Making an enquiry",
    "",
    "1. Choose a division below. If you are unsure, use " +
      link("the general enquiry page", "/quote") +
      ".",
    "2. " +
      (online
        ? "Describe your request and provide your contact details. Review the information before submitting it."
        : "Online submissions are temporarily unavailable. Use the preparation guides and check the contact page for other ways to reach the team."),
    "3. Confirm the requirements, quotation and next steps with the team. An enquiry does not confirm a booking, purchase or visa decision.",
    "",
    "When tracking is available, sign in to the client portal with a verified account and use your reference to view your own request. Use a verified secure channel for identity or financial documents.",
    "",
    "## Contact Smart Deals Global",
    "",
    link("Current contact options", "/contact"),
  ];
  for (const [key, label] of [
    ["email", "Email"],
    ["phone", "Mobile"],
    ["whatsapp", "WhatsApp"],
    ...socialProfiles.map(({ key, name }) => [key, name]),
    ["address", "Office"],
    ["hours", "Opening hours"],
  ]) {
    if (settings[key]?.trim())
      lines.push("- " + label + " — " + plain(settings[key]));
  }
  for (const service of services) {
    const guide = guideCopy[service.id];
    lines.push(
      "",
      "## " + service.name,
      "",
      link(service.name, "/services/" + service.slug) +
        " — " +
        service.description,
      "",
      ...service.offerings.map((item) => "- " + item),
    );
    if (service.id === "immigration") {
      lines.push(
        "",
        "### South African visas and permits",
        "",
        ...southAfricanVisaServices.map((item) => "- " + item),
        "",
        "### International visa destinations",
        "",
        internationalVisaDestinations.join(", ") + ".",
        "",
        "These destinations are listed for enquiries. Confirm the current requirements with the relevant authority.",
      );
    }
    lines.push(
      "",
      "### What to prepare",
      "",
      link(guide.title, "/insights#" + service.id),
      "",
      guide.summary,
      "",
      ...service.fields.map(
        (f) => "- " + f.label + (f.optional ? " (optional)" : ""),
      ),
      "",
      "### " + service.faq,
      "",
      service.answer,
      "",
      link("Enquire about " + service.name, "/quote?division=" + service.id),
    );
  }
  for (const [prefix, title] of [
    ["/vehicles/", "Published vehicles"],
    ["/insights/", "Published articles"],
  ]) {
    const items = entries.filter((item) => item.path.startsWith(prefix));
    if (!items.length) continue;
    lines.push(
      "",
      "## " + title,
      "",
      ...items.map((item) => "- " + link(item.label, item.path)),
    );
  }
  lines.push(
    "",
    "## Further information",
    "",
    link("Vehicle marketplace", "/vehicles") +
      " — Check individual listings for current prices, specifications and availability.",
    "",
    link("Insights and resources", "/insights") +
      " — Browse all preparation guides and published articles.",
    "",
    link("Public sitemap", "/sitemap.xml"),
    "",
  );
  return lines.join("\n");
}

export function textGuide(content: string, canonical: string) {
  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Language": "en-ZA",
      "Cache-Control": "public, max-age=300, must-revalidate",
      Link:
        "<" +
        absolute(canonical) +
        '>; rel="canonical", <' +
        absolute("/llms.txt") +
        '>; rel="describedby"',
    },
  });
}
