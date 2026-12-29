// Dạo Việt — Interactive Map Page (Pure Vanilla ES Module + Local Leaflet)
// Nền bản đồ và nhãn biển đảo Việt Nam nằm ở basemap.js
import {
  INTERESTS, MACROS, PLACES, esc, hasCoords, loadCoreData, matchFloor, matchPlace,
  googleMapsDirUrl, placeName, placeShort, regionById, regionName, thumb,
} from "./data.js";
import { VN_BOUNDS, addBaseMap, fitPins } from "./basemap.js";
import { isReducedMotion, langStore } from "./store.js";
import { favBtnHtml, hydrateImages, imgHtml, icon, initShell, keepFocus, regionOptions, showLoadError, t } from "./shell.js";

const params = new URLSearchParams(location.search);
const state = {
  q: params.get("q") || "",
  macro: params.get("m") || "",
  region: params.get("r") || "",
  interest: params.get("i") || "",
};

let map = null;
let markersLayer = null;
let regionLayer = null;
let nameLayer = null;
let shownList = [];
/* Xem xa thì gom theo vùng, từ PINS_FROM mới bung ra từng địa danh; từ NAMES_FROM có thêm tên. */
const PINS_FROM = 9;
const NAMES_FROM = 9;
const FEW = 12;
const markerById = new Map();

function getFiltered() {
  const lang = langStore.get();
  return PLACES.filter((p) => {
    const r = regionById(p.r);
    if (state.macro && r?.macro !== state.macro) return false;
    if (state.region && p.r !== state.region) return false;
    if (state.interest && !p.i.includes(state.interest)) return false;
    return matchPlace(p, state.q, lang) >= matchFloor(state.q, lang);
  });
}

const hits = (b, list, gap = 2) => list.some((a) => b.x1 < a.x2 + gap && b.x2 + gap > a.x1 && b.y1 < a.y2 + gap && b.y2 + gap > a.y1);

/** Tên gọn của vùng tên dài, dùng khi quanh chấm không đủ chỗ cho tên đầy đủ. */
const SHORT_NAME = { "tp-ho-chi-minh": { vi: "TP.HCM", en: "HCMC" } };

/** Vẽ một chấm cho mỗi vùng; vùng nào nằm sát nhau ở mức phóng này thì gộp chung. */
function drawRegionBubbles(lang) {
  const L = window.L;
  const byRegion = new Map();
  shownList.forEach((p) => { if (!byRegion.has(p.r)) byRegion.set(p.r, []); byRegion.get(p.r).push(p); });
  const groups = [];
  [...byRegion.entries()].sort((a, b) => b[1].length - a[1].length).forEach(([id, ps]) => {
    const lat = ps.reduce((n, p) => n + p.lat, 0) / ps.length;
    const lng = ps.reduce((n, p) => n + p.lng, 0) / ps.length;
    const pt = map.latLngToLayerPoint([lat, lng]);
    const near = groups.find((g) => Math.hypot(g.pt.x - pt.x, g.pt.y - pt.y) < 38);
    if (near) { near.places.push(...ps); near.ids.push(id); } else groups.push({ pt, latlng: [lat, lng], places: [...ps], ids: [id] });
  });
  const dots = groups.map((g) => ({ x1: g.pt.x - 18, x2: g.pt.x + 18, y1: g.pt.y - 18, y2: g.pt.y + 18 }));
  /* Nhãn Hoàng Sa, Trường Sa có chỗ trước, tên vùng phải né. */
  const frame = map.getContainer().getBoundingClientRect();
  const taken = [...map.getContainer().querySelectorAll(".map-sovereignty-label")].map((el) => {
    const b = el.getBoundingClientRect();
    const p = map.containerPointToLayerPoint([b.left - frame.left, b.top - frame.top]);
    return { x1: p.x, x2: p.x + b.width, y1: p.y, y2: p.y + b.height };
  });
  const edgeX1 = map.containerPointToLayerPoint([4, 0]).x;
  const edgeX2 = map.containerPointToLayerPoint([map.getSize().x - 4, 0]).x;
  const labelW = (s, cap) => {
    let px = 0;
    for (const ch of s) px += /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(ch) ? 13 : 7.2;
    return Math.min(cap, Math.ceil(px));
  };
  groups.forEach((g, i) => {
    const names = g.ids.map((id) => regionName(regionById(id), lang));
    const text = names.length > 1 ? `${names[0]} +${names.length - 1}` : names[0];
    const { x, y } = g.pt;
    const others = dots.filter((_, k) => k !== i);
    // Tên kèm số vùng gộp không vừa thì thử tên riêng, rồi tới tên gọn
    const spots = [text, names[0], g.ids.map((id) => SHORT_NAME[id]?.[lang]).find(Boolean)].filter(Boolean).flatMap((s) => {
      const w = labelW(s, 180) + 8;
      return [
        ["left", { x1: x - 24 - w, x2: x - 24, y1: y - 10, y2: y + 10 }, s],
        ["right", { x1: x + 24, x2: x + 24 + w, y1: y - 10, y2: y + 10 }, s],
        ["below", { x1: x - w / 2, x2: x + w / 2, y1: y + 19, y2: y + 38 }, s],
      ];
    });
    const spot = spots.find(([, box]) => box.x1 >= edgeX1 && box.x2 <= edgeX2 && !hits(box, others, 0) && !hits(box, taken));
    if (spot) taken.push(spot[1]);
    const full = `${names.join(", ")}: ${t("count.places", { n: g.places.length })}`;
    L.marker(g.latlng, {
      title: full, alt: full, riseOnHover: true,
      icon: L.divIcon({
        className: "map-bubble", iconSize: [36, 36], iconAnchor: [18, 18],
        html: `<span class="map-bubble__n">${g.places.length}</span>${spot ? `<span class="map-bubble__name map-bubble__name--${spot[0]}">${esc(spot[2])}</span>` : ""}`,
      }),
    }).on("click", () => {
      const b = L.latLngBounds(g.places.map((p) => [p.lat, p.lng]));
      const least = g.ids.length > 1 ? map.getZoom() + 1 : PINS_FROM;
      const z = Math.min(12, Math.max(least, map.getBoundsZoom(b, false, L.point(30, 30))));
      map.setView(b.getCenter(), z);
    }).addTo(regionLayer);
  });
}

