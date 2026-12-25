// Dạo Việt — Favorites & Travel Journal Controller (Pure Vanilla ES Module)
import { PLACES, REGIONS, esc, loadCoreData, placeById, placeName, placeShort, regionById, regionName, thumb } from "./data.js";
import { favStore, importToPlan, journalStore, langStore, newId, sortedByRegion, visitedStore } from "./store.js";
import { favBtnHtml, hydrateImages, icon, imgHtml, initShell, showLoadError, selectBtnHtml, t } from "./shell.js";

const mode = document.body.dataset.page === "journal" ? "journal" : "fav";
let statusMsg = "";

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
        <div class="place-card__actions">${favBtnHtml(id, { light: true })}${selectBtnHtml(id, { light: true })}</div>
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
      <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;">
        <div>
          <p class="eyebrow text-seal">${esc(t("nav.fav"))}</p>
          <h1 class="page-title">${esc(t("nav.fav"))} (${favs.length})</h1>
        </div>
        ${favs.length ? `<button type="button" id="fv-to-plan" class="btn btn-solid">${esc(t("dock.import"))}</button>` : ""}
      </div>
    </section>

    <section class="wrap" style="padding-top:28px;">
      ${statusMsg ? `<div class="notice notice-ok" role="status" style="margin-bottom:20px;">${esc(statusMsg)} <a href="./chuyen-di.html">${esc(t("plan.open"))}</a></div>` : ""}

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
  const btn = root.querySelector("#fv-to-plan");
  if (btn) btn.addEventListener("click", () => {
    const res = importToPlan(favStore.get());
    statusMsg = t("dock.done", { a: res.added, s: res.skipped });
    renderFavs();
  });
}

function renderJournal() {
  const lang = langStore.get();
  document.title = `${t("nav.journal")} — Dạo Việt`;
  const entries = journalStore.get();
  const root = document.getElementById("personal-root");
  const today = new Date().toISOString().slice(0, 10);

  root.innerHTML = `
    <section class="page-head">
      <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;">
        <div>
          <p class="eyebrow text-seal">${esc(t("nav.journal"))}</p>
          <h1 class="page-title">${esc(t("tools.journal"))}</h1>
          <p class="text-ink-2" style="margin-top:8px;max-width:600px;">${esc(t("tools.journal.d"))}</p>
        </div>
        <button type="button" id="jn-print" class="btn no-print">${icon("print", 16)} ${esc(t("print.journal"))}</button>
      </div>
    </section>

    <section class="wrap" style="padding-top:28px;display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));align-items:start;">
      <form id="jn-form" class="contact-card no-print" style="display:flex;flex-direction:column;gap:14px;">
        <h2 class="font-display" style="font-size:1.5rem;font-weight:400;">${esc(t("journal.new"))}</h2>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <label>
            <span class="eyebrow text-mute">${esc(t("date"))}</span>
            <input id="jn-date" type="date" class="field" value="${today}" style="margin-top:4px;">
          </label>
          <label>
            <span class="eyebrow text-mute">${esc(t("place"))}</span>
            <select id="jn-place" class="field" style="margin-top:4px;">
              <option value="">—</option>
              ${PLACES.map((p) => `<option value="${esc(p.id)}">${esc(placeName(p, lang))}</option>`).join("")}
            </select>
          </label>
        </div>
        <label>
          <span class="eyebrow text-mute">${esc(t("title"))}</span>
          <input id="jn-title" type="text" class="field" maxlength="140" required style="margin-top:4px;">
        </label>
        <label>
          <span class="eyebrow text-mute">${esc(t("journal.text"))}</span>
          <textarea id="jn-text" class="field" required style="margin-top:4px;"></textarea>
        </label>
        <button type="submit" class="btn btn-solid" style="align-self:flex-start;">${esc(t("save"))}</button>
      </form>

      <div style="display:flex;flex-direction:column;gap:16px;">
        ${entries.length ? entries.map((e) => {
          const p = e.place ? placeById(e.place) : null;
          return `
            <article class="planner-day" style="margin:0;">
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px;">
                <p class="eyebrow text-seal">${esc(e.date)}${p ? ` · <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" style="text-decoration:none;">${esc(placeName(p, lang))}</a>` : ""}</p>
                <button type="button" class="icon-btn no-print" data-jn-del="${esc(e.id)}" aria-label="${esc(t("delete"))}">${icon("trash", 16)}</button>
              </div>
              ${e.title ? `<h3 class="font-display" style="font-size:1.45rem;margin-top:6px;">${esc(e.title)}</h3>` : ""}
              <p style="margin-top:8px;white-space:pre-line;color:var(--ink-2);">${esc(e.text)}</p>
            </article>`;
        }).join("") : `<div class="notice">${esc(t("journal.empty"))}</div>`}
      </div>
    </section>
  `;

  root.querySelector("#jn-print").addEventListener("click", () => window.print());
  root.querySelector("#jn-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const text = root.querySelector("#jn-text").value.trim();
    if (!text) return;
    journalStore.set((prev) => [{
      id: newId(),
      date: root.querySelector("#jn-date").value || today,
      place: root.querySelector("#jn-place").value,
      title: root.querySelector("#jn-title").value.trim(),
      text,
    }, ...prev]);
    renderJournal();
  });
  root.querySelectorAll("[data-jn-del]").forEach((b) => b.addEventListener("click", () => {
    journalStore.set((prev) => prev.filter((x) => x.id !== b.dataset.jnDel));
    renderJournal();
  }));
}

const render = () => (mode === "journal" ? renderJournal() : renderFavs());

loadCoreData().then(() => {
  initShell({ active: mode, onLangChange: render });
  favStore.subscribe(() => { if (mode === "fav") renderFavs(); });
  render();
}).catch((err) => showLoadError("personal-root", mode, err));
