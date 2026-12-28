// Dạo Việt — Trang Lịch trình: mỗi vùng có sẵn lịch từng ngày, ghi rõ đi đâu, ăn gì ở khu nào và đi bằng gì.
import {
  MACROS, REGIONS, esc, googleMapsDirUrl, hasCoords, loadCoreData, placeById, placeName, placeShort, placesOfRegion,
  regionBest, regionById, regionHero, regionName, regionText, thumb,
} from "./data.js";
import { langStore } from "./store.js";
import { addBaseMap } from "./basemap.js";
import { itinerary } from "./lich-trinh.js";
import { hydrateImages, icon, imgHtml, initShell, showLoadError, t } from "./shell.js";

const DAY_COLORS = ["#b3261e", "#0f766e", "#1d4ed8", "#a15c07"];
const LANG_AT = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };

/* Hình nhỏ cho từng cách đi */
const GO = {
  w: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.4-6.2L9.2 12l1.6-4.4 3 1.4 1.4 2.6 2.8 1M11.4 14.8l3 2.2.8 4M10.8 7.6L7.6 9.4 7 12.4"/>',
  b: '<circle cx="6" cy="16" r="3.8"/><circle cx="18" cy="16" r="3.8"/><path d="M6 16l4-7h5.5l2.5 7M10 9l3.4 7H6M15.5 9l-.8-3H17M8.6 6.6h3"/>',
  m: '<circle cx="5.6" cy="17" r="3"/><circle cx="18.4" cy="17" r="3"/><path d="M8.6 17h5.2l2.6-6.4-1.6-3.8h2.6M2.8 11.6h6.4l1.4 2.4h3.6M16.4 10.6l2 3.4"/>',
  c: '<path d="M3 16v-3.6l2.2-1L7.4 7h8l3 4.2 2.6 1V16h-2M8.6 16h6.2M3 16h1.4M7 11.2h10.6M12 7v4.2"/><circle cx="6.5" cy="16.4" r="2"/><circle cx="17" cy="16.4" r="2"/>',
  p: '<path d="M2.6 14.4h18.8c-1 3-3.2 4.6-6 4.6H8.4c-2.8 0-4.8-1.6-5.8-4.6ZM12 14V4.4c3.4 1.4 5.4 3.8 6 7H12M9.6 6.8c-1.8 1.2-3 2.8-3.6 4.6h3.6"/>',
  f: '<path d="M2.4 12.4H14l3.4-3 4.2 3c-.8 3.2-2.8 4.8-5.8 4.8H6.6c-2.2 0-3.6-1.6-4.2-4.8ZM7 12.4l1.6-4h4.6l1.6 3.2M2.8 20.4c1.6-1 3-1 4.6 0 1.6 1 3 1 4.6 0 1.6-1 3-1 4.6 0 1.6 1 3 1 4.6 0"/>',
  k: '<path d="M2.6 7.2 21.4 3M12 5.2V9M6.4 9h11.2c1.2 2.6 1.2 7 0 10H6.4c-1.2-3-1.2-7.4 0-10ZM5.6 14h12.8M12 9v5"/>',
  j: '<path d="M3 16v-4.4h4.6L9.4 7H20v9M9.2 16h5.6M8 11.6h12M14 7v4.6"/><circle cx="6.6" cy="16.8" r="2.4"/><circle cx="17.4" cy="16.8" r="2.4"/>',
  r: '<path d="M6.4 4h11.2c.8 0 1.4.6 1.4 1.4v9.2c0 1.4-1 2.4-2.4 2.4H7.4C6 17 5 16 5 14.6V5.4C5 4.6 5.6 4 6.4 4ZM5 10.6h14M12 4v6.6M7.6 17l-2 3.4M16.4 17l2 3.4M8.4 13.8h.01M15.6 13.8h.01"/>',
};
const EAT = '<path d="M3 11.4h18c0 4.4-3 8-6.6 8.6H9.6C6 19.4 3 15.8 3 11.4ZM8 8.4c-1-1.2 1-2.2 0-3.6M12 8.4c-1-1.2 1-2.2 0-3.6M16 8.4c-1-1.2 1-2.2 0-3.6"/>';
const svg = (d, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

let map = null;
let regionId = "ha-noi";

const span = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? t("it.hm", { h, m }) : t("it.h", { h })) : t("it.m", { m });
};
const goHtml = ({ by, min }) => (by
  ? `<p class="it-go">${svg(GO[by], 19)}<span>${esc(t(`it.by.${by}`))}${min ? ` · ${esc(t("it.about", { x: span(min) }))}` : ""}</span></p>` : "");

