// Dạo Việt — Trang Lịch trình: mỗi vùng có vài kiểu đi, thêm các cung nối nhiều vùng. Ngày nào cũng ghi rõ đi đâu, ăn gì ở khu nào và đi bằng gì.
import {
  MACROS, REGIONS, esc, googleMapsDirUrl, hasCoords, loadCoreData, placeById, placeName, placeShort, placesOfRegion,
  regionBest, regionById, regionHero, regionName, regionText, thumb,
} from "./data.js";
import { langStore } from "./store.js";
import { addBaseMap, fitPins } from "./basemap.js";
import { planCount, plansOf, routes } from "./lich-trinh.js";
import { NGU_DOC_DUONG, clockOf, half, nightRegion, partsOf } from "./gio-di.js";
import { dishesFor, giftsOf, seasonOf } from "./mon-an.js";
import { costLinkHtml, hydrateImages, icon, imgHtml, initShell, showLoadError, span, t } from "./shell.js";

const DAY_COLORS = ["#b3261e", "#0f766e", "#1d4ed8", "#a15c07", "#7c3aed", "#be185d", "#3f6212", "#0e7490"];
const dayColor = (i) => DAY_COLORS[i % DAY_COLORS.length];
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
  y: '<path d="M10.4 13.6 3.6 11.8l1.2-1.6 6.4.2 4.4-5c.9-1 2.6-1.6 3.6-.8s.6 2.6-.2 3.6l-4.2 5.2 1 6.2-1.6 1.2-2.6-5.8-3.2 3.2.4 2.4-1.2.8-1.6-3.2-3.4-1.4.8-1.2 2.4.2Z"/>',
  h: '<path d="M2.6 20.4 9 7.6l3.4 6.2 2.4-3.8 6.6 10.4ZM16.6 3.4v5M14.4 6l2.2-2.6L18.8 6M7 11.6l2 1.4 1.8-1.6"/>',
};
const EAT = '<path d="M3 11.4h18c0 4.4-3 8-6.6 8.6H9.6C6 19.4 3 15.8 3 11.4ZM8 8.4c-1-1.2 1-2.2 0-3.6M12 8.4c-1-1.2 1-2.2 0-3.6M16 8.4c-1-1.2 1-2.2 0-3.6"/>';
const svg = (d, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

let map = null;
let regionId = "ha-noi";
let planAt = 0;       // kiểu đi đang xem trong vùng
let asked = 0;        // số ngày khách đã chọn ở La bàn, để nói rõ khi không có lịch đúng số ngày đó
let routeId = "";     // có giá trị khi đang xem cung nối nhiều vùng
let tab = "region";
let compact = false;  // đã chọn sẵn vùng hoặc cung thì ô chọn thu gọn, lịch trình hiện ngay màn đầu

const REST = '<path d="M4 18v-7.4M4 15h16v3M20 15v-1.6c0-1.6-1-2.8-2.6-2.8H9.4V15M4 11.6h5.4M6.7 8.6h.01M14.4 3.6h4l-4 4h4"/>';
const HOME = '<path d="M3.6 11.4 12 4.4l8.4 7M6 9.8V19h12V9.8M10 19v-5h4v5"/>';

/* Giờ chỉ ghi theo buổi và là cỡ chừng, tròn nửa tiếng: "khoảng 7 giờ đến 11 giờ rưỡi". Từng nơi, từng chặng chỉ ghi mất bao lâu. */
const hour = (min, lang) => { const h = Math.floor(min / 60) % 24, m = min % 60; return lang === "vi" ? `${h} giờ${m ? " rưỡi" : ""}` : `${h}:${m ? m : "00"}`; };
const around = (from, to, lang) => (from === to ? t("it.at", { a: hour(from, lang) }) : t("it.range", { a: hour(from, lang), b: hour(to, lang) }));
const upper = (s) => s.replace(/^./u, (c) => c.toUpperCase());
/** Đi hay chơi bao lâu cũng là cỡ chừng: dưới 1 giờ giữ nguyên, từ 1 giờ tròn 15 phút, từ 2 giờ tròn nửa tiếng ("2 giờ rưỡi") */
const rough = (min) => {
  const step = min < 60 ? 1 : min < 120 ? 15 : 30, x = Math.round(min / step) * step;
  return x > 60 && x % 60 === 30 ? t("it.hh", { h: Math.floor(x / 60) }) : span(x);
};
const goHtml = (e, lang) => `<p class="it-go">${svg(GO[e.by], 19)}<span>${esc(e.dest ? t("it.go.to", { by: t(`it.by.${e.by}`), r: nightName(e.dest, lang) }) : t(`it.by.${e.by}`))}${e.min ? ` · ${esc(t("it.about", { x: rough(e.min) }))}` : ""}${e.wait ? esc(t(e.by === "y" ? "it.wait.y" : "pfr".includes(e.by) ? "it.wait.f" : "it.wait.c")) : ""}</span></p>`;

/** Tên nơi ngủ: trung tâm vùng, hoặc một chỗ dọc đường */
const nightName = (id, lang) => NGU_DOC_DUONG[id]?.n[LANG_AT[lang]] || regionName(regionById(id), lang);
const placeInfo = (id) => { const p = placeById(id); return { r: p.r, d: p.d, at: hasCoords(p) ? [p.lat, p.lng] : null }; };

const placeUrl = (id) => `./dia-danh.html?id=${encodeURIComponent(id)}`;

const dishName = (d, lang) => { const season = seasonOf(d, lang); return `${d[LANG_AT[lang]]}${season ? ` (${season})` : ""}`; };
/** Quà mang về: lịch một vùng thì mỗi món một dòng kèm câu tả, lịch nhiều vùng thì mỗi vùng một dòng */
function giftsHtml(ids, lang) {
  const seen = new Set();
  const fresh = (d) => !seen.has(d) && seen.add(d);
  const rows = ids.length === 1
    ? giftsOf(ids[0]).map((d) => [dishName(d, lang), d.about?.[LANG_AT[lang]]])
    : ids.map((id) => [regionName(regionById(id), lang), giftsOf(id).filter(fresh).map((d) => dishName(d, lang)).join(", ")]).filter(([, x]) => x);
  if (!rows.length) return "";
  return `<h3 class="font-display">${esc(t("it.gifts"))}</h3><ul>${rows.map(([name, x]) => `<li><b>${esc(name)}</b>${x ? `: ${esc(x)}` : ""}</li>`).join("")}</ul>`;
}

/** Bữa ăn: lời nhắc ở dòng đầu, món gợi ý và món thử thêm ở các dòng dưới */
function eatHtml(slot, { text = "", dish = "" }, tip, lang) {
  const names = tip ? tip.dishes.map((d) => {
    const season = seasonOf(d, lang), about = tip.fresh.includes(d) && d.about[LANG_AT[lang]];
    const chip = `<span class="it-chip">${esc(d[LANG_AT[lang]])}${season ? ` <small>(${esc(season)})</small>` : ""}</span>`;
    return about ? `<span class="it-known">${chip} ${esc(about)}</span>` : chip;
  }).join(" ") : "";
  const label = tip && t(`it.tip.${tip.kind}`);
  return `<div class="it-eat">${svg(EAT, 24)}<div>
    <p><strong>${esc(text ? t(`it.eat.${slot}`) : t(`it.eat.${slot}`).replace(/[.：:]$/, ""))}</strong>${text ? ` ${esc(text)}` : ""}</p>
    ${dish ? `<p class="it-dish"><b>${esc(t("it.tip.dish"))}</b> ${esc(dish)}</p>` : ""}
    ${names ? `<p class="it-dish it-dish--list"><b>${esc(label)}</b> ${names}</p>` : ""}
  </div></div>`;
}
const calmHtml = (art, text) => `<p class="it-calm">${svg(art, 19)}<span>${esc(text)}</span></p>`;

/** Một dòng trong ngày. e do clockOf xếp giờ, n là số thứ tự nơi ghé */
function rowHtml(e, n, lang, isLast, tips) {
  const { x } = e;
  if (e.kind === "go") return goHtml(e, lang);
  if (e.kind === "eat") {
    // Câu tả bữa ăn ("Ăn trưa trên tàu…") để ngay dòng đầu, còn lại là món gợi ý
    const line = x.eat[LANG_AT[lang]];
    return eatHtml(x.slot, /^(Ăn|Đoàn|Về|Mua) /.test(x.eat[0]) ? { text: line } : { dish: line }, tips.get(e), lang);
  }
  if (e.kind === "meal") {
    const key = e.what === "noon" ? (e.inside ? "noon.in" : "noon") : e.what === "eve" ? "eve" : e.late ? "am.late" : NGU_DOC_DUONG[e.night]?.here ? "am.here" : e.moved ? (e.near ? "am.pack" : "am.go") : "am";
    return eatHtml(e.what, { text: t(`it.auto.${key}`, { r: e.night ? nightName(e.night, lang) : "" }) }, tips.get(e), lang);
  }
  if (e.kind === "rest") return calmHtml(REST, `${t(`it.rest.${e.what}`)} · ${t("it.about", { x: rough(Math.max(15, Math.round((e.to - e.from) / 15) * 15)) })}`);
  if (e.kind === "home") {
    if (e.late) return calmHtml(HOME, t(isLast ? "it.home" : "it.home.late"));
    return calmHtml(HOME, `${e.moved ? t(isLast ? "it.home.last" : "it.home.new", { r: nightName(e.night, lang) }) : t("it.home")} · ${t(`it.by.${e.by}`)}, ${t("it.about", { x: rough(e.min) })}`);
  }
  if (e.kind === "note") return `<div class="it-stop it-stop--note">${e.to > e.from ? `<p class="it-note">${esc(t("it.stay", { x: rough(e.to - e.from) }))}</p>` : ""}<p>${esc(x.note[LANG_AT[lang]])}</p></div>`;
  const p = placeById(x.id);
  return `
    <article class="it-stop">
      <a class="it-stop__img" href="${placeUrl(p.id)}" tabindex="-1" aria-hidden="true">${imgHtml(p.img ? thumb(p.id) : null, "", { tint: regionById(p.r).theme[0], style: "width:100%;height:100%;" })}</a>
      <div class="it-stop__text">
        <p class="it-stop__time">${esc(t("it.stay", { x: rough(e.stay) }))}</p>
        <h4 class="font-display"><span class="it-num">${n}</span><a href="${placeUrl(p.id)}">${esc(placeName(p, lang))}</a></h4>
        <p>${esc(placeShort(p, lang))}</p>
      </div>
    </article>`;
}

const minutesOf = (rows, kinds) => rows.reduce((n, e) => n + (kinds.includes(e.kind) ? (e.kind === "stop" ? e.stay : e.to - e.from) : 0), 0);

const regionsOfDay = (day) => [...new Set(day.filter((x) => x.id).map((x) => placeById(x.id).r))];

function dayHtml(day, rows, di, lang, isRoute, isLast, tips) {
  const places = day.filter((x) => x.id);
  const parts = partsOf(rows);
  const partName = (p) => (p.last === p.part ? t(`it.${p.part}`) : t("it.part.to", { a: t(`it.${p.part}`), b: t(`it.${p.last}`).toLowerCase() }));
  // Google Maps chỉ vẽ đường ô tô: nơi phải đi tàu, thuyền, cáp treo hay đi bộ đường rừng mới tới thì không đưa vào, và ghi rõ là đường bộ
  const byRoad = day.filter((x) => x.id && !"pfkh".includes(x.by || " ")).map((x) => placeById(x.id));
  const offRoad = day.some((x) => "pfkryh".includes(x.by || " "));
  // Sáng thức dậy ở đâu, đi qua vùng nào, tối ngủ ở đâu
  const { before, night } = rows;
  const moved = before !== night;
  const ends = [nightRegion(before), nightRegion(night)];
  const path = [before, ...regionsOfDay(day).filter((id) => !ends.includes(id)), night].filter((id, i, all) => id !== all[i - 1]);
  const where = isRoute || moved ? path.map((id) => nightName(id, lang)).join(" → ") : "";
  const far = rows.filter((e) => e.kind === "go" || e.kind === "home").reduce((a, e) => (e.min > (a?.min || 0) ? e : a), null);
  // Ngày đổi chỗ ngủ: đêm trước ở đâu, mấy giờ lên đường, đi bao lâu. Ngày ở yên một nơi thì chỉ nhắc khi có chặng xa.
  const go = rows.move;
  // Ngày chỉ đi đường, hoặc chỉ quanh quẩn một chỗ, thì bỏ phần bằng 0 chứ không ghi "0 phút"
  const ride = minutesOf(rows, ["go", "home"]), visit = minutesOf(rows, ["stop", "note"]);
  const totalText = [upper(around(parts[0].from, parts.at(-1).to, lang)),
    ride && visit ? t("it.total", { v: rough(visit), m: rough(ride) }) : visit ? t("it.total.visit", { v: rough(visit) }) : ride ? t("it.total.ride", { m: rough(ride) }) : ""].filter(Boolean).join(" · ");
  const leaveAt = (min) => around(half(min), half(min), lang);
  const moveText = upper(go
    ? [t(`it.move.${di ? "next" : "first"}${go.later ? ".late" : ""}`, { a: nightName(before, lang), b: nightName(night, lang), h: leaveAt(go.from) }),
      t(`it.move.time${go.fly ? ".fly" : go.via ? ".via" : ""}`, { x: rough(go.min) })].join(LANG_AT[lang] === 2 || LANG_AT[lang] === 4 ? "" : " ")
    : far?.min >= 90 ? t("it.far", { x: rough(far.min), h: leaveAt(far.from) }) : "");
  return `
    <section class="it-day" id="d${di + 1}" style="--day:${dayColor(di)};">
      <header class="it-day__head">
        <h3 class="font-display">${esc(t("plan.day", { n: di + 1 }))}${where ? `<small>${esc(upper(where))}</small>` : ""}<small class="it-day__total">${esc(totalText)}</small>${moveText ? `<small class="it-day__move">${esc(moveText)}</small>` : ""}</h3>
        ${byRoad.length ? `<a class="btn btn-sm no-print" href="${esc(googleMapsDirUrl(byRoad))}" target="_blank" rel="noreferrer">${icon("pin", 14)} ${esc(t("plan.gmaps"))}${offRoad ? ` (${esc(t("it.byroad"))})` : ""}</a>` : ""}
      </header>
      ${parts.map((p) => `<div class="it-slot"><p class="it-slot__name">${esc(partName(p))} <small>${esc(around(p.from, p.to, lang))}</small></p><div class="it-slot__body">${p.rows.map((e) => rowHtml(e, places.indexOf(e.x) + 1, lang, isLast, tips)).join("")}</div></div>`).join("")}
    </section>`;
}

function drawMap(days, lang, isRoute) {
  if (map) { map.remove(); map = null; }
  const el = document.getElementById("it-map");
  const L = window.L;
  if (!el || !L) return;
  map = L.map(el, { minZoom: 5, maxZoom: 17 }).setView([15.8, 108.2], 6);
  addBaseMap(map, lang);
  const all = [];
  days.forEach((day, di) => {
    const color = dayColor(di);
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
    // Cung nhiều vùng: nối cuối ngày này với đầu ngày sau bằng nét mảnh để thấy cả đường đi
    if (isRoute && all.length && line.length) L.polyline([all.at(-1), line[0]], { color: "#5b4a3a", weight: 2, opacity: 0.55, dashArray: "2 7" }).addTo(map);
    all.push(...line);
  });
  if (all.length === 1) map.setView(all[0], 12, { animate: false });
  else if (all.length) fitPins(map, all, 14);
}

const nDays = (n) => t("it.days", { n });
const regionUrl = (id, v = 0) => `./chuyen-di.html?r=${encodeURIComponent(id)}${v ? `&v=${v}` : ""}`;
const groupLink = (ids) => `<p class="it-top__group no-print"><a href="./di-doan.html?v=${ids.map(encodeURIComponent).join(".")}">${esc(t("it.group"))}</a></p>`;
const routeUrl = (id) => `./chuyen-di.html?c=${encodeURIComponent(id)}`;
/** Các vùng một cung đi qua, theo thứ tự, kèm những ngày ở đó */
function legsOf(route) {
  const legs = [];
  route.days.forEach((day, di) => regionsOfDay(day).forEach((id) => {
    const leg = legs.find((x) => x.id === id);
    if (leg) leg.to = di + 1; else legs.push({ id, from: di + 1, to: di + 1 });
  }));
  return legs;
}

function pickerHtml(lang) {
  const L = LANG_AT[lang];
  const groups = MACROS.map((m) => ({ m, list: REGIONS.filter((r) => r.macro === m.id) }));
  const on = tab === "region";
  const lengths = [[2, 4], [5, 6], [7, 14]].map(([a, b]) => ({ a, b, list: routes().filter((c) => c.days.length >= a && c.days.length <= b).sort((x, y) => x.days.length - y.days.length) }));
  const pickers = on ? `
      <label class="it-pick__select"><span class="eyebrow">${esc(t("it.pick"))}</span>
        <select id="it-region" class="field">
          ${routeId ? `<option value="" selected disabled>${esc(t("it.pick"))}</option>` : ""}
          ${groups.map(({ m, list }) => `<optgroup label="${esc(t(m.key))}">${list.map((r) => `<option value="${r.id}"${!routeId && r.id === regionId ? " selected" : ""}>${esc(regionName(r, lang))}</option>`).join("")}</optgroup>`).join("")}
        </select>
      </label>
      <div class="it-pick__chips">
        ${groups.map(({ m, list }) => `<div class="it-pick__row"><span class="it-pick__macro">${esc(t(m.key))}</span><div>${list.map((r) => `<a class="chip" href="${regionUrl(r.id)}" data-it-region="${r.id}"${!routeId && r.id === regionId ? ' aria-current="true"' : ""}>${esc(regionName(r, lang))}</a>`).join("")}</div></div>`).join("")}
      </div>` : `
      <label class="it-pick__select"><span class="eyebrow">${esc(t("it.pick.route"))}</span>
        <select id="it-route" class="field">
          ${routeId ? "" : `<option value="" selected disabled>${esc(t("it.pick.route"))}</option>`}
          ${lengths.map(({ a, b, list }) => `<optgroup label="${esc(nDays(`${a}–${b}`))}">${list.map((c) => `<option value="${c.id}"${c.id === routeId ? " selected" : ""}>${esc(c.name[L])} (${esc(nDays(c.days.length))})</option>`).join("")}</optgroup>`).join("")}
        </select>
      </label>
      <div class="it-pick__chips">
        ${lengths.map(({ a, b, list }) => `<div class="it-pick__row"><span class="it-pick__macro">${esc(nDays(`${a}–${b}`))}</span><div>${list.map((c) => `<a class="chip" href="${routeUrl(c.id)}" data-it-route="${c.id}"${c.id === routeId ? ' aria-current="true"' : ""}>${esc(c.name[L])} <small>${esc(nDays(c.days.length))}</small></a>`).join("")}</div></div>`).join("")}
      </div>`;
  return `
    <div class="it-pick no-print${compact ? " is-compact" : ""}">
      <div class="it-tabs">
        <button type="button" data-it-tab="region" aria-pressed="${on}">${esc(t("it.tab.region"))}</button>
        <button type="button" data-it-tab="route" aria-pressed="${!on}">${esc(t("it.tab.route"))}</button>
      </div>
      ${pickers}
      ${compact ? `<button type="button" class="it-pick__all" id="it-pick-all">${esc(t("it.pick.all"))}</button>` : ""}
    </div>`;
}

const routeCard = (c, lang) => {
  const legs = legsOf(c);
  const r = regionById(legs[0].id);
  return `
    <a class="it-route" href="${routeUrl(c.id)}" data-it-route="${c.id}">
      <span class="it-route__img">${legs.slice(0, 3).map((x) => `<i>${imgHtml(regionHero(regionById(x.id)), "", { tint: r.theme[0], style: "width:100%;height:100%;" })}</i>`).join("")}</span>
      <span class="it-route__text"><strong class="font-display">${esc(c.name[LANG_AT[lang]])}</strong><em>${esc(nDays(c.days.length))}</em><span>${esc(c.sub[LANG_AT[lang]])}</span></span>
    </a>`;
};

function regionTop(r, days, lang) {
  const name = regionName(r, lang);
  const list = plansOf(r.id);
  return `
      <section class="it-top" id="it-top" aria-live="polite">
        <div class="it-top__img">${imgHtml(regionHero(r), name, { tint: r.theme[0], eager: true, style: "width:100%;height:100%;" })}</div>
        <div class="it-top__text">
          <h2 class="font-display">${esc(t("it.of", { r: name }))}</h2>
          <p class="it-top__meta"><strong>${esc(nDays(days.length))}</strong><span>${esc(t("best"))}: ${esc(regionBest(r, lang))}</span></p>
          ${asked && asked !== days.length ? `<p class="it-top__way">${esc(t("it.near", { w: nDays(asked), n: nDays(days.length), r: name }))}</p>` : ""}
          <p class="it-top__way"><strong>${esc(t("it.arrive"))}.</strong> ${esc((regionText(r, lang) || r).transport)}</p>
          <div class="it-top__btns no-print">
            <a class="btn btn-solid" href="./vung-dat.html?r=${encodeURIComponent(r.id)}">${esc(t("it.region", { r: name }))} ${icon("arrow", 16)}</a>
            ${costLinkHtml(r.id, lang, "btn")}
            <button type="button" class="btn" id="it-print">${icon("print", 16)} ${esc(t("print"))}</button>
          </div>
          ${groupLink([r.id])}
        </div>
      </section>
      ${list.length > 1 ? `
      <div class="it-plans no-print" id="it-plans" style="--n:${list.length > 4 ? 3 : list.length};">
        <p class="eyebrow">${esc(t("it.ways"))}</p>
        <div>${list.map((p, i) => `<a href="${regionUrl(r.id, i)}" data-it-plan="${i}"${i === planAt ? ' aria-current="true"' : ""}><strong>${esc(p.name[LANG_AT[lang]])}</strong><small>${esc(nDays(p.days.length))}</small></a>`).join("")}</div>
      </div>` : ""}`;
}

function routeTop(c, lang) {
  const legs = legsOf(c);
  const first = regionById(legs[0].id);
  return `
      <section class="it-top" id="it-top" aria-live="polite">
        <div class="it-top__img it-top__img--many">${legs.slice(0, 4).map((x) => `<i>${imgHtml(regionHero(regionById(x.id)), regionName(regionById(x.id), lang), { tint: first.theme[0], eager: true, style: "width:100%;height:100%;" })}</i>`).join("")}</div>
        <div class="it-top__text">
          <h2 class="font-display">${esc(c.name[LANG_AT[lang]])}</h2>
          <p class="it-top__meta"><strong>${esc(nDays(c.days.length))}</strong><span>${esc(legs.map((x) => regionName(regionById(x.id), lang)).join(" → "))}</span></p>
          <p class="it-top__way">${esc(c.sub[LANG_AT[lang]])}</p>
          <div class="it-top__btns no-print">
            <button type="button" class="btn btn-solid" id="it-print">${icon("print", 16)} ${esc(t("print"))}</button>
          </div>
          ${groupLink(legs.map((x) => x.id))}
        </div>
      </section>`;
}

function render() {
  const lang = langStore.get();
  const route = routes().find((c) => c.id === routeId);
  const r = regionById(route ? legsOf(route)[0].id : regionId) || REGIONS[0];
  if (!route) regionId = r.id;
  if (!plansOf(regionId)[planAt]) planAt = 0;
  const days = route ? route.days : plansOf(r.id)[planAt].days;
  const clocks = clockOf(days, placeInfo);
  const tips = dishesFor(clocks, (id) => placeById(id).r);
  const tr = regionText(r, lang) || r;
  const used = new Set(days.flat().map((x) => x.id));
  const more = route ? [] : placesOfRegion(r.id).filter((p) => !used.has(p.id));
  const related = route
    ? routes().filter((c) => c !== route && legsOf(c).some((x) => legsOf(route).some((y) => y.id === x.id))).slice(0, 3)
    : routes().filter((c) => legsOf(c).some((x) => x.id === r.id));
  document.title = `${route ? route.name[LANG_AT[lang]] : t("it.of", { r: regionName(r, lang) })} — Dạo Việt`;

  const root = document.getElementById("trip-root");
  root.innerHTML = `
    <section class="page-head${compact ? " page-head--slim it-head" : ""}">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(t("nav.trip"))}</p>
        <h1 class="page-title">${esc(t("it.title"))}</h1>
        <p class="text-ink-2" style="margin-top:8px;max-width:640px;">${esc(t("it.sub"))}</p>
        <p class="it-count">${esc(t("it.count", { n: planCount(), r: REGIONS.length, c: routes().length }))}</p>
      </div>
    </section>
    <div class="wrap it">
      ${pickerHtml(lang)}
      ${route ? routeTop(route, lang) : regionTop(r, days, lang)}
      <div class="it-grid">
        <div class="it-days">
          <p class="it-note">${esc(t("it.note"))}</p>
          ${days.map((d, i) => dayHtml(d, clocks[i], i, lang, !!route, i === days.length - 1, tips)).join("")}
        </div>
        <aside class="it-aside">
          <div class="it-map no-print"><div id="it-map" class="mini-map" role="region" aria-label="${esc(t("it.map"))}"></div><p class="map-hint">${esc(t("map.wheel"))}</p></div>
          ${route ? `
          <div class="deep-panel on-dark">
            <h3 class="font-display">${esc(t("it.through"))}</h3>
            <ul class="it-legs">${legsOf(route).map((x) => `<li><a href="#d${x.from}">${esc(t("plan.day", { n: x.from === x.to ? x.from : `${x.from}–${x.to}` }))}</a><span><a href="${regionUrl(x.id)}" data-it-region="${x.id}">${esc(regionName(regionById(x.id), lang))}</a>${esc(t("best"))}: ${esc(regionBest(regionById(x.id), lang))}</span></li>`).join("")}</ul>
            ${giftsHtml([...new Set(legsOf(route).map((x) => x.id))], lang)}
          </div>` : `
          <div class="deep-panel on-dark">
            ${giftsHtml([r.id], lang) || `<h3 class="font-display">${esc(t("it.dishes"))}</h3><p>${esc(tr.food)}</p>`}
            ${tr.tips?.length ? `<h3 class="font-display">${esc(t("tips"))}</h3><ul>${tr.tips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          </div>`}
          ${more.length ? `<div class="it-more no-print"><h3 class="font-display">${esc(t("it.more"))}</h3><div>${more.map((p) => `<a class="chip" href="${placeUrl(p.id)}">${esc(placeName(p, lang))}</a>`).join("")}</div></div>` : ""}
        </aside>
      </div>
      ${related.length ? `<section class="it-also no-print"><h2 class="font-display">${esc(t(route ? "it.other" : "it.also"))}</h2><div>${related.map((c) => routeCard(c, lang)).join("")}</div></section>` : ""}
    </div>`;

  hydrateImages(root);
  const show = (next, target = "it-top") => {
    ({ regionId = regionId, planAt = 0, routeId = "" } = next);
    asked = 0;
    tab = routeId ? "route" : "region";
    compact = true;
    history.replaceState(null, "", routeId ? routeUrl(routeId) : regionUrl(regionId, planAt));
    render();
    document.getElementById(target)?.scrollIntoView({ block: "start", behavior: "smooth" });
  };
  const onPick = (attr, pick) => root.querySelectorAll(`[${attr}]`).forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    pick(a.getAttribute(attr));
  }));
  root.querySelector("#it-region")?.addEventListener("change", (e) => show({ regionId: e.target.value }));
  root.querySelector("#it-route")?.addEventListener("change", (e) => show({ routeId: e.target.value }));
  onPick("data-it-region", (id) => show({ regionId: id }));
  onPick("data-it-route", (id) => show({ routeId: id }));
  onPick("data-it-plan", (i) => show({ planAt: Number(i) }, "it-plans"));
  onPick("data-it-tab", (id) => {
    tab = id;
    compact = false;
    render();
    root.querySelector(`[data-it-tab="${id}"]`).focus({ preventScroll: true });
  });
  root.querySelector("#it-pick-all")?.addEventListener("click", () => {
    compact = false;
    render();
    root.querySelector(`[data-it-tab="${tab}"]`).focus({ preventScroll: true });
  });
  root.querySelector("#it-print").addEventListener("click", () => window.print());
  drawMap(days, lang, !!route);
}

loadCoreData().then(() => {
  const qs = new URLSearchParams(location.search);
  routeId = routes().find((c) => c.id === qs.get("c"))?.id || "";
  regionId = regionById(qs.get("r"))?.id || "ha-noi";
  planAt = Number(qs.get("v")) || 0;
  // Từ La bàn sang thì mở kiểu đi vừa với số ngày khách đã chọn
  const want = Number(qs.get("d"));
  if (want && !qs.has("v")) {
    const plans = plansOf(regionId);
    const sizes = plans.map((p) => p.days.length);
    const fit = sizes.filter((n) => n <= want);
    const size = fit.length ? Math.max(...fit) : Math.min(...sizes);
    // Cùng số ngày thì chọn theo nhịp độ: thích chậm lấy lịch nhẹ nhất, thích nhanh lấy lịch dày nhất
    const busy = (p) => clockOf(p.days, placeInfo).reduce((n, rows) => n + minutesOf(rows, ["go", "home", "stop", "note"]), 0);
    const same = plans.filter((p) => p.days.length === size);
    const turn = { slow: 1, fast: -1 }[qs.get("p")];
    planAt = plans.indexOf(turn ? same.reduce((a, b) => ((busy(b) - busy(a)) * turn < 0 ? b : a)) : same[0]);
    asked = want;
  }
  compact = qs.has("r") || Boolean(routeId);
  tab = routeId ? "route" : "region";
  initShell({ active: "trip", onLangChange: render });
  render();
}).catch((err) => showLoadError("trip-root", "trip", err));