/** Ghi tên cạnh ghim khi đã phóng gần, bỏ qua tên nào đè lên tên khác. */
function drawPinNames(lang) {
  const L = window.L;
  const view = map.getBounds().pad(0.1);
  const taken = [];
  const seen = shownList.filter((p) => view.contains([p.lat, p.lng])).map((p) => ({ p, pt: map.latLngToLayerPoint([p.lat, p.lng]) }));
  const pinBoxes = seen.map(({ pt }) => ({ x1: pt.x - 7, x2: pt.x + 7, y1: pt.y - 7, y2: pt.y + 7 }));
  const left = map.containerPointToLayerPoint([2, 0]).x;
  const right = map.containerPointToLayerPoint([map.getSize().x - 2, 0]).x;
  seen.forEach(({ p, pt }, i) => {
    const name = placeName(p, lang);
    let px = 0;
    for (const ch of name) px += /[\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]/.test(ch) ? 13 : 7;
    const w = Math.min(210, Math.ceil(px) + 16);
    const others = pinBoxes.filter((_, k) => k !== i);
    const sides = [{ x1: pt.x + 11, x2: pt.x + 11 + w }, { x1: pt.x - 11 - w, x2: pt.x - 11 }]
      .map((b) => ({ ...b, y1: pt.y - 11, y2: pt.y + 11 }));
    const box = sides.find((b) => b.x1 >= left && b.x2 <= right && !hits(b, taken) && !hits(b, others, 0));
    if (!box) return;
    taken.push(box);
    const toLeft = box.x1 < pt.x;
    L.marker([p.lat, p.lng], {
      interactive: false, keyboard: false,
      icon: L.divIcon({ className: `map-place-name${toLeft ? " map-place-name--left" : ""}`, html: `<span>${esc(name)}</span>`, iconSize: [w, 22], iconAnchor: [toLeft ? w + 11 : -11, 11] }),
    }).addTo(nameLayer);
  });
}

const NARROW = 560;
const isNarrow = () => map.getContainer().clientWidth < NARROW;

