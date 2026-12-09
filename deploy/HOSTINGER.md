# Hostinger VPS deployment

Use the included Compose stack on a dedicated Linux Hostinger VPS with Docker Engine and Compose installed. It runs Next.js on a private container network and Caddy on ports 80 and 443. Caddy obtains and renews HTTPS certificates when the public domain resolves to the server and both ports are reachable.

## Inspect and prepare

Identify the exact VPS and domain in hPanel. Verify the SSH host fingerprint through a trusted channel before accepting it. Check occupied ports, existing containers and existing proxy routes before deploying. Use a dedicated directory such as `/opt/smart-deals`. Keep the release source and databases separate. If an existing reverse proxy owns the public ports, integrate the Next.js container with that proxy and omit the included Caddy service.

Point the verified site's A record at the VPS IPv4 address. Create or update an AAAA record only if the VPS is serving the same hostname over IPv6. Review and preserve existing mail and domain verification records. Open 80/TCP, 443/TCP and optionally 443/UDP. Restrict SSH to approved access.

## Build and start

Complete the Supabase and integration setup in the main README. Copy the environment template to `.env.production` on the VPS and set its permissions to `0600`. Set `SITE_DOMAIN` to the verified bare hostname and `NEXT_PUBLIC_SITE_URL` to its HTTPS origin. Keep all secrets exclusively in the environment file or an approved secret store. If Google Search Console domain verification uses a DNS record, configure it in the confirmed DNS zone.

Run from the release directory:

```sh
docker compose --env-file .env.production config --quiet
docker compose --env-file .env.production up -d --build
docker compose --env-file .env.production ps
curl --fail --silent --show-error https://your-verified-domain/api/health
```

The application health endpoint checks the process. Check Supabase authentication, enquiry persistence, notification delivery and the approved malware scanner separately before opening public intake. Check `robots.txt`, `sitemap.xml`, HTTPS redirects and the domain certificate on the public origin.

Schedule the authorised email retry endpoint using a protected system timer or external scheduler. Use a previously verified release to roll back app code. Plan and test database migration rollback independently. Keep Caddy's certificate volume across deployments.

