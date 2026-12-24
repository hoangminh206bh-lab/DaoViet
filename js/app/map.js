// Dạo Việt — Interactive Map Page (Pure Vanilla ES Module + Local Leaflet)
import {
  INTERESTS, MACROS, PLACES, REGIONS, esc, hasCoords, loadCoreData, norm,
  placeName, placeShort, regionById, regionName, thumb,
} from "./data.js";
import { langStore } from "./store.js";
import { favBtnHtml, imgHtml, initShell, selectBtnHtml, t } from "./shell.js";

const params = new URLSearchParams(location.search);
const state = {
  q: params.get("q") || "",
  macro: params.get("m") || "",
  region: params.get("r") || "",
  interest: params.get("i") || "",
  activeId: null,
};

let map = null;
let markersLayer = null;
const markerById = new Map();

function getFiltered() {
  const lang = langStore.get();
  const nq = norm(state.q);
  return PLACES.filter((p) => {
    if (!hasCoords(p)) return false;
    const r = regionById(p.r);
    if (state.macro && r?.macro !== state.macro) return false;
    if (state.region && p.r !== state.region) return false;
    if (state.interest && !p.i.includes(state.interest)) return false;
    if (nq) {
      const hay = norm(`${p.n} ${placeName(p, lang)} ${r?.name || ""} ${regionName(r, lang)}`);
      if (!hay.includes(nq)) return false;
    }
    return true;
  });
}

function updateMarkersAndList() {
  const lang = langStore.get();
  const list = getFiltered();
  const countEl = document.getElementById("mp-count");
  if (countEl) countEl.textContent = t("count.places", { n: list.length });

  const listEl = document.getElementById("mp-list");
  if (listEl) {
    listEl.innerHTML = list.length
      ? list.slice(0, 80).map((p) => {
          const r = regionById(p.r);
          return `
            <li style="display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--line);">
              <button type="button" data-mp-focus="${esc(p.id)}" style="flex:1;min-width:0;text-align:left;display:flex;align-items:center;gap:10px;">
                ${imgHtml(p.img ? thumb(p.id) : null, "", { tint: r?.theme?.[1] || "#2e3b36", style: "width:48px;height:38px;border-radius:4px;flex-shrink:0;" })}
                <span style="min-width:0;">
                  <span style="display:block;font-weight:500;font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(placeName(p, lang))}</span>
                  <span class="text-mute" style="display:block;font-size:.76rem;">${esc(regionName(r, lang))}</span>
                </span>
              </button>
              ${selectBtnHtml(p.id)}
            </li>`;
        }).join("")
      : `<li class="notice">${esc(t("explore.empty"))}</li>`;

    listEl.querySelectorAll("[data-mp-focus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = markerById.get(btn.dataset.mpFocus);
        if (m && map) {
          map.setView(m.getLatLng(), Math.max(map.getZoom(), 12), { animate: true });
          m.openPopup();
        }
      });
    });
  }

  if (!map || !window.L) return;
  if (markersLayer) markersLayer.clearLayers();
  markerById.clear();

  const bounds = [];
  list.forEach((p) => {
    const r = regionById(p.r);
    const color = r?.theme?.[1] || "#a8412a";
    const m = window.L.circleMarker([p.lat, p.lng], {
      radius: 7,
      color: "#fff",
      weight: 2,
      fillColor: color,
      fillOpacity: 0.92,
    });
    const popupHtml = `
      <div style="min-width:210px;max-width:260px;font-family:var(--font-sans);">
        <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#a8412a;margin:0 0 2px;">${esc(regionName(r, lang))}</p>
        <p style="font-weight:600;font-size:15px;margin:0 0 6px;">${esc(placeName(p, lang))}</p>
        <p style="font-size:12.5px;color:#4a463d;margin:0 0 10px;line-height:1.45;">${esc(placeShort(p, lang).slice(0, 110))}</p>
        <div style="display:flex;align-items:center;gap:6px;">
          <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" class="btn btn-solid btn-sm" style="color:#f4efe6;text-decoration:none;">${esc(t("read.full"))}</a>
          ${favBtnHtml(p.id)}
          ${selectBtnHtml(p.id)}
        </div>
      </div>`;
    m.bindPopup(popupHtml);
    m.addTo(markersLayer);
    markerById.set(p.id, m);
    bounds.push([p.lat, p.lng]);
  });

  if (bounds.length) {
    map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12 });
  }
}

function renderPage() {
  if (map) { map.remove(); map = null; }
  const lang = langStore.get();
  document.title = `${t("nav.map")} — Dạo Việt`;
  const verifiedTotal = PLACES.filter(hasCoords).length;
  const root = document.getElementById("map-root");

  root.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(t("nav.map"))}</p>
        <h1 class="page-title">${esc(t("tools.map"))}</h1>
        <p class="text-ink-2" style="margin-top:8px;max-width:640px;">${esc(t("tools.map.d"))} (${verifiedTotal}/${PLACES.length})</p>
      </div>
    </section>

    <section class="wrap-wide map-layout">
      <aside style="display:flex;flex-direction:column;gap:12px;">
        <input id="mp-q" type="search" class="field" value="${esc(state.q)}" placeholder="${esc(t("hero.search.ph"))}">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <select id="mp-macro" class="field">
            <option value="">${esc(t("all"))}</option>
            ${MACROS.map((m) => `<option value="${m.id}"${state.macro === m.id ? " selected" : ""}>${esc(t(m.key))}</option>`).join("")}
          </select>
          <select id="mp-region" class="field">
            <option value="">${esc(t("region"))}</option>
            ${REGIONS.map((r) => `<option value="${r.id}"${state.region === r.id ? " selected" : ""}>${esc(regionName(r, lang))}</option>`).join("")}
          </select>
        </div>
        <select id="mp-int" class="field">
          <option value="">${esc(t("pref.interests"))} — ${esc(t("all"))}</option>
          ${INTERESTS.map((i) => `<option value="${i}"${state.interest === i ? " selected" : ""}>${esc(t("int." + i))}</option>`).join("")}
        </select>
        <p id="mp-count" class="eyebrow text-mute"></p>
        <ul id="mp-list" style="max-height:460px;overflow-y:auto;padding-right:4px;"></ul>
      </aside>
      <div>
        <div id="mp-canvas" class="map-canvas" role="region" aria-label="${esc(t("nav.map"))}"></div>
        <p class="text-mute" style="margin-top:8px;font-size:.78rem;">${esc(t("cr.d4"))} OpenStreetMap · ${esc(t("cr.coords.d"))}</p>
      </div>
    </section>
  `;

  if (window.L) {
    map = window.L.map("mp-canvas", { zoomControl: true }).setView([16.0, 106.8], 6);
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);
    markersLayer = window.L.layerGroup().addTo(map);
  }

  root.querySelector("#mp-q").addEventListener("input", (e) => { state.q = e.target.value; updateMarkersAndList(); });
  root.querySelector("#mp-macro").addEventListener("change", (e) => { state.macro = e.target.value; state.region = ""; renderPage(); });
  root.querySelector("#mp-region").addEventListener("change", (e) => { state.region = e.target.value; updateMarkersAndList(); });
  root.querySelector("#mp-int").addEventListener("change", (e) => { state.interest = e.target.value; updateMarkersAndList(); });

  updateMarkersAndList();
}

loadCoreData().then(() => {
  initShell({ active: "map", onLangChange: renderPage });
  renderPage();
});