/** Nút "Vị trí của tôi" dưới hai nút phóng to, thu nhỏ. Chỉ hỏi vị trí khi khách bấm. */
function addMyPlace(m) {
  const L = window.L;
  if (!navigator.geolocation) return;
  const Btn = L.Control.extend({
    options: { position: m.zoomControl.options.position },
    onAdd() {
      const box = L.DomUtil.create("div", "leaflet-bar map-me");
      box.innerHTML = `<button type="button" title="${esc(t("map.me"))}" aria-label="${esc(t("map.me"))}">${icon("pin", 17)}</button>`;
      L.DomEvent.disableClickPropagation(box);
      let dot = null;
      const say = (key) => {
        const c = m.getCenter();
        L.popup({ closeButton: true }).setLatLng(c).setContent(`<p style="margin:0;font-size:13px;">${esc(t(key))}</p>`).openOn(m);
      };
      box.firstElementChild.addEventListener("click", () => navigator.geolocation.getCurrentPosition(({ coords }) => {
        const at = L.latLng(coords.latitude, coords.longitude);
        if (!L.latLngBounds(VN_BOUNDS).contains(at)) { say("map.me.far"); return; }
        dot?.remove();
        dot = L.circleMarker(at, { radius: 8, color: "#fff", weight: 3, fillColor: "#1d6fe0", fillOpacity: 1 }).bindTooltip(esc(t("map.me"))).addTo(m);
        m.setView(at, Math.max(m.getZoom(), 11));
      }, () => say("map.me.fail"), { timeout: 10000, maximumAge: 300000 }));
      return box;
    },
  });
  return new Btn().addTo(m);
}

function syncLayers() {
  if (!map || !markersLayer) return;
  const lang = langStore.get();
  const z = map.getZoom();
  const pins = z >= PINS_FROM || shownList.length <= FEW || Boolean(state.region);
  regionLayer.clearLayers();
  nameLayer.clearLayers();
  if (pins) {
    if (!map.hasLayer(markersLayer)) markersLayer.addTo(map);
    if (z >= NAMES_FROM || state.region || shownList.length <= FEW) drawPinNames(lang);
  } else {
    if (map.hasLayer(markersLayer)) markersLayer.remove();
    drawRegionBubbles(lang);
  }
}

