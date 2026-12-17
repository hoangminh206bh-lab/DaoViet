# Stage 5 acceptance — website integration

**Status: PASS for local integration and responsive smoke checks.** No production deployment or third-party service was exercised.

## Entry and navigation

- `lap-ke-hoach.html` is generated from `prototype-trip-planner/index.html` by `node scripts/build-destinations.cjs`; rerunning the generator leaves the route deterministic.
- The root planner page loads its styles, shared catalog, personalization core, Leaflet assets and planner modules from valid site-root paths. Its place-detail links resolve to the site's root dynamic routes.
- Homepage nav and hero, Đà Lạt/Vũng Tàu overview heroes, all 23 generated static detail pages, and both dynamic detail views link to the planner.
- Detail handoffs use `?add=<region>:<id>`. Catalog validation rejects unknown IDs; the query is removed after handling; an existing stop is focused rather than duplicated. Adding a place from the other region preserves existing stops and switches the trip to both regions, keeping the cross-region warning visible.
- The planner can import matching saved favorites into the active day. Existing stops and skipped items are not duplicated; shared favorite IDs remain unchanged.
- Preferences, budget, saved plans and privacy sit in an advanced rail. Lodging follows the stop list, route tools follow the active-day content, and the mobile layout remains single-column.

## Automated checks

- `node scripts/build-destinations.cjs` — PASS; regenerated the 23 static details, sitemap/robots, and root planner entry.
- `node scripts/check-trip-planner-integration.cjs` — PASS; checks the root route, local assets, IDs, navigation/handoffs, all static detail links, dynamic detail runtimes, sitemap and Pages exclusions.
- Repository regressions — PASS: `check-vung-tau-data.js`, `check-destinations-count.cjs`, `check-personalization-data.cjs`, `test-personalization.cjs`, `test-personalization-history.cjs`, `test-favorites-integration.cjs`, `test-home-region-fallback.cjs`, `test-personal-card-layout.cjs`, `check-trip-planner-coordinates.cjs`, `check-trip-planner-stage3.cjs`, and `check-trip-planner-stage4.cjs`.
- `node --check` — PASS for changed runtime and build/test JavaScript files.

## Browser smoke checks

Run against the local static server on port 4188 with Chromium/Playwright installed outside the repository.

- Root planner and `/prototype-trip-planner/` QA preview loaded all **23** catalog entries. No JavaScript page errors or failed local asset requests were observed.
- Tested planner at **1440, 1020, 720, 390 and 320 CSS px**; no horizontal overflow. The homepage and both regional overview pages were also checked at 1440, 390 and 320 px; their planner CTAs remained present and none overflowed. The tablet/mobile rails and the stop → lodging → route-tools order were inspected.
- Verified Đà Lạt and Vũng Tàu query handoffs, malformed handoff rejection, one-shot query cleanup, duplicate-stop avoidance, cross-region preservation, and favorite import for both regions without changing the shared favorites list.
- Followed planner links from the dynamic Đà Lạt detail, dynamic Vũng Tàu detail, and a generated static Đà Lạt detail; all resolve to `lap-ke-hoach.html` with the expected place key.
- Google Fonts requests were blocked for this isolated smoke run. No OSM tiles or external map/booking navigation were requested.

## Visual evidence

- Desktop viewport, 1440 × 1000: [`qa/stage5-desktop-viewport.png`](qa/stage5-desktop-viewport.png)
- Desktop full-page capture: [`qa/stage5-desktop.png`](qa/stage5-desktop.png)
- Mobile full-page capture, 390 px wide: [`qa/stage5-mobile.png`](qa/stage5-mobile.png)

## Not covered

No live GitHub Pages deployment, real navigation to Google Maps/Booking.com, OSM tile request, screen-reader audit, keyboard/drag interaction re-certification, real-device test, Safari/Firefox check, or venue/site fact validation was performed as part of Stage 5.
