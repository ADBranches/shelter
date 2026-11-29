# Network configuration and release acceptance

## Baseline and scope
Local frontend, backend, PostgreSQL and seven migrations passed startup smoke testing. On 29 November 2026 the hosted frontend returned 200 and both its API rewrite and Cloudflare Worker returned 429 with a plain-text body. Reports were labelled Wi-Fi, MTN and Airtel, but network identity was not independently verified. No evidence establishes excessive user traffic or an ISP-specific cause.

The private CORS entry and hardcoded two-hop trust setting are removed from application defaults. Vite loads the documented development proxy target from its environment files. The production rewrite and session/payment routes are unchanged. R2 credential fallbacks are removed; the owner must revoke and rotate exposed credentials and inspect Git history. Never commit secrets.

## Environment contract
Local: set CORS_ORIGIN to exact local frontend origin(s), TRUST_PROXY_HOPS=0, and DATABASE_URL and DIRECT_URL to an isolated local database. Generate four unique JWT secrets of at least 32 characters. Keep R2, Stripe and Mailjet disabled unless using isolated test resources. Production: explicitly configure HTTPS CORS origins including all supported frontends, TRUST_PROXY_HOPS after verifying ingress, APP_URL and existing secrets in hosting settings. Verify shortest ingress and sanitized forwarded headers, never guess the hop count. An authorized gateway must overwrite client-supplied X-Client-IP and X-Proxy-Secret and use a securely provisioned shared secret. Do not assume CF-Connecting-IP represents the browser behind Vercel. Rate-limit thresholds remain unchanged; IPv6 /64 grouping requires acceptance.

## Infrastructure reconciliation
The production Vercel rewrite targets api-proxy.phillipmwanaweika.workers.dev; the Worker implementation is absent. Obtain its authorized source, non-secret bindings, and redacted logs before importing it. Compare authorized upstream /health and /api/v1/properties with proxy responses and correlate logs. Express marks its own 429 responses with X-Shelter-Error-Source: express-rate-limit; absence does not prove an intermediary generated the response. Consider a direct Vercel-to-backend staging rewrite only after reviewing Worker responsibilities, authorization, and security equivalence. Verify cookies, forwarded identity, rate limits, webhook signatures and media separately. Do not bypass access restrictions.

## Local verification
Use Node 22 and locked npm dependencies. Run node --test tests/network.test.js and npm test from listing-backend with isolated test configuration. At the repository root run npm run lint and npm run build. Start isolated services using the existing database migration procedure; never migrate production for a local test.

## Cross-network acceptance
From each independently verified provider, run node scripts/network/smoke.mjs WIFI https://shelter-coral.vercel.app (then MTN and Airtel after changing the actual connection). Optionally append an authorized backend HTTPS origin. Save output outside Git. A nonzero exit indicates a failed check; do not repeatedly probe a 429. Compare response codes, JSON shape and request identifiers. Browser-test registration, login, refresh, logout, listings and media using authorized test accounts and non-production integrations.

No production rollout until configuration is provisioned, local regression passes, upstream and proxy behaviour are understood, and verified networks pass hosted acceptance. Record rollback configuration before routing changes. Reconcile the existing documentation as infrastructure is verified.

## Database migration reconciliation

The seven historical migrations did not create the account-approval fields or notification table required by the current Prisma schema. The additive reconciliation migration restores fresh-database parity without rewriting migration history. It preserves the schema's APPROVED default for existing users; the application remains responsible for the approval policy for new accounts. Before any hosted rollout, inspect the actual database schema and migration ledger, verify existing account states, back up the database and reconcile any independently applied changes. Never deploy blindly to a database that already contains these objects.

## Production deployment handoff
See [production deployment handoff](deployment-handoff.md) for the confirmed upstream address, observed results, owner configuration requirements and migration release gate.
