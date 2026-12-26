// Dạo Việt — Interactive Map Page (Pure Vanilla ES Module + Local Leaflet)
// Uses label-free Esri World Terrain base tiles + Vietnamese sovereignty labels (Hoàng Sa, Trường Sa, Biển Đông)
import {
  INTERESTS, MACROS, PLACES, REGIONS, esc, hasCoords, loadCoreData, matchPlace,
  placeName, placeShort, regionById, regionName, thumb,
} from "./data.js";
import { langStore } from "./store.js";
import { favBtnHtml, hydrateImages, imgHtml, initShell, keepFocus, selectBtnHtml, showLoadError, t } from "./shell.js";

const TILE_URL = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Terrain_Base/MapServer/tile/{z}/{y}/{x}";
const TILE_ATTR = "Tiles © Esri — USGS, NOAA";
const VN_BOUNDS = [[7.0, 101.5], [24.2, 117.8]];

const SOVEREIGNTY = {
  vi: { hs: "Quần đảo Hoàng\u00a0Sa (Việt\u00a0Nam)", ts: "Quần đảo Trường\u00a0Sa (Việt\u00a0Nam)", sea: "Biển Đông" },
  en: { hs: "Hoang Sa Archipelago (Vietnam)", ts: "Truong Sa Archipelago (Vietnam)", sea: "East Sea (Biển Đông)" },
  zh: { hs: "Hoang Sa (Vietnam)", ts: "Truong Sa (Vietnam)", sea: "Biển Đông" },
  ko: { hs: "호앙사 군도 (베트남)", ts: "쯔엉사 군도 (베트남)", sea: "Biển Đông (비엔동)" },
  ja: { hs: "ホアンサ諸島（ベトナム）", ts: "チュオンサ諸島（ベトナム）", sea: "Biển Đông（ビエンドン）" },
};

const params = new URLSearchParams(location.search);
const state = {
  q: params.get("q") || "",
  macro: params.get("m") || "",
  region: params.get("r") || "",
  interest: params.get("i") || "",
};

let map = null;
let markersLayer = null;
let labelsLayer = null;
const markerById = new Map();

function addVietnamLabels(lang) {
  if (!labelsLayer || !window.L) return;
  labelsLayer.clearLayers();
  const s = SOVEREIGNTY[lang] || SOVEREIGNTY.vi;

  // Biển Đông + Quần đảo Hoàng Sa & Trường Sa (Việt Nam)
  window.L.marker([13.4, 113.2], {
    interactive: false,
    icon: window.L.divIcon({ className: "", html: `<div class="map-sea-label">${esc(s.sea)}</div>`, iconSize: [140, 20], iconAnchor: [70, 10] }),
  }).addTo(labelsLayer);

  window.L.marker([16.5, 112.5], {
    interactive: false,
    icon: window.L.divIcon({ className: "", html: `<div class="map-sovereignty-label">★ ${esc(s.hs)}</div>`, iconSize: [106, 50], iconAnchor: [53, 25] }),
  }).addTo(labelsLayer);

  window.L.marker([9.6, 113.2], {
    interactive: false,
    icon: window.L.divIcon({ className: "", html: `<div class="map-sovereignty-label">★ ${esc(s.ts)}</div>`, iconSize: [106, 50], iconAnchor: [53, 25] }),
  }).addTo(labelsLayer);

  // Subtle Vietnamese labels for major regions
  const majorIds = ["ha-noi", "ha-giang", "ha-long", "hue", "da-nang", "nha-trang", "da-lat", "tp-ho-chi-minh", "can-tho", "phu-quoc"];
  majorIds.forEach((id) => {
    const r = regionById(id);
    if (!r) return;
    window.L.marker([r.center[0] + 0.12, r.center[1]], {
      interactive: false,
      icon: window.L.divIcon({
        className: "",
        html: `<div class="map-region-label">${esc(regionName(r, lang))}</div>`,
        iconSize: [90, 16],
        iconAnchor: [45, 8],
      }),
    }).addTo(labelsLayer);
  });
  cullLabels();
}

// Ở mức thu phóng nhỏ, ẩn tên vùng nào đè lên nhãn đã đặt trước (nhãn biển đảo luôn giữ)
function cullLabels() {
  const placed = [];
  labelsLayer.eachLayer((m) => {
    const el = m.getElement()?.firstElementChild;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const hit = el.classList.contains("map-region-label") &&
      placed.some((a) => b.left < a.right + 4 && b.right + 4 > a.left && b.top < a.bottom && b.bottom > a.top);
    el.style.visibility = hit ? "hidden" : "";
    if (!hit) placed.push(b);
  });
}

