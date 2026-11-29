# Frontend network performance

The six existing first-party photographs are now imported as WebP derivatives (maximum dimension 1920 pixels, quality 84). Original JPEGs remain in source control; no images were replaced with unrelated content. Secondary route components use React.lazy with a page-level Suspense fallback; the home page, navigation, and existing authentication guards are unchanged.

## Local build measurements

- Six imported photos: 5,957,840 to 1,301,494 bytes.
- Initial static JavaScript dependency graph: 1,053,482 to 537,154 bytes uncompressed; estimated gzip 287,357 to 154,878 bytes.
- Dynamic manifest entries: 20.

Measurements use the locked dependencies and Vite production manifests. Gzip is an estimate, not an observed network transfer. Routes load code on demand; total downloaded code depends on navigation and cache. TypeScript and production build passed. Browser navigation, visual comparison and hosted candidate acceptance remain required. This optimization is independent of the historical HTTP 429 incident.

## Clean production preview

A fresh indexed-source build emitted no duplicate original hero JPEG. Six WebP assets total 1,301,494 bytes; initial static JavaScript gzip estimate 154,865 bytes; 20 dynamic entries. The built frontend and same-origin property API returned HTTP 200 using the isolated local backend. Browser interaction and visual acceptance remain pending; no hosted deployment was performed. Original JPEG source files remain preserved.

## Final local browser acceptance

2026-11-29T13:52:41.448063+00:00 — Local production preview served all manifest JavaScript, CSS and listed assets byte-for-byte; property API returned valid JSON. The operator confirmed homepage imagery, public route navigation, mobile/desktop layout, local authentication, protected dashboard, reload and logout. These are manual browser attestations, not automated browser results. Hosted candidate deployment and original intermittent HTTP 429 root cause remain unverified.
