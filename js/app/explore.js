// Dạo Việt — Explore & Filter All Places (Pure Vanilla ES Module)
import {
  INTERESTS, MACROS, PLACES, REGIONS, esc, loadCoreData, norm, placeName,
  placeShort, regionById, regionName, thumb,
} from "./data.js";
import { langStore, prefStore } from "./store.js";
import { placeScore } from "./reco.js";
import { favBtnHtml, icon, imgHtml, initShell, observeReveals, selectBtnHtml, t } from "./shell.js";

const PAGE_SIZE = 30;
const params = new URLSearchParams(location.search);

const state = {
  q: params.get("q") || "",
  macro: params.get("m") || "",
  region: params.get("r") || "",
  interest: params.get("i") || "",
  onlyImg: params.get("img") === "1",
  sort: params.get("sort") || "default",
  limit: PAGE_SIZE,
};

function syncUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set("q", state.q);
  if (state.macro) p.set("m", state.macro);
  if (state.region) p.set("r", state.region);
  if (state.interest) p.set("i", state.interest);
  if (state.onlyImg) p.set("img", "1");
  if (state.sort && state.sort !== "default") p.set("sort", state.sort);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `./kham-pha.html?${qs}` : "./kham-pha.html");
}

function getFiltered() {
  const lang = langStore.get();
  const nq = norm(state.q);
  const prefs = prefStore.get();
  let list = PLACES.filter((p) => {
    const r = regionById(p.r);
    if (state.macro && r?.macro !== state.macro) return false;
    if (state.region && p.r !== state.region) return false;
    if (state.interest && !p.i.includes(state.interest)) return false;
    if (state.onlyImg && !p.img) return false;
    if (nq) {
      const hay = norm(`${p.n} ${placeName(p, lang)} ${(p.aka || []).join(" ")} ${r?.name || ""} ${regionName(r, lang)} ${p.s}`);
      if (!hay.includes(nq)) return false;
    }
    return true;
  });

  if (state.sort === "fit") {
    list = [...list].sort((a, b) => placeScore(b, prefs) - placeScore(a, prefs));
  } else if (state.sort === "az") {
    list = [...list].sort((a, b) => placeName(a, lang).localeCompare(placeName(b, lang), lang));
  }
  return list;
}

function renderResults() {
  const lang = langStore.get();
  const list = getFiltered();
  const shown = list.slice(0, state.limit);

  const countEl = document.getElementById("ex-count");
  if (countEl) countEl.textContent = t("count.places", { n: list.length });

  const grid = document.getElementById("ex-grid");
  if (!grid) return;

  if (!list.length) {
    grid.innerHTML = `<div class="notice" style="grid-column:1/-1;">${esc(t("explore.empty"))}</div>`;
    const moreWrap = document.getElementById("ex-more-wrap");
    if (moreWrap) moreWrap.innerHTML = "";
    return;
  }

  grid.innerHTML = shown.map((p) => {
    const r = regionById(p.r);
    return `
      <article class="place-card reveal">
        <div class="place-card__media">
          <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" style="display:block;width:100%;height:100%;">
            ${imgHtml(p.img ? thumb(p.id) : null, placeName(p, lang), { cls: "h-full", tint: r?.theme?.[0] || "#2e3b36", style: "width:100%;height:100%;" })}
          </a>
          <div class="place-card__actions">
            ${favBtnHtml(p.id, { light: true })}
            ${selectBtnHtml(p.id, { light: true })}
          </div>
        </div>
        <div class="place-card__body">
          <p class="eyebrow text-seal" style="font-size:.68rem;">
            <a href="./vung-dat.html?r=${encodeURIComponent(p.r)}" style="text-decoration:none;">${esc(regionName(r, lang))}</a>
          </p>
          <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" class="place-card__title" style="margin-top:4px;">${esc(placeName(p, lang))}</a>
          <p class="text-ink-2" style="margin-top:6px;font-size:.86rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
            ${esc(placeShort(p, lang))}
          </p>
        </div>
      </article>`;
  }).join("");

  const moreWrap = document.getElementById("ex-more-wrap");
  if (moreWrap) {
    if (list.length > shown.length) {
      moreWrap.innerHTML = `<button type="button" id="ex-more-btn" class="btn">${esc(t("more.n", { n: list.length - shown.length }))}</button>`;
      moreWrap.querySelector("#ex-more-btn").addEventListener("click", () => {
        state.limit += PAGE_SIZE;
        renderResults();
      });
    } else {
      moreWrap.innerHTML = "";
    }
  }
  observeReveals(grid);
}