function getFiltered() {
  const lang = langStore.get();
  return PLACES.filter((p) => {
    if (!hasCoords(p)) return false;
    const r = regionById(p.r);
    if (state.macro && r?.macro !== state.macro) return false;
    if (state.region && p.r !== state.region) return false;
    if (state.interest && !p.i.includes(state.interest)) return false;
    return matchPlace(p, state.q, lang) > 0;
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

    hydrateImages(listEl);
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
    const [edge, color] = r?.theme || ["#0f3a30", "#ffc233"];
    const m = window.L.circleMarker([p.lat, p.lng], {
      radius: 7,
      color: edge,
      weight: 2,
      fillColor: color,
      fillOpacity: 0.92,
    });
    const shortTxt = placeShort(p, lang);
    const popupHtml = `
      <div style="min-width:210px;max-width:260px;font-family:var(--font-sans);">
        <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:${edge};font-weight:600;margin:0 0 2px;">${esc(regionName(r, lang))}</p>
        <p style="font-weight:600;font-size:15px;margin:0 0 6px;">${esc(placeName(p, lang))}</p>
        <p style="font-size:12.5px;color:#4a463d;margin:0 0 10px;line-height:1.45;">${esc(shortTxt)}</p>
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
    if (!state.region && !state.macro && !state.q && !state.interest) {
      map.fitBounds([[8.3, 102.2], [23.4, 114.8]], { padding: [24, 24], animate: false });
    } else {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 12, animate: false });
    }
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
        <input id="mp-q" type="search" class="field" aria-label="${esc(t("search"))}" value="${esc(state.q)}" placeholder="${esc(t("hero.search.ph"))}">
        <div class="map-filter-row">
          <select id="mp-macro" class="field" aria-label="${esc(t("macro.all"))}">
            <option value="">${esc(t("all"))}</option>
            ${MACROS.map((m) => `<option value="${m.id}"${state.macro === m.id ? " selected" : ""}>${esc(t(m.key))}</option>`).join("")}
          </select>
          <select id="mp-region" class="field" aria-label="${esc(t("region"))}">
            <option value="">${esc(t("region"))}</option>
            ${REGIONS.map((r) => `<option value="${r.id}"${state.region === r.id ? " selected" : ""}>${esc(regionName(r, lang))}</option>`).join("")}
          </select>
        </div>
        <select id="mp-int" class="field" aria-label="${esc(t("pref.interests"))}">
          <option value="">${esc(t("pref.interests"))} — ${esc(t("all"))}</option>
          ${INTERESTS.map((i) => `<option value="${i}"${state.interest === i ? " selected" : ""}>${esc(t("int." + i))}</option>`).join("")}
        </select>
        <p id="mp-count" class="eyebrow text-mute"></p>
        <ul id="mp-list" style="max-height:460px;overflow-y:auto;padding-right:4px;"></ul>
      </aside>
      <div>
        <div id="mp-canvas" class="map-canvas" role="region" aria-label="${esc(t("nav.map"))}"></div>
        <p class="text-mute" style="margin-top:8px;font-size:.78rem;">${esc(t("cr.d4"))} ${esc(t("map.sovereignty.note"))} ${esc(t("cr.coords.d"))}</p>
      </div>
    </section>
  `;

  if (window.L) {
    map = window.L.map("mp-canvas", {
      zoomControl: true,
      minZoom: 5,
      maxZoom: 15,
      maxBounds: VN_BOUNDS,
      maxBoundsViscosity: 0.75,
    }).setView([15.8, 108.5], 6);

    window.L.tileLayer(TILE_URL, {
      attribution: TILE_ATTR,
      maxNativeZoom: 9,
      maxZoom: 15,
    }).addTo(map);

    labelsLayer = window.L.layerGroup().addTo(map);
    markersLayer = window.L.layerGroup().addTo(map);
    addVietnamLabels(lang);
    map.on("zoomend", () => requestAnimationFrame(() => { if (map) cullLabels(); }));
  }

  root.querySelector("#mp-q").addEventListener("input", (e) => { state.q = e.target.value; updateMarkersAndList(); });
  root.querySelector("#mp-macro").addEventListener("change", (e) => { state.macro = e.target.value; state.region = ""; keepFocus(root, renderPage); });
  root.querySelector("#mp-region").addEventListener("change", (e) => { state.region = e.target.value; updateMarkersAndList(); });
  root.querySelector("#mp-int").addEventListener("change", (e) => { state.interest = e.target.value; updateMarkersAndList(); });

  updateMarkersAndList();
}

loadCoreData().then(() => {
  initShell({ active: "map", onLangChange: renderPage });
  renderPage();
}).catch((err) => showLoadError("map-root", "map", err));
