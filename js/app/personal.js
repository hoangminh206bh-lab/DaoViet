// Dạo Việt — Trang Yêu thích (Pure Vanilla ES Module)
import { REGIONS, esc, loadCoreData, placeById, placeName, placeShort, regionById, regionName, thumb } from "./data.js";
import { favStore, langStore, sortedByRegion, visitedStore } from "./store.js";
import { favBtnHtml, hydrateImages, imgHtml, initShell, showLoadError, t } from "./shell.js";

const SUGGEST_REGIONS = ["hoi-an", "ha-long", "ninh-binh", "hue", "phu-quoc", "sa-pa"];

function cardHtml(id) {
  const lang = langStore.get();
  const p = placeById(id);
  const r = regionById(p.r);
  return `
    <article class="place-card">
      <div class="place-card__media">
        <a href="./dia-danh.html?id=${encodeURIComponent(id)}" style="display:block;width:100%;height:100%;">
          ${imgHtml(p.img ? thumb(id) : null, placeName(p, lang), { tint: r?.theme?.[0] || "#2e3b36", style: "width:100%;height:100%;" })}
        </a>
        <div class="place-card__actions">${favBtnHtml(id, { light: true })}</div>
      </div>
      <div class="place-card__body">
        <p class="eyebrow text-seal" style="font-size:.66rem;">${esc(regionName(r, lang))}</p>
        <a href="./dia-danh.html?id=${encodeURIComponent(id)}" class="place-card__title" style="margin-top:4px;">${esc(placeName(p, lang))}</a>
        <p class="text-ink-2" style="margin-top:6px;font-size:.86rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(placeShort(p, lang))}</p>
      </div>
    </article>`;
}

function renderFavs() {
  const lang = langStore.get();
  document.title = `${t("nav.fav")} — Dạo Việt`;
  const favs = sortedByRegion(favStore.get());
  const visited = sortedByRegion(visitedStore.get());
  const root = document.getElementById("personal-root");

  root.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(t("nav.fav"))}</p>
        <h1 class="page-title">${esc(t("nav.fav"))} (${favs.length})</h1>
      </div>
    </section>

    <section class="wrap" style="padding-top:28px;">
      ${favs.length ? `
        <div class="place-grid">
          ${favs.map(cardHtml).join("")}
        </div>` : `
        <div class="notice">${esc(t("fav.empty"))}. ${esc(t("fav.hint"))} <a href="./kham-pha.html">${esc(t("nav.explore"))} →</a></div>
        <div class="place-grid" id="fv-suggest" style="margin-top:20px;">${SUGGEST_REGIONS.map((rid) => cardHtml(REGIONS.find((r) => r.id === rid).hero)).join("")}</div>`}

      ${visited.length ? `
        <section style="margin-top:56px;">
          <h2 class="font-display" style="font-size:2rem;font-weight:300;border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("visited.yes"))} (${visited.length})</h2>
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;">
            ${visited.map((id) => `<a href="./dia-danh.html?id=${encodeURIComponent(id)}" class="chip" style="text-decoration:none;">${esc(placeName(placeById(id), lang))}</a>`).join("")}
          </div>
        </section>` : ""}
    </section>
  `;

  hydrateImages(root);
}

loadCoreData().then(() => {
  initShell({ active: "fav", onLangChange: renderFavs });
  favStore.subscribe(renderFavs);
  visitedStore.subscribe(renderFavs);
  renderFavs();
}).catch((err) => showLoadError("personal-root", "fav", err));
