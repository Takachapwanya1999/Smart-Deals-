# Smart Deals Global public website structure and copy

## Intent

Make the public site easier for individuals and businesses to understand. Visitors should quickly choose the right division, know what Smart Deals Global can help with, understand what information to provide, and take a clear next step.

The user approved the recommended hub-and-spoke approach and requested clear, specific wording across every public page. The user also clarified that “every read me” means the visible copy on every public page; repository README files are out of scope.

## Current state

- The homepage introduces five divisions, then company context, process, a route map, vehicle listings, division FAQs, and enquiry actions.
- Five service detail pages already exist through `/services/[slug]`, driven by `src/lib/catalogue.ts`; however, there is no `/services` overview route.
- The header links directly to the five service pages and also shows several other public routes and a quote CTA.
- Quote and contact pages share the service-aware enquiry form.
- Vehicle listings and published resources create data-dependent detail pages.
- Tracking is a public entry page but showing progress requires a verified client account.
- The SEO sitemap lists the existing public pages and published vehicle/content records.

## Goals

- Add `/services` as a visitor-friendly overview that explains and links to all five divisions.
- Make each existing service route read as a specific landing page for that division.
- Review public page headings, supporting copy, labels, calls to action, empty states, and shared navigation for clarity and consistency.
- Make the intended journey obvious: choose a service → understand the support → send an enquiry → keep the reference → sign in to follow progress.
- Keep copy readable, factual, and based on approved project information.
- Update navigation, footer links, metadata and XML sitemap for the new service overview route.

## Non-goals

- Do not change staff administration, client portal behavior, authentication, APIs, database schema, billing, or deployment.
- Do not add unsupported company facts, destinations, prices, fees, processing times, guarantees, credentials, or customer outcomes.
- Do not invent a legal policy or publish an unapproved company claim.
- Do not rebuild the service enquiry backend or remove division-specific fields.
- Do not rewrite repository README files in this slice.

## Approaches considered

1. **Homepage-only discovery:** smallest change, but people who need to compare services have no dedicated overview.
2. **One long services page:** provides one destination, but makes five distinct service journeys harder to scan and weakens direct service landing pages.
3. **Services hub plus five catalogue-backed landing pages (selected):** gives a comparison page and specific service destinations while preserving the existing route and data model. This matches the user-approved direction and limits duplication.
4. **Five separately hand-built page implementations:** enables complete freedom per division, but duplicates layout, form, metadata, and maintenance work already handled by the shared route.
5. **CMS-driven service page builder:** offers editorial flexibility, but requires new data/schema and admin workflows beyond the public clarity problem.

## Recommended public sitemap

```text
Home /
├── Services /services
│   ├── Immigration & Relocation /services/immigration-relocation
│   ├── Travel & Mobility /services/travel-mobility
│   ├── Motor Vehicles /services/motor-vehicles
│   ├── Logistics & Clearing /services/logistics-clearing
│   └── Import & Export /services/import-export
├── Vehicles /vehicles
│   └── Vehicle details /vehicles/[id]
├── Resources /insights
│   └── Published resource /insights/[slug]
├── About /about
├── Contact /contact
├── Start an enquiry /quote
└── Track a request /track (verified account required for progress)
```

Recommended main navigation: Services, Vehicles, Resources, About, Contact; a prominent “Start an enquiry” button; and a smaller Track a request/account utility link. Keep the logo as the route to Home. The Services menu should link to `/services` and expose the five service pages. On mobile, retain a single accessible menu and a visible enquiry action.

## Page and copy direction

### Home

1. Hero names cross-border support for people, vehicles and goods in direct language.
2. Main actions: “Explore services” and “Start an enquiry.” Remove “Free” unless the company confirms that no enquiry or consultation fee can apply.
3. Service overview cards state who each division helps and link to its landing page.
4. How it works explains enquiry, consultation, confirming requirements, and updates.
5. Company section explains how the five divisions fit together, using only supported facts.
6. Route map remains supporting context, not the primary explanation of services.
7. Featured vehicles and marketplace link.
8. FAQs remain visible and link to relevant service pages where useful.
9. End with one clear enquiry action and a secondary contact link.

