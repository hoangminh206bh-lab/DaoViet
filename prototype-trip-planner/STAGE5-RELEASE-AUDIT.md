# Stage 5 release audit — cost reconciliation and handoff

**Audit date:** 2026-12-16 UTC
**Branch:** `arena/cc51f3c9-daoviet`
**Scope:** Stage 5 release audit only; no Stage 6 work.

## Main sync and preservation

- Fetched and verified `origin/main` at `958f0a73c4085b64a1099176c2a6c02d03714f7f`. It was synced into this feature branch; the feature branch is descended from that commit. No merge into `main` was performed.
- The contact-form files (`lienhe.html`, `js/lienhe.js`, `css/lienhe.css`, and `lienhe-thanhcong.html`) match `origin/main` and were not changed in this audit.
- The verified pre-integration backup remains at `.git/arena-backups/stage5-pre-main.patch`, SHA-256 `9462d1b70d319b2c4ba327967ede25fe17c2818913a410ea0785568c49e4abc5`.
- Annotated backup tag `backup-stage5-pre-release-20261216-353fa1f` was pushed and verified on GitHub; it points to exact commit `353fa1ff6cf97678d1f974e262b33605d59f67fb`. The tag preserves the pre-release commit, not uncommitted working-tree files. No separate backup branch was created because this Arena session is pinned to its current branch.
- Immediately before merging PR #29, annotated tag `backup-main-before-stage5-merge-20261216-958f0a7` was pushed and verified; it points to the then-current `main` SHA `958f0a73c4085b64a1099176c2a6c02d03714f7f`.
- `.arena/` and `prototype-vung-tau-depth/` remain excluded. The existing planner handoff in `js/vung-tau-detail.js` is part of the Stage 1–5 integration. After PR #29 merged, a clean-main regression run exposed that the tracked integration check expected a clear reference-location Maps label and caveat; a minimal follow-up correction was made to that detail runtime. It changes no place data, tour code, or EmailJS behavior.

## Reproduced mismatch

- **Bạch Dinh:** two travelers × the source-backed 30,000 VND/person standard rate = **60,000 VND** group estimate. In the pre-audit runtime, removing Bạch Dinh left 30,000 VND/person in the field and 60,000 VND in the total while the itinerary had no priced ticket.
- **Datanla:** two adults on the Thác 1 admission option = **160,000 VND**. In the pre-audit runtime, changing the trip party from two to three left 160,000 VND in the total, with no “Cần rà soát” state (although the old summary noted one unpriced guest).

## Implemented reconciliation behavior

- New and updated amounts record whether they were **Bạn nhập** or **Ước tính Dạo Việt**. Older saved values with no provenance are labeled as legacy/unknown and preserved, never silently converted or discarded.
- Calculator snapshots cover verified itinerary tickets, fuel distance/consumption/price, lodging rooms/nights/rate, and the Datanla offer, traveler counts, party size, planned-place state, and source-check date. Datanla calculator inputs are saved separately from the applied estimate, so a changed form remains visible as a mismatch after draft or saved-plan reload.
- A mismatch shows **“Cần rà soát”** with a reason next to the affected cost. The amount remains saved. While unresolved, that amount is excluded from the total and print summary; the total is explicitly qualified. The user can update, keep, or remove it. Update/removal require explicit confirmation; keeping a stale amount remains visibly qualified in the total.
- If no verified ticket remains in the itinerary, updating the ticket estimate leaves that field blank—not 0 VND and not a claim that tickets are free.
- Manual values are not automatically changed or cleared. A calculator can replace an existing amount only after a confirmation prompt; editing a calculated amount makes it user-owned.

## Validation results

