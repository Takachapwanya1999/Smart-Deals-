# Smart Deals Global website design guide

## Audience and purpose

The public website helps people and businesses find the right support for immigration and relocation, travel, vehicle sourcing, logistics, or international trade. It should make each division easy to understand and make the next step clear. Request tracking remains a secondary account task.

## Visual system

- Use the registered original Smart Deals Global logo artwork in `public/assets/wordmark.webp` and `public/assets/emblem.webp`. Keep the logo artwork unchanged and do not use the exploratory Orbit identity for public branding.
- Match the registered logo palette: navy `#071D49`, blue `#0057A8`, gold `#D4AF37`, deep gold `#B8860B`, ink `#172033`, soft gray `#F5F7FA`, muted text `#536175`, and cool borders `#DCE3ED`. Keep the page bright and use gold as a restrained accent alongside navy and blue.
- Use self-hosted Manrope for interface, body copy and display headings, with self-hosted Inter as the fallback. The reference's preferred Anton, Archivo and JetBrains Mono files could not be fetched in this environment, so do not rely on remote fonts or use a system display face as a substitute.
- The homepage hero pairs the existing service-led copy with a softly lit dotted globe. The route map reuses the same Natural Earth land dots and uses blue arcs with gold endpoints. Do not add fictional place names, routes, metrics or claims.
- Use brand-blue pill buttons, restrained gold accents, cool-gray borders, crisp rectangular cards, generous whitespace and simple section transitions. Keep contrast and focus indicators clear.
- Let white and pale-blue sections carry most content pages. Reserve a dark ink surface for a limited closing call to action. Keep the shared footer white so the registered logo artwork sits directly on its matching white ground without a tile or border.

## Content and voice

- Keep the existing public page copy, service content, routes and data behavior while applying this visual direction.
- Use Smart Deals Global as the public brand and Smart Deals Global (Pty) Ltd as the registered name. Name the actual services in page descriptions. Keep the footer’s “Site guide (text)” link available to visitors who prefer a plain-text summary. The web pages and public text guides share service descriptions, checklists and FAQs.
- Use plain, direct English. Name the service, visitor need, next step, and any requirement explicitly.
- Do not claim prices, turnaround times, destinations, credentials, success rates, guarantees, partnerships or testimonials unless approved source material supplies them.
- Preserve caveats about immigration decisions and verified account access to request progress. Use South African English and `en-ZA` document language.

## Navigation and page structure

- Keep Services, Vehicles, Insights & Resources, About, and Contact as the primary public destinations. Tracking and the client portal remain utility links.
- Preserve the existing homepage flow: service choice, enquiry process, company context, marketplace, resources, FAQs, and service-specific enquiry action.
- Make “What are you planning?” an interactive selector: keep all five divisions visible as equal choices, then show the selected division's current image, description and landing-page link in a larger feature panel.
- Give `/services` and all five division pages their own globe-framed hero. Use an enlarged, intentionally cropped view of the rotating globe instead of repeating the complete homepage globe; vary the crop position by division. Keep hero copy, actions and the rest of each page specific to its service. The `/services` index continues into the interactive five-division selector and shared enquiry guidance.
- Keep one landing page for each of the five divisions. Use the catalogue-backed copy, imagery, audience fit, preparation details, process, caveats and the shared enquiry form.
- Build the marketplace from published listings and fields the database actually supports. Never invent inventory or unsupported categories.
- Keep Insights practical: searchable preparation guides cover all five divisions, show relevant enquiry details from the service catalogue, and link to the matching service page and enquiry. Show published team articles only when present. Keep About grounded in the company purpose and existing values. Keep Contact focused on a clear enquiry path and configured contact details.
- Use consistent shared patterns for header, footer, buttons, forms and cards. Keep the reading and keyboard focus order aligned.

## Interaction and accessibility

- The globe has a static self-hosted poster before JavaScript loads, then rotates slowly when visible. It pauses when offscreen or when the tab is hidden, and stays still for reduced-motion preferences. It is decorative and hidden from assistive technology.
- The service selector changes its feature image and detail with a brief blur and fade transition. For reduced-motion preferences, remove blur and spatial movement while keeping a brief opacity reveal and color feedback; keep the choices available to keyboard and touch users.
- Use a multi-column service selector on wide screens, a compact choice grid on tablets, and full-width touch targets on phones.
- Do not use scroll hijacking or autoplay video. Support keyboard and touch navigation, visible focus, readable contrast, responsive layouts and labelled controls.
- Preserve current enquiry validation, service-specific fields, portal access controls, and published-content rules.
- Keep navigation usable during a page change. Show a layout-matched skeleton with one accessible status message only while content is pending. Reuse the globe poster on service pages and reserve space for fields, photos or records as appropriate. A thin gold line below the header signals loading without implying a percentage.
- Keep the header in place as the outgoing content fades and the destination settles. Skip the intermediate animation into a skeleton so it cannot hold up the response. Keep vehicle filters stationary, honour reduced motion, and use the native navigation fallback when view transitions are unavailable.
- Reuse public artwork, font files and globe data for a day in the browser. Prepare links to stable public catalogue pages on intent. Keep account, tracking, staff and API responses out of the HTTP cache.

## Source of truth and constraints

- Treat `src/lib/catalogue.ts` as the source of truth for the five divisions, current offerings, FAQs, and enquiry fields.
- Treat public settings and database records as optional. Do not imply that contact details, inventory or extra resources exist when they are not configured or published.
- Keep administration, portal data, API behavior, database schema, payment behavior and deployment outside this public visual redesign.