function updateMarkersAndList() {
  const lang = langStore.get();
  const all = getFiltered();
  const list = all.filter(hasCoords);
  const loose = all.filter((p) => !hasCoords(p));
  const countEl = document.getElementById("mp-count");
  if (countEl) countEl.textContent = t("map.count", { n: list.length });

  const listEl = document.getElementById("mp-list");
  if (listEl) {
    document.getElementById("mp-loose").innerHTML = loose.length ? `
      <details class="mp-loose"><summary>${esc(t("map.loose", { n: loose.length }))}</summary>
        <p>${esc(t("map.note"))}</p>
        <ul>${loose.map((p) => `<li><a href="./dia-danh.html?id=${encodeURIComponent(p.id)}">${esc(placeName(p, lang))}</a> <span class="text-mute">${esc(regionName(regionById(p.r), lang))}</span></li>`).join("")}</ul>
      </details>` : "";
    listEl.innerHTML = list.length
      ? list.map((p) => {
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
            </li>`;
        }).join("")
      : `<li class="notice">${esc(t("explore.empty"))}</li>`;

    hydrateImages(listEl);
    listEl.querySelectorAll("[data-mp-focus]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = markerById.get(btn.dataset.mpFocus);
        if (!m || !map) return;
        // Trên điện thoại bản đồ nằm phía trên danh sách, nên đưa khách lên lại
        const box = map.getContainer().getBoundingClientRect();
        if (box.top < 0) window.scrollTo({ top: window.scrollY + box.top - 80, behavior: isReducedMotion() ? "auto" : "smooth" });
        const zoom = Math.max(map.getZoom(), 12);
        const open = () => { syncLayers(); m.openPopup(); };
        if (map.getZoom() === zoom && map.getCenter().distanceTo(m.getLatLng()) < 5) { open(); return; }
        map.once("moveend", open);
        map.setView(m.getLatLng(), zoom, { animate: true });
      });
    });
  }

  if (!map || !window.L) return;
  if (markersLayer) markersLayer.clearLayers();
  markerById.clear();
  shownList = list;

  const bounds = [];
  // Màn hẹp: khung thông tin rộng gần bằng bản đồ, nên chừa mép hai bên cho vừa
  const wide = map.getContainer().clientWidth || 600;
  const narrow = isNarrow();
  list.forEach((p) => {
    const r = regionById(p.r);
    const [edge] = r?.theme || ["#0f3a30"];
    const m = window.L.circleMarker([p.lat, p.lng], {
      radius: 9,
      color: "#fff",
      weight: 2.5,
      fillColor: "#d8432f",
      fillOpacity: 1,
    });
    const shortTxt = placeShort(p, lang);
    const popupHtml = `
      <div class="map-pop">
        <p style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:${edge};font-weight:600;margin:0 0 2px;">${esc(regionName(r, lang))}</p>
        <p style="font-weight:600;font-size:15px;margin:0 0 6px;">${esc(placeName(p, lang))}</p>
        <p style="font-size:12.5px;color:#4a463d;margin:0 0 10px;line-height:1.45;">${esc(shortTxt)}</p>
        <div style="display:flex;align-items:center;gap:6px;">
          <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" class="btn btn-solid btn-sm" style="color:#f4efe6;text-decoration:none;">${esc(t("read.full"))}</a>
          <a href="${esc(googleMapsDirUrl([p]))}" target="_blank" rel="noreferrer" class="btn btn-sm" style="text-decoration:none;">${esc(t("map.dir"))}</a>
          ${favBtnHtml(p.id)}
        </div>
      </div>`;
    m.bindPopup(popupHtml, { minWidth: 236, maxWidth: Math.min(290, wide - 64), autoPanPaddingTopLeft: [narrow ? 8 : 54, 46], autoPanPaddingBottomRight: [narrow ? 8 : 12, narrow ? 66 : 12] });
    m.addTo(markersLayer);
    markerById.set(p.id, m);
    bounds.push([p.lat, p.lng]);
  });

  if (bounds.length) {
    if (!state.region && !state.macro && !state.q && !state.interest) {
      map.fitBounds([[8.3, 102.2], [23.4, 114.8]], { paddingTopLeft: [24, 56], paddingBottomRight: [24, 24], animate: false });
    } else {
      fitPins(map, bounds, 12);
    }
  }
  syncLayers();
}

function renderPage() {
  if (map) { map.remove(); map = null; }
  const lang = langStore.get();
  document.title = `${t("nav.map")} — Dạo Việt`;
  const root = document.getElementById("map-root");

  root.innerHTML = `
    <section class="page-head page-head--slim">
      <div class="wrap">
        <h1 class="page-title">${esc(t("tools.map"))}</h1>
        <p class="text-ink-2" style="margin-top:8px;max-width:640px;">${esc(t("tools.map.d"))}</p>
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
            ${regionOptions(state.region, lang, state.macro)}
          </select>
        </div>
        <select id="mp-int" class="field" aria-label="${esc(t("pref.interests"))}">
          <option value="">${esc(t("pref.interests"))} — ${esc(t("all"))}</option>
          ${INTERESTS.map((i) => `<option value="${i}"${state.interest === i ? " selected" : ""}>${esc(t("int." + i))}</option>`).join("")}
        </select>
        <p id="mp-count" class="eyebrow text-mute"></p>
        <ul id="mp-list" style="max-height:460px;overflow-y:auto;padding-right:4px;"></ul>
        <div id="mp-loose"></div>
      </aside>
      <div>
        <div id="mp-canvas" class="map-canvas" role="region" aria-label="${esc(t("nav.map"))}"></div>
        <p class="map-hint">${esc(t("map.wheel"))}</p>
        <p class="text-mute" style="margin-top:4px;font-size:.78rem;">${esc(t("cr.d4"))} ${esc(t("map.sovereignty.note"))} ${esc(t("cr.coords.d"))}</p>
      </div>
    </section>
  `;

  if (window.L) {
    map = window.L.map("mp-canvas", {
      zoomControl: true,
      minZoom: 5,
      maxZoom: 17,
      maxBounds: VN_BOUNDS,
      maxBoundsViscosity: 0.75,
    }).setView([15.8, 108.5], 6);

    // Trên điện thoại đặt nút phóng to ở góc dưới để khung thông tin không đè lên
    let narrow = isNarrow();
    if (narrow) map.zoomControl.setPosition("bottomleft");
    addBaseMap(map, lang, { regionsFrom: 99 });
    markersLayer = window.L.layerGroup();
    regionLayer = window.L.layerGroup().addTo(map);
    nameLayer = window.L.layerGroup().addTo(map);
    map.on("moveend", syncLayers);
    const myPlace = addMyPlace(map);
    // Xoay máy hay kéo hẹp cửa sổ thì dời nút và dựng lại khung thông tin cho vừa
    map.on("resize", () => {
      if (isNarrow() === narrow) return;
      narrow = !narrow;
      [map.zoomControl, myPlace].forEach((c) => c?.setPosition(narrow ? "bottomleft" : "topleft"));
      updateMarkersAndList();
    });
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