- `node scripts/build-destinations.cjs` — PASS; root planner and generated routes rebuilt.
- All repository regression checks passed: destination count/data, coordinates, planner integration, Stage 3, Stage 4, the new `check-trip-planner-cost-reconciliation.cjs`, favorites, homepage fallback, personal-card layout, personalization history, and personalization ranking.
- `node --check` passed for the changed planner and build/test scripts; `git diff --check` passed.
- Playwright against the local Stage 5 preview reproduced both pre-audit cases using the pre-audit planner runtime, then verified the new ticket and Datanla review paths, explicit update/keep/remove behavior, user-entered amount preservation, fuel-input changes, day/night changes, suggestion refreshes, and Datanla place removal.
- Save/reload and reopening a saved plan preserved unresolved review state and amounts. A manually entered 111,000 VND/person ticket cost stayed at 222,000 VND for two travelers after Bạch Dinh was removed; canceling a calculator overwrite preserved the manual value.
- Datanla form-state persistence was explicitly tested: after applying 160,000 VND for two adults and changing the calculator to one adult, save/reload restored the one-adult form and kept the old estimate flagged and excluded. Canceling the update preserved that state; confirming it replaced the estimate with 80,000 VND, which stayed current after reload.
- The Datanla “keep” action retained the qualified 160,000 VND subtotal and persisted the keep decision across reload. Canceling “remove” preserved the pending estimate; confirming “remove” cleared only that estimate and retained the entered calculator form.
- Other Datanla checks: changing the party from two to three and removing Datanla from the itinerary surfaced a review. Updating for three travelers retained the 160,000 VND known subtotal and explicitly left one guest unpriced.
- Fuel check: 100 km × 8 L/100 km × 25,000 VND/L produced 200,000 VND; changing distance to 200 km marked the stored value for review and offered 400,000 VND. Lodging checks flagged both auto-updated nights after changing trip days and a directly edited night count; manually set nights remained independent when day count later changed.
- Responsive browser checks at 1440, 768, 390, and 320 CSS px reported no horizontal overflow, including the expanded review controls.
- Detail handoff routes, favorites preservation, and the contact form were checked. Contact-form validation/honeypot behavior passed, and a local EmailJS stub exercised the success path; **no real EmailJS request or email delivery was made**.
- Google Maps and Booking.com link generation, hosts, and query values were checked without navigating to external services.

## Environment limitations and publication

- The local Leaflet library and map container initialized, but **0 of 9 OSM tiles loaded**; tile requests failed with `net::ERR_CONNECTION_CLOSED` in this sandbox. Live OSM tile availability is therefore not accepted by this audit.
- External Google Maps/Booking.com navigation and live EmailJS delivery were not tested because the sandbox does not permit those outbound hosts. Their URLs and local form behavior were checked only.
- No new screenshots were added to the repository. This audit report is excluded from GitHub Pages output by `_config.yml`; existing QA assets remain excluded as before.

## Post-merge verification and narrow correction

- PR #29 merged to `main` as `b754ee1d074deb732266d27c061ce29817ba6321`.
- GitHub Pages workflow `50057377444` built and deployed successfully from that exact SHA; GitHub Pages API reports `status: built`, and deployment status is `success` at `https://hoangminh206bh-lab.github.io/DaoViet/`.
- Direct HTTP/browser access to the public `github.io` host is unavailable from this sandbox. Downloading the Pages artifact also redirects to an Azure blob host outside the allowed network, so the public `lap-ke-hoach.html` route and live external services were not directly exercised here. Deployment status is verified from GitHub, not represented as a direct site-content check.
- Testing a clean archive of merged `main` surfaced a tracked integration assertion that was failing: the Vũng Tàu detail runtime lacked the reference-location Maps label/caveat expected by `check-trip-planner-integration.cjs`. A minimal correction is now included in the follow-up worktree: current reference pins are labeled as reference locations; verified access points are labeled separately. It does not modify place data, tour code, or EmailJS.
- With that correction, the full local regression suite and browser detail-to-planner handoff check pass. The browser validated the Google Maps search URL/host only; no external navigation was performed. OSM tile requests remain blocked in this environment.
- GitHub Actions emitted a Node.js 20 deprecation warning for `actions/upload-artifact@v4`; the build and deployment jobs still completed successfully.
