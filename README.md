# Smart Deals Global

Corporate website, client portal and staff operations workspace built on Next.js and Supabase. See [architecture](ARCHITECTURE.md) and the [administrator guide](ADMIN.md).

## Local installation

Use Node.js 22 or newer. Run `npm ci`, copy `.env.example` to `.env.local`, and run `npm run dev`. Check the project with `npm run check`, `npm test` and `npm run build`.

Public marketing pages can run without a Supabase project. Authenticated features, intake and administrative content require an environment. Production intake requires both Turnstile keys and a high-entropy intake rate secret.

For browser checks, set `BROWSER_EXECUTABLE` to a local Chromium or Chrome binary, start the website, and run `npm run smoke`. Set `SMOKE_BASE_URL` if the website runs at a different URL.

The full company logo is preserved in `public/assets/smart-deals-logo.jpeg`. The header and favicon use crops of that image. The homepage hero and service card imagery come from company-supplied files in `images`. The world map geometry is from Natural Earth, and the self-hosted fonts include their licences in `public/assets`.

<details>
<summary>Social sharing image prompt</summary>

The built-in image generator produced the source for `public/assets/hero-mobility.webp` and `public/assets/social-mobility.jpg`.

> Use case: ads-marketing. Create a single landscape 3:2 cinematic photographic background for a premium international mobility and trade corporate homepage. Photoreal, high production value editorial transport photography. Coherent aerial scene of an international intermodal port at blue hour: a container cargo vessel moored by cranes, neatly stacked shipping containers, a line of modern unbranded vehicles in the foreground port road, and a passenger aircraft descending above a distant airport terminal across the bay. Put primary detail on the centre-right and far right. Left half should have simpler dark open water and low contrast subdued navy details, intended for website typography added separately. Moody deep blues, warm gold industrial lights, restrained natural colour, credible perspective and architecture. Wide horizontal composition with key subjects in middle vertical 55% for a wide website crop. No collage seams, logos, readable signage, text, graphics or watermarks. No specific identifiable location.

</details>

## Supabase

1. Create a dedicated project and apply the SQL migrations in order using the Supabase CLI or a controlled migration runner. If the workspace has no CLI configuration, run `supabase init` first. Then use `supabase link` and `supabase db push` against the confirmed project.
2. Set the URL and publishable key in the public environment variables. Supply the secret/service credential only to the server. Use a dedicated high-entropy key for `INTAKE_RATE_SECRET`.
3. Enable confirmed-email signup, configure production SMTP and auth rate limits, and allow the deployed `/auth/confirm` URL. Use token-hash links in Supabase confirmation and recovery templates, for example `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery` for recovery and `type=signup` for signup.
4. Create and confirm the first administrator in Supabase Auth. Bootstrap with `insert into public.staff(user_id,role) values ('verified-auth-user-uuid','super_admin');` from the SQL editor. Enable strong staff authentication and review role assignments before opening access.
5. Configure Turnstile for the deployment hostname. Set `INTAKE_IP_HEADER` only when the trusted edge overwrites that header. Configure Resend with a verified sender and authorised division recipients. Schedule a GET request to `/api/jobs/enquiry-email` with `Authorization: Bearer <CRON_SECRET>` for retries.
6. For uploads, provide an organisation-approved private scanning endpoint. The app POSTs a raw PDF, JPEG or PNG with a bearer token. The endpoint must inspect the file using a maintained scanner and return HTTP 200 with JSON `{"clean":true}` only for a clean result. Use a scanner under your organisation’s control or an approved processor. Files travel to the configured endpoint before storage.

## Deployment

### Public search and AI discovery

The footer links to the plain-text site guide at `/llms-full.txt`. The shorter `/llms.txt` and its `/llm.txt` alias describe the five divisions and link to the public website. These are read-only resources. No agent key or MCP server is needed. The full guide uses the same catalogue, guide copy and configured public contact channels as the website. Only titles and URLs of published articles and vehicles appear in its directory. Enquiries, references, uploaded documents and private workspaces stay outside the directory.

Set `NEXT_PUBLIC_SITE_URL=https://smartdealsglobal.org` at build time and runtime for the public site. Without that setting, canonical links still use the verified public domain and the robots route blocks other hosts. Avoid setting the production URL for a public preview that should remain uncrawled. The sitemap includes the public pages and currently published articles and vehicles. The draft privacy policy and request tracking stay out of the sitemap.

After an approved release, check the three text routes, `/robots.txt` and `/sitemap.xml` on the public domain. Verify the domain in Google Search Console, submit the sitemap and inspect the home page and one service URL. Check that the hosting layer serves the same public content to ordinary visitors and search crawlers. Search engines decide whether and when to list pages.

### Hosting

The selected production target is a Hostinger VPS. See the [Hostinger VPS runbook](deploy/HOSTINGER.md) for Compose, Caddy, HTTPS, DNS verification and rollback.

On Vercel, configure environment variables before building and attach the verified domain. Direct production query URLs, Open Graph links and sitemap entries depend on `NEXT_PUBLIC_SITE_URL`. Configure Google Search Console using `GOOGLE_SITE_VERIFICATION`. Set `NEXT_PUBLIC_GA_ID` to enable the optional analytics choice. Align request size limits with document policy. Vercel request body limits may require a VPS deployment or a storage-direct quarantine workflow for files above the platform limit.

For Docker, build using the public variables as build arguments and pass server credentials as runtime secrets. Also pass site URL and Supabase public values at runtime for server-side routes. Put the container behind an HTTPS reverse proxy and use a request limit slightly above 10 MiB for the document endpoint. Configure the public origin explicitly and terminate HTTP redirects at the edge. Restrict database credentials and scanner traffic. Check that preview deployments use separate Supabase projects and hostnames.

## Production acceptance

Run end-to-end checks using two independent verified clients and one staff user for each role. Submit a real test request, verify both email destinations and claim it by verified email. Test direct database and app access boundaries, quote decisions, duplicate payment handling, document rejection and signed link expiry. Publish and withdraw a company-approved test vehicle. Verify accessibility across mobile and desktop, run Lighthouse on the production origin, and confirm sitemap, redirects and cookie behaviour. Keep portal and admin paths out of search results.

Enable database backups and point-in-time recovery as appropriate to the chosen Supabase plan. Back up private Storage objects independently of database snapshots and test restores in an isolated environment. Review notification failures and stale rate-limit or audit data regularly. Use access-managed deletion requests and an approved retention schedule to coordinate deletion from database records, storage and backup expiry. Preserve records that must be retained under company policy.

Company contact details, operating locations, leadership, registration information, stock and legal policies require approved source information. Review the editable [policy drafts](POLICY-TEMPLATES.md) with company and legal reviewers before publishing. Validate relevant privacy obligations and scanner/data processing arrangements with the responsible company representative.

