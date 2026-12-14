# Smart Deals Global platform architecture

Next.js App Router renders public pages and authenticated workspaces. Shared React components provide navigation, service layouts and field rendering. A service catalogue defines the five divisions and their intake fields. Server-side validators enforce the same catalogue on submission. Route handlers own public intake, file exchange and external integrations. Supabase SSR provides authenticated sessions, with PostgreSQL policies as the data access boundary.

## Request paths

[Open the standalone architecture diagram](docs/architecture.html) to see how Smart Deals Global handles public pages, enquiries and signed-in work. The diagram describes the code and deployment design. It does not certify which integrations are live.

- **Public pages** render navigation without a settings lookup. The homepage streams listings and published guides independently, with built-in guides available while content loads. Contact settings are shared within one server render. Each anonymous fetch has a 4.5 second timeout. Signed-in responses stay private.
- **Enquiries** use the same availability check on the page and the API. Production requires a Supabase URL and server key, a rate-limit secret and both Turnstile keys. After verification, a database function creates the enquiry and notification jobs. Resend is optional. Without the required configuration the page offers a checklist before requesting personal information.
- **Contact details** come from public settings. Dokploy can supply verified fallbacks through `PUBLIC_CONTACT_EMAIL` and `PUBLIC_CONTACT_WHATSAPP` at runtime. Use an international number with country code. Leave unverified fields blank.
- **Accounts** need the Supabase URL and publishable key at build time. Without them, the header omits account links. Direct visits explain the outage.

The Client Portal and Admin Dashboard share the five service modules and the enquiry record that connects them. Finance & CRM is a cross-division business module for leads, client records, quotations, invoices and payments. Clients interact with their own quotations and invoices through the portal. Staff see the CRM and finance actions permitted by their roles.

## Data model

- Profiles reference Supabase Auth users. Staff roles live in a separate table with privileged assignment.
- Enquiries carry an opaque public reference, verified owner when claimed, division, contact details, consent timestamp and validated service details.
- Stage updates, portal messages, document metadata and bookings reference an enquiry. Tracking requires authentication and an owner match.
- Vehicle listings contain publication state, availability and specifications. Only approved listings are publicly readable.
- Quotes and invoices reference enquiries and store currency, line items, discounts and status. Payments reference invoices. Client quotation decisions use a narrowly scoped database operation.
- Site settings and approved content supply business contact details, resources and policies. Audit events capture operational changes. Notification jobs decouple email delivery from successful database writes.

## Roles

Super administrators manage role assignments and settings. Administrators manage all divisions and content. Consultants and officers manage operational records in their respective divisions. Finance officers manage billing and payment records. Clients can read their own records and perform explicitly permitted actions. Visitors can read published content and submit enquiries through protected intake.

## Implementation and verification

1. Build the brand and public routes, centralised intake and responsive navigation. Verify navigation, field rendering, validation and truthful empty states.
2. Apply schema and ownership policies, then connect authentication and workspaces. Verify role and ownership boundaries against a real database.
3. Add inventory, genuine progress events, document workflows and transaction records. Verify publication, case updates, document access and quote-to-invoice workflows.
4. Verify production configuration, backups, accessibility, SEO and performance. Deploy only with a configured target and approved company details.

Unconfirmed company details, stock, leadership biographies, locations and legal policies remain unpublished. Secure storage and identity workflows require a configured Supabase environment. Store the exact supplied logo under public assets and generate derivatives from that source.