const placeUrl = (id) => `./dia-danh.html?id=${encodeURIComponent(id)}`;

function stopHtml(x, n, lang) {
  if (x.eat) {
    return `<div class="it-eat">${svg(EAT, 24)}<p><strong>${esc(t(`it.eat.${x.slot}`))}</strong> ${esc(x.eat[LANG_AT[lang]])}</p></div>`;
  }
  if (x.note) return `${goHtml(x)}<div class="it-stop it-stop--note"><p>${esc(x.note[LANG_AT[lang]])}</p></div>`;
  const p = placeById(x.id);
  return `${goHtml(x)}
    <article class="it-stop">
      <a class="it-stop__img" href="${placeUrl(p.id)}" tabindex="-1" aria-hidden="true">${imgHtml(p.img ? thumb(p.id) : null, "", { tint: regionById(p.r).theme[0], style: "width:100%;height:100%;" })}</a>
      <div class="it-stop__text">
        <h4 class="font-display"><span class="it-num">${n}</span><a href="${placeUrl(p.id)}">${esc(placeName(p, lang))}</a></h4>
        <p>${esc(placeShort(p, lang))}</p>
        ${p.d ? `<p class="it-stop__time">${esc(t("it.stay", { x: span(p.d) }))}</p>` : ""}
      </div>
    </article>`;
}

function dayHtml(day, di, lang) {
  const slots = [];
  let n = 0;
  day.forEach((x) => {
    if (slots.at(-1)?.slot !== x.slot) slots.push({ slot: x.slot, html: "" });
    slots.at(-1).html += stopHtml(x, x.id ? ++n : 0, lang);
  });
  const stops = day.filter((x) => x.id).map((x) => placeById(x.id));
  return `
    <section class="it-day" id="d${di + 1}" style="--day:${DAY_COLORS[di]};">
      <header class="it-day__head">
        <h3 class="font-display">${esc(t("plan.day", { n: di + 1 }))}</h3>
        ${stops.length > 1 ? `<a class="btn btn-sm no-print" href="${esc(googleMapsDirUrl(stops))}" target="_blank" rel="noreferrer">${icon("pin", 14)} ${esc(t("plan.gmaps"))}</a>` : ""}
      </header>
      ${slots.map((s) => `<div class="it-slot"><p class="it-slot__name">${esc(t(`it.${s.slot}`))}</p><div class="it-slot__body">${s.html}</div></div>`).join("")}
    </section>`;
}