function renderPage() {
  const lang = langStore.get();
  document.title = `${t("nav.explore")} — Dạo Việt`;
  const root = document.getElementById("explore-root");

  const filteredRegions = state.macro ? REGIONS.filter((r) => r.macro === state.macro) : REGIONS;

  root.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(t("nav.explore"))}</p>
        <h1 class="page-title balance">${esc(t("explore.title"))}</h1>
        <p class="text-ink-2" style="margin-top:10px;max-width:600px;">${esc(t("foot.stats", { p: PLACES.length, r: REGIONS.length }))}</p>
      </div>
    </section>

    <section class="wrap" style="padding-top:12px;">
      <div class="filter-bar">
        <div>
          <label class="sr-only" for="ex-q">${esc(t("search"))}</label>
          <input id="ex-q" type="search" class="field" value="${esc(state.q)}" placeholder="${esc(t("hero.search.ph"))}" autocomplete="off">
        </div>
        <div>
          <label class="sr-only" for="ex-macro">${esc(t("macro.all"))}</label>
          <select id="ex-macro" class="field">
            <option value="">${esc(t("all"))} — Bắc / Trung / Nam</option>
            ${MACROS.map((m) => `<option value="${m.id}"${state.macro === m.id ? " selected" : ""}>${esc(t(m.key))}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="sr-only" for="ex-region">${esc(t("region"))}</label>
          <select id="ex-region" class="field">
            <option value="">${esc(t("all"))} (${filteredRegions.length})</option>
            ${filteredRegions.map((r) => `<option value="${r.id}"${state.region === r.id ? " selected" : ""}>${esc(regionName(r, lang))}</option>`).join("")}
          </select>
        </div>
        <div>
          <label class="sr-only" for="ex-sort">${esc(t("sort"))}</label>
          <select id="ex-sort" class="field">
            <option value="default"${state.sort === "default" ? " selected" : ""}>${esc(t("sort.default"))}</option>
            <option value="fit"${state.sort === "fit" ? " selected" : ""}>${esc(t("sort.fit"))}</option>
            <option value="az"${state.sort === "az" ? " selected" : ""}>A → Z</option>
          </select>
        </div>
      </div>

      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-bottom:18px;border-bottom:1px solid var(--line);">
        <button type="button" class="chip" data-ex-int="" aria-pressed="${state.interest === ""}">${esc(t("all"))}</button>
        ${INTERESTS.slice(0, 10).map((i) => `<button type="button" class="chip" data-ex-int="${i}" aria-pressed="${state.interest === i}">${esc(t("int." + i))}</button>`).join("")}
        <label style="margin-left:auto;display:inline-flex;align-items:center;gap:6px;font-size:.84rem;cursor:pointer;">
          <input id="ex-img" type="checkbox"${state.onlyImg ? " checked" : ""}> ${esc(t("filter.img"))}
        </label>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;padding-block:16px;">
        <p id="ex-count" class="eyebrow text-mute"></p>
        ${(state.q || state.macro || state.region || state.interest || state.onlyImg)
          ? `<button type="button" id="ex-reset" class="btn btn-sm">${esc(t("reset"))}</button>` : ""}
      </div>

      <div id="ex-grid" class="place-grid"></div>
      <div id="ex-more-wrap" style="text-align:center;margin-top:36px;"></div>
    </section>
  `;

  root.querySelector("#ex-q").addEventListener("input", (e) => { state.q = e.target.value; state.limit = PAGE_SIZE; syncUrl(); renderResults(); });
  root.querySelector("#ex-macro").addEventListener("change", (e) => { state.macro = e.target.value; state.region = ""; state.limit = PAGE_SIZE; syncUrl(); renderPage(); });
  root.querySelector("#ex-region").addEventListener("change", (e) => { state.region = e.target.value; state.limit = PAGE_SIZE; syncUrl(); renderResults(); });
  root.querySelector("#ex-sort").addEventListener("change", (e) => { state.sort = e.target.value; state.limit = PAGE_SIZE; syncUrl(); renderResults(); });
  root.querySelector("#ex-img").addEventListener("change", (e) => { state.onlyImg = e.target.checked; state.limit = PAGE_SIZE; syncUrl(); renderResults(); });
  root.querySelectorAll("[data-ex-int]").forEach((b) => b.addEventListener("click", () => {
    state.interest = b.dataset.exInt;
    state.limit = PAGE_SIZE;
    syncUrl();
    renderPage();
  }));
  const resetBtn = root.querySelector("#ex-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      Object.assign(state, { q: "", macro: "", region: "", interest: "", onlyImg: false, sort: "default", limit: PAGE_SIZE });
      syncUrl();
      renderPage();
    });
  }

  renderResults();
}

loadCoreData().then(() => {
  initShell({ active: "explore", onLangChange: renderPage });
  renderPage();
});