Proposed hero direction: **“Support for moving people, vehicles and goods across borders.”** Supporting line should name the five divisions and invite visitors to choose the one that fits. This is draft copy, not a claim about countries served or outcomes.

### Services overview `/services`

- Introduce the five divisions in one sentence.
- Show five scannable cards: division name, plain-language summary, key current offerings, and a “View service” link.
- Include one shared explanation of the enquiry process and one “Start an enquiry” action.
- Do not create a generic “all services” promise that overstates what the catalogue supports.

### Service landing pages

Use a consistent order with division-specific content:

1. Service name and specific one-sentence summary.
2. What this division can help with, using the existing offerings.
3. Who the service is for, only where supported by current company copy.
4. What information to prepare, derived from the service enquiry fields.
5. What happens after the visitor enquires.
6. A division-preselected enquiry form with a clear heading and action.
7. One or two relevant cross-links (marketplace, resources, or tracking).
8. Service-specific FAQ or the existing division FAQ.

Keep the existing immigration disclaimer about government decisions and sensitive identity records. Do not promise travel availability, vehicle stock, shipping schedules, customs outcomes, visa approval, or trade results.

### Vehicles

- Keep searchable marketplace filters and published listings.
- Explain what the listing cards show and make the sourcing-enquiry path visible when the listing set is empty.
- Detail pages lead with availability, price and key specifications, then offer a vehicle-specific quote enquiry and related listings.
- Never imply that a vehicle is available unless the published record says so.

### Resources

- Use a direct heading such as “Guides for your next move.”
- Present the relocation checklist, import/export guide, and published resources as clearly titled items with useful summaries.
- Label each resource with a meaningful next action, such as “Read the guide.”
- Dynamic resource pages show the published title and body only.

### Quote, tracking, contact, and about

- **Quote:** explain that visitors can request a quote or consultation; identify when division-specific details are needed; retain current consent and enquiry fields. Confirmation copy tells users to keep their reference.
- **Tracking:** state before sign-in that a verified account is needed to see progress; explain account creation/request linking in plain language.
- **Contact:** group configured email, phone, WhatsApp, hours and address; keep the general enquiry form as an alternative. Render only configured details.
- **About:** retain the mission, vision, values and commitment only if they remain useful; lead with approved facts about the company, the five divisions and how clients work with the business. Leave proof points blank until approved source information exists.

### Shared copy rules

- Prefer concrete verbs and short sentences. Explain industry terms on first use.
- Standardize the general CTA as “Start an enquiry.” Use “Request a quote” or “Request a consultation” when the page clearly means that specific action.
- Use consistent capitalization and division names across header, cards, page titles, forms and footer.
- Distinguish current stock/listings and published resources from services that are available by enquiry.
- Use South African English and retain the existing `en-ZA` document language.

## Design and implementation constraints

- Follow the proposed project design guide in root `DESIGN.md` and existing CSS tokens, typography, assets, responsive components, and accessible interaction conventions.
- Reuse the existing `services` catalogue and `[slug]` route; add overview content without introducing a CMS or new database schema.
- Update static metadata, canonical routes, navigation, footer as needed, `src/app/sitemap.ts`, and the public sitemap artifact.
- Preserve all authenticated route behavior and the existing intake service fields/validation.
- Project instructions require the design guide to be reviewed before UI implementation. After design approval, the next action is to prepare and review an implementation plan; do not start production UI code before approval.

## Acceptance checks for the clickable prototype

- A visitor can reach the Services overview from the main navigation and Home.
- The overview presents all five divisions with distinct, understandable summaries.
- Each service landing page shows its own current offerings, division-specific inquiry context, relevant links, and truthful caveats.
- The primary action language is consistent across Home, Services, service pages, Quote, and Contact.
- The homepage section order presents service choice and process before supporting material and final CTAs.
- Track a request explains its verified-account requirement before the user attempts to track.
- Public vehicle and resource states distinguish live published records from general service information.
- The prototype uses existing site colors, typography, and assets, and remains readable on mobile and desktop.
- No unverified company claims appear in the copy.

## Open business facts

The implementation can proceed with current approved copy and service catalogue facts. Before any claims about operating locations, destinations, years in business, licenses, team credentials, fees, turnaround times, partners, or client results are added, the company must supply and approve those facts.