function drawMap(days, lang) {
  if (map) { map.remove(); map = null; }
  const el = document.getElementById("it-map");
  const L = window.L;
  if (!el || !L) return;
  map = L.map(el, { minZoom: 5, maxZoom: 17 }).setView([15.8, 108.2], 6);
  addBaseMap(map, lang);
  const all = [];
  days.forEach((day, di) => {
    const color = DAY_COLORS[di];
    const line = [];
    let n = 0;
    day.forEach((x) => {
      if (!x.id) return;
      n += 1;
      const p = placeById(x.id);
      if (!hasCoords(p)) return;
      line.push([p.lat, p.lng]);
      const name = placeName(p, lang);
      L.marker([p.lat, p.lng], {
        title: name, alt: name, riseOnHover: true,
        icon: L.divIcon({ className: "", html: `<div class="route-pin" style="background:${color};">${n}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
      }).bindPopup(`<strong>${esc(t("plan.day", { n: di + 1 }))} · ${n}</strong><br><a href="${placeUrl(p.id)}">${esc(name)}</a>`).addTo(map);
    });
    if (line.length > 1) L.polyline(line, { color, weight: 3.5, opacity: 0.85, dashArray: "6 7" }).addTo(map);
    all.push(...line);
  });
  if (all.length === 1) map.setView(all[0], 12, { animate: false });
  else if (all.length) map.fitBounds(all, { padding: [40, 40], maxZoom: 14, animate: false });
}

function pickerHtml(lang) {
  const groups = MACROS.map((m) => ({ m, list: REGIONS.filter((r) => r.macro === m.id) }));
  return `
    <div class="it-pick no-print">
      <label class="it-pick__select"><span class="eyebrow">${esc(t("it.pick"))}</span>
        <select id="it-region" class="field">
          ${groups.map(({ m, list }) => `<optgroup label="${esc(t(m.key))}">${list.map((r) => `<option value="${r.id}"${r.id === regionId ? " selected" : ""}>${esc(regionName(r, lang))}</option>`).join("")}</optgroup>`).join("")}
        </select>
      </label>
      <div class="it-pick__chips">
        ${groups.map(({ m, list }) => `<div class="it-pick__row"><span class="it-pick__macro">${esc(t(m.key))}</span><div>${list.map((r) => `<a class="chip" href="./chuyen-di.html?r=${r.id}" data-it-region="${r.id}"${r.id === regionId ? ' aria-current="true"' : ""}>${esc(regionName(r, lang))}</a>`).join("")}</div></div>`).join("")}
      </div>
    </div>`;
}

function render() {
  const lang = langStore.get();
  const r = regionById(regionId) || REGIONS[0];
  regionId = r.id;
  const days = itinerary(r.id);
  const tr = regionText(r, lang) || r;
  const name = regionName(r, lang);
  const used = new Set(days.flat().map((x) => x.id));
  const more = placesOfRegion(r.id).filter((p) => !used.has(p.id));
  document.title = `${t("it.of", { r: name })} — Dạo Việt`;

  const root = document.getElementById("trip-root");
  root.innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(t("nav.trip"))}</p>
        <h1 class="page-title">${esc(t("it.title"))}</h1>
        <p class="text-ink-2" style="margin-top:8px;max-width:640px;">${esc(t("it.sub"))}</p>
      </div>
    </section>
    <div class="wrap it">
      ${pickerHtml(lang)}
      <section class="it-top" id="it-top" aria-live="polite">
        <div class="it-top__img">${imgHtml(regionHero(r), name, { tint: r.theme[0], eager: true, style: "width:100%;height:100%;" })}</div>
        <div class="it-top__text">
          <h2 class="font-display">${esc(t("it.of", { r: name }))}</h2>
          <p class="it-top__meta"><strong>${esc(t("it.days", { n: days.length }))}</strong><span>${esc(t("best"))}: ${esc(regionBest(r, lang))}</span></p>
          <p class="it-top__way"><strong>${esc(t("it.arrive"))}.</strong> ${esc(tr.transport)}</p>
          <div class="it-top__btns no-print">
            <a class="btn btn-solid" href="./vung-dat.html?r=${encodeURIComponent(r.id)}">${esc(t("it.region", { r: name }))} ${icon("arrow", 16)}</a>
            <button type="button" class="btn" id="it-print">${icon("print", 16)} ${esc(t("print"))}</button>
          </div>
        </div>
      </section>
      <div class="it-grid">
        <div class="it-days">
          ${days.map((d, i) => dayHtml(d, i, lang)).join("")}
          <p class="it-note">${esc(t("it.note"))}</p>
        </div>
        <aside class="it-aside">
          <div class="it-map no-print"><div id="it-map" class="mini-map" role="region" aria-label="${esc(t("it.map"))}"></div><p class="map-hint">${esc(t("map.wheel"))}</p></div>
          <div class="deep-panel on-dark">
            <h3 class="font-display">${esc(t("it.dishes"))}</h3>
            <p>${esc(tr.food)}</p>
            ${tr.tips?.length ? `<h3 class="font-display">${esc(t("tips"))}</h3><ul>${tr.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          </div>
          ${more.length ? `<div class="it-more no-print"><h3 class="font-display">${esc(t("it.more"))}</h3><div>${more.map((p) => `<a class="chip" href="${placeUrl(p.id)}">${esc(placeName(p, lang))}</a>`).join("")}</div></div>` : ""}
        </aside>
      </div>
    </div>`;

  hydrateImages(root);
  const go = (id) => {
    regionId = id;
    history.replaceState(null, "", `./chuyen-di.html?r=${id}`);
    render();
    const top = document.getElementById("it-top");
    top.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  root.querySelector("#it-region").addEventListener("change", (e) => go(e.target.value));
  root.querySelectorAll("[data-it-region]").forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    go(a.dataset.itRegion);
  }));
  root.querySelector("#it-print").addEventListener("click", () => window.print());
  drawMap(days, lang);
}

loadCoreData().then(() => {
  regionId = regionById(new URLSearchParams(location.search).get("r"))?.id || "ha-noi";
  initShell({ active: "trip", onLangChange: render });
  render();
}).catch((err) => showLoadError("trip-root", "trip", err));
