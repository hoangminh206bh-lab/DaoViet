// Dạo Việt — Credits & Data Sources Page Controller (Pure Vanilla ES Module)
import { PLACES, REGIONS, esc, loadCoreData, loadCredits, norm, placeById, placeName, regionById, regionName } from "./data.js";
import { langStore } from "./store.js";
import { initShell, showLoadError, t } from "./shell.js";

let allCredits = [];
let filterQ = "";
const PAGE = 60;
let shown = PAGE;
const SITES = [["Wikimedia Commons", "https://commons.wikimedia.org/"], ["Pexels", "https://www.pexels.com/"], ["Flickr", "https://www.flickr.com/"], ["YouTube", "https://www.youtube.com/"], ["Unsplash", "https://unsplash.com/"]];
const sameSource = (a, b) => ["id", "author", "license", "sourceUrl"].every((k) => a[k] === b[k]);

function renderList() {
  const lang = langStore.get();
  const nq = norm(filterQ);
  const labelOf = (c) => {
    const p = placeById(c.id);
    return p ? placeName(p, lang) : c.name;
  };
  const rows = nq
    ? allCredits.filter((c) => {
        const r = regionById(c.region);
        return norm(`${labelOf(c)} ${c.name} ${r ? regionName(r, lang) : ""} ${c.author || ""} ${c.license || ""} ${c.region}`).includes(nq);
      })
    : allCredits;

  const listEl = document.getElementById("cr-list");
  const countEl = document.getElementById("cr-count");

  // Nhiều ảnh lấy từ cùng một nguồn thì gộp một dòng, ghi số ảnh
  const lines = [];
  rows.forEach((c) => {
    const same = lines.find((x) => sameSource(x.c, c));
    if (same) same.n += 1; else lines.push({ c, n: 1 });
  });
  if (countEl) countEl.textContent = `(${t(lines.length < rows.length ? "cr.count.rows" : "cr.count", { n: rows.length, m: lines.length })})`;
  if (!listEl) return;

  const moreEl = document.getElementById("cr-more");
  moreEl.hidden = lines.length <= shown;
  moreEl.textContent = t("more.n", { n: lines.length - shown });
  listEl.innerHTML = lines.slice(0, shown).map(({ c, n }) => {
    const r = regionById(c.region);
    return `
      <li style="display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);font-size:.88rem;">
        <div>
          <a href="./dia-danh.html?id=${encodeURIComponent(c.id)}" style="font-weight:500;">${esc(labelOf(c))}</a>
          ${r ? ` <span class="text-mute">(${esc(regionName(r, lang))})</span>` : ""}${n > 1 ? ` <span class="text-mute">×${n}</span>` : ""}
        </div>
        <div class="text-mute" style="font-size:.82rem;">
          ${esc(c.author || "—")} · ${c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noreferrer">${esc(c.license)}</a>` : esc(c.license || "—")}
          ${c.sourceUrl ? ` · <a href="${esc(c.sourceUrl)}" target="_blank" rel="noreferrer">${esc(t("source"))} ↗</a>` : ""}
        </div>
      </li>`;
  }).join("");
}

function renderPage() {
  document.title = `${t("nav.credits")} — Dạo Việt`;
  const root = document.getElementById("credits-root");
  root.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(t("nav.credits"))}</p>
        <h1 class="page-title">${esc(t("cr.data"))}</h1>
        <p class="text-ink-2" style="margin-top:8px;max-width:660px;">${esc(t("foot.stats", { p: PLACES.length, r: REGIONS.length }))}</p>
      </div>
    </section>

    <section class="wrap" style="padding-top:32px;display:flex;flex-direction:column;gap:24px;">
      <div class="planner-day" style="margin:0;">
        <ul style="list-style:disc;padding-left:20px;display:flex;flex-direction:column;gap:10px;font-size:.95rem;color:var(--ink-2);">
          <li>${esc(t("cr.d1"))} <strong>Dạo Việt</strong>.</li>
          <li>${esc(t("cr.d2", { p: PLACES.length }))}</li>
          <li>${esc(t("cr.d3"))} ${SITES.map(([name, url]) => `<a href="${url}" target="_blank" rel="noreferrer">${name}</a>`).join(", ")}.</li>
          <li>${esc(t("cr.d4"))} <a href="https://www.naturalearthdata.com/" target="_blank" rel="noreferrer">Natural Earth</a>, <a href="https://openfreemap.org/" target="_blank" rel="noreferrer">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>, <a href="https://leafletjs.com/" target="_blank" rel="noreferrer">Leaflet</a>.</li>
          <li>${esc(t("cr.d5"))}</li>
          <li><strong>${esc(t("cr.coords"))}:</strong> ${esc(t("cr.coords.d"))}</li>
        </ul>
      </div>

      <div>
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
          <h2 class="font-display" style="font-size:1.8rem;font-weight:400;">${esc(t("cr.images"))} <span id="cr-count" class="text-mute" style="font-family:var(--font-sans);font-size:.9rem;"></span></h2>
          <input id="cr-q" type="search" class="field" style="max-width:300px;" value="${esc(filterQ)}" placeholder="${esc(t("search"))}">
        </div>
        <ul id="cr-list"></ul>
        <button type="button" id="cr-more" class="btn" style="margin-top:18px;" hidden></button>
      </div>
    </section>
  `;

  root.querySelector("#cr-q").addEventListener("input", (e) => { filterQ = e.target.value; shown = PAGE; renderList(); });
  root.querySelector("#cr-more").addEventListener("click", () => { shown = Infinity; renderList(); });
  renderList();
}

Promise.all([loadCoreData(), loadCredits().catch(() => [])]).then(([, credits]) => {
  allCredits = credits || [];
  initShell({ active: "credits", onLangChange: renderPage });
  renderPage();
}).catch((err) => showLoadError("credits-root", "credits", err));
