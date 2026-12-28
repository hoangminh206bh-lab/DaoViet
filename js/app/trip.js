// Dạo Việt — Upgraded Trip Planner (Route Map per Day + Share Link + 1-Click Templates + Multi-Trip Saver)
import {
  esc, fmtMoney, googleMapsDirUrl, hasCoords, haversineKm, loadCoreData, loadPlace,
  placeById, placeName, regionById, regionName, thumb, tripDate,
} from "./data.js";
import {
  basketStore, favStore, importToPlan, langStore, legacyKeyToId, newDay, newId, planStore,
  plannedIds, prefStore, savedTripsStore, sortedByRegion, takeLegacyQueue,
} from "./store.js";
import { addBaseMap } from "./basemap.js";
import { PLACES_PER_DAY, buildItinerary } from "./reco.js";
import { hydrateImages, icon, imgHtml, initShell, keepFocus, showLoadError, t } from "./shell.js";

const DAY_COLORS = ["#a8412a", "#2f4a3a", "#1d4ed8", "#b45309", "#7c3aed", "#0f766e", "#be123c"];

const TEMPLATES = [
  {
    id: "dalat-3d",
    title: { vi: "Đà Lạt 3 ngày 2 đêm", en: "Da Lat · 3 days, 2 nights", zh: "大叻 3天2晚", ko: "달랏 2박 3일", ja: "ダラット 2泊3日" },
    sub: { vi: "Hồ Tuyền Lâm · Cầu Đất · Phố sương mù", en: "Tuyen Lam · Cau Dat · Misty pine hills", zh: "泉林湖 · 求达茶丘 · 雾城", ko: "뚜옌럼 · 꺼우닷 · 안개 도시", ja: "トゥエンラム湖・カウダット茶畑" },
    days: [
      ["tuyenlam", "truclam", "datanla"],
      ["caudat", "linhphuoc", "ga"],
      ["xuanhuong", "domainemarie", "chodem"],
    ],
  },
  {
    id: "hagiang-3d",
    title: { vi: "Hà Giang Loop 3 ngày", en: "Ha Giang Loop · 3 days", zh: "河江环线 3天", ko: "하장 루프 3일", ja: "ハザンループ 3日間" },
    sub: { vi: "Quản Bạ · Đồng Văn · Đèo Mã Pí Lèng", en: "Quan Ba · Dong Van · Ma Pi Leng Pass", zh: "管簿 · 同文 · 马皮岭", ko: "꽌바 · 동반 · 마피렝 고개", ja: "クアンバー・ドンヴァン・マーピーレン峠" },
    days: [
      ["cot-moc-km0-ha-giang", "doc-bac-sum", "nui-doi-quan-ba"],
      ["doc-tham-ma", "dinh-vua-meo", "pho-co-dong-van", "cot-co-lung-cu"],
      ["deo-ma-pi-leng", "song-nho-que", "thung-lung-du-gia"],
    ],
  },
  {
    id: "central-3d",
    title: { vi: "Huế – Đà Nẵng – Hội An 3 ngày", en: "Hue – Da Nang – Hoi An · 3 days", zh: "顺化–岘港–会安 3天", ko: "후에·다낭·호이안 3일", ja: "フエ・ダナン・ホイアン 3日間" },
    sub: { vi: "Di sản cố đô · Đèo Hải Vân · Phố cổ đèn lồng", en: "Imperial heritage · Hai Van Pass · Lantern town", zh: "古都遗产 · 海云岭 · 灯笼古镇", ko: "고도 유산 · 하이반 고개 · 올드타운", ja: "古都遺産・ハイヴァン峠・ランタンの町" },
    days: [
      ["dai-noi-hue", "chua-thien-mu", "lang-khai-dinh"],
      ["deo-hai-van", "ban-dao-son-tra", "ngu-hanh-son"],
      ["pho-co-hoi-an", "chua-cau-hoi-an", "lang-rau-tra-que"],
    ],
  },
  {
    id: "phuquoc-2d",
    title: { vi: "Phú Quốc 2 ngày 1 đêm", en: "Phu Quoc · 2 days, 1 night", zh: "富国岛 2天1晚", ko: "푸꾸옥 1박 2일", ja: "フーコック 1泊2日" },
    sub: { vi: "Nam đảo · Bãi Sao · Làng chài Hàm Ninh", en: "South island · Sao Beach · Ham Ninh", zh: "南岛 · 白沙滩 · 函宁渔村", ko: "남부 섬 · 사오 비치 · 함닌 마을", ja: "南部・サオビーチ・ハムニン漁村" },
    days: [
      ["bai-sao", "nha-tu-phu-quoc", "cap-treo-hon-thom"],
      ["suoi-tranh", "lang-chai-ham-ninh", "dinh-cau-cho-dem"],
    ],
  },
  {
    id: "vungtau-2d",
    title: { vi: "Vũng Tàu cuối tuần 2 ngày", en: "Vung Tau Weekend · 2 days", zh: "头顿周末 2天", ko: "붕따우 주말 2일", ja: "ブンタウ週末 2日間" },
    sub: { vi: "Bãi Trước · Bạch Dinh · Mũi Nghinh Phong", en: "Front Beach · White Palace · Nghinh Phong Cape", zh: "前滩 · 白宫 · 迎风角", ko: "바이쯔억 · 바익딘 · 응잉퐁 곶", ja: "フロントビーチ・白宮・ギンフォン岬" },
    days: [
      ["bai-truoc", "bach-dinh", "hai-dang-vung-tau"],
      ["mui-nghinh-phong", "tuong-chua-kito-vua", "hon-ba"],
    ],
  },
];

let statusMsg = "";
let undoPlan = null;
let routeMap = null;
let sharedPreview = null;

function parseSharedFromUrl() {
  const sp = new URLSearchParams(location.search);
  const raw = sp.get("plan");
  if (!raw) return null;
  const seen = new Set();
  const days = raw
    .split("|")
    .map((seg) => seg.split(",").map((x) => x.trim()).filter((id) => placeById(id) && !seen.has(id) && seen.add(id)))
    .filter((arr) => arr.length > 0);
  if (!days.length) return null;
  const people = Math.max(1, Math.min(50, Number(sp.get("n")) || 2));
  return { days, people, totalPlaces: days.reduce((s, a) => s + a.length, 0) };
}

function buildShareUrl(plan) {
  const encoded = plan.days.map((d) => d.items.join(",")).filter(Boolean).join("|");
  const u = new URL("./chuyen-di.html", location.href);
  if (encoded) u.searchParams.set("plan", encoded);
  u.searchParams.set("n", String(plan.people || 2));
  return u.href;
}

function dayDistanceKm(items) {
  const pts = items.map((id) => placeById(id)).filter(hasCoords);
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += haversineKm([pts[i - 1].lat, pts[i - 1].lng], [pts[i].lat, pts[i].lng]);
  }
  return total;
}

function renderRouteMap(plan, lang) {
  if (routeMap) { routeMap.remove(); routeMap = null; }
  const el = document.getElementById("tr-route-map");
  if (!el || !window.L) return;

  const allPts = [];
  plan.days.forEach((d, di) => {
    d.items.forEach((id, ii) => {
      const p = placeById(id);
      if (hasCoords(p)) allPts.push({ p, di, ii });
    });
  });

  if (!allPts.length) return;

  routeMap = window.L.map(el, { zoomControl: true, scrollWheelZoom: false }).setView([15.8, 108.2], 6);
  addBaseMap(routeMap, lang);

  const bounds = [];
  plan.days.forEach((d, di) => {
    const color = DAY_COLORS[di % DAY_COLORS.length];
    const coords = [];
    d.items.forEach((id, ii) => {
      const p = placeById(id);
      if (!hasCoords(p)) return;
      coords.push([p.lat, p.lng]);
      bounds.push([p.lat, p.lng]);
      const markerIcon = window.L.divIcon({
        className: "",
        html: `<div class="route-pin" style="background:${color};">${di + 1}.${ii + 1}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      });
      window.L.marker([p.lat, p.lng], { icon: markerIcon })
        .addTo(routeMap)
        .bindPopup(`<strong>${esc(t("plan.day", { n: di + 1 }))} · #${ii + 1}</strong><br>${esc(placeName(p, lang))}<br><a href="./dia-danh.html?id=${encodeURIComponent(p.id)}">${esc(t("read.full"))} →</a>`);
    });
    if (coords.length >= 2) {
      window.L.polyline(coords, { color, weight: 3.5, opacity: 0.85, dashArray: "6 6" }).addTo(routeMap);
    }
  });

  // Không chạy hiệu ứng: bản đồ có thể bị vẽ lại trước khi hiệu ứng kết thúc
  if (bounds.length === 1) routeMap.setView(bounds[0], 12, { animate: false });
  else if (bounds.length > 1) routeMap.fitBounds(bounds, { padding: [36, 36], maxZoom: 13, animate: false });
}

const clone = (x) => JSON.parse(JSON.stringify(x));
const COST_KEYS = ["lodging", "food", "transport", "other"];
const planHasContent = (p) =>
  p.days.some((d) => d.items.length || d.note || COST_KEYS.some((k) => d[k])) || Object.values(p.placeNotes || {}).some(Boolean);

const rerender = () => keepFocus(document.getElementById("trip-root"), renderPage);

function setPlan(updater, msg = "") {
  undoPlan = null;
  statusMsg = msg;
  planStore.set(updater);
  rerender();
}

// Thao tác làm mất dữ liệu đã nhập: giữ bản cũ để hoàn tác và đưa thông báo vào tầm nhìn
function replacePlan(updater, msg) {
  const before = planStore.get();
  undoPlan = planHasContent(before) ? clone(before) : null;
  statusMsg = msg;
  planStore.set(updater);
  renderPage();
  document.getElementById("tr-notice")?.scrollIntoView({ block: "center", behavior: "instant" });
  document.getElementById("tr-undo")?.focus({ preventScroll: true });
}

// Sửa một ô nhập: không vẽ lại trang, để phím Tab còn đi tiếp được
function editPlan(updater) {
  undoPlan = null;
  statusMsg = "";
  document.getElementById("tr-notice")?.remove();
  planStore.set(updater);
  refreshSummary();
}

// Giá trong index không phân biệt "miễn phí" đã xác nhận với chưa xác minh, nên phải đọc dữ liệu chi tiết
const freeTickets = new Map();
function checkFreeTicket(id) {
  if (freeTickets.has(id)) return;
  freeTickets.set(id, false);
  loadPlace(id).then((full) => {
    if (full.ticket?.amount !== 0 || full.ticket.unverified) return;
    freeTickets.set(id, true);
    refreshSummary();
  }).catch(() => freeTickets.delete(id));
}

// Các điểm dùng chung một vé trong ngày: chỉ tính tiền một lần mỗi ngày
const SHARED_TICKET = {
  "vinh-ha-long": "ha-long", "hang-sung-sot": "ha-long", "dao-ti-top": "ha-long",
  "pho-co-hoi-an": "hoi-an", "chua-cau-hoi-an": "hoi-an",
};

function refreshSummary() {
  const lang = langStore.get();
  const plan = planStore.get();
  let total = 0, unknown = 0, stops = 0;
  plan.days.forEach((d, di) => {
    COST_KEYS.forEach((k) => { total += d[k] || 0; });
    const paid = new Set();
    d.items.forEach((id) => {
      const p = placeById(id);
      if (!p) return;
      stops++;
      if (p.tk > 0) {
        const pass = SHARED_TICKET[id] || id;
        if (paid.has(pass)) return;
        paid.add(pass); total += p.tk * plan.people; return; }
      checkFreeTicket(id);
      if (!freeTickets.get(id)) unknown++;
    });
    const dateEl = document.querySelector(`[data-day-date="${di}"]`);
    const date = tripDate(plan.start, di, lang);
    if (dateEl) dateEl.textContent = date ? `· ${date}` : "";
  });
  const totalEl = document.getElementById("tr-total");
  if (!totalEl) return;
  totalEl.textContent = fmtMoney(total, lang);
  document.getElementById("tr-total-meta").textContent = [
    t("count.places", { n: stops }),
    `${plan.days.length} ${lang === "en" && plan.days.length === 1 ? "day" : t("days")}`,
    unknown ? `${t("ticket")}: ${unknown} ${t("unverified").toLowerCase()}` : "",
  ].filter(Boolean).join(" · ");
  document.getElementById("tr-start").closest("label").classList.toggle("no-print", !plan.start);
}

const kmLabel = (km) => (km > 0 ? `~${km < 10 ? km.toFixed(1) : Math.round(km)} km ${t("plan.crow")}` : "");

function renderPage() {
  const lang = langStore.get();
  document.title = `${t("nav.trip")} — Dạo Việt`;

  const plan = planStore.get();
  const basket = sortedByRegion(basketStore.get());
  const favs = sortedByRegion(favStore.get());
  const savedTrips = savedTripsStore.get();
  const inPlan = plannedIds(plan);
  const totalStops = inPlan.size;
  const hasMappedStops = plan.days.some((d) => d.items.some((id) => hasCoords(placeById(id))));

  const root = document.getElementById("trip-root");
  root.innerHTML = `
    <section class="page-head">
      <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;">
        <div>
          <p class="eyebrow text-seal">${esc(t("nav.trip"))}</p>
          <h1 class="page-title">${esc(t("tools.trip"))}</h1>
          <p class="text-ink-2" style="margin-top:8px;max-width:620px;">${esc(t("tools.trip.d"))}</p>
        </div>
        <div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" id="tr-add-day" class="btn btn-solid btn-sm">${icon("plus", 15)} ${esc(t("plan.day.add"))}</button>
          ${totalStops ? `<button type="button" id="tr-share" class="btn btn-seal btn-sm">${esc(t("plan.share"))} ↗</button>` : ""}
          <button type="button" id="tr-print" class="btn btn-sm">${icon("print", 15)} ${esc(t("print"))}</button>
          ${totalStops ? `<button type="button" id="tr-reset" class="btn btn-sm">${esc(t("plan.clear.all"))}</button>` : ""}
        </div>
      </div>
    </section>

    <section class="wrap" style="padding-top:24px;">
      ${sharedPreview ? `
        <div class="notice notice-ok no-print" style="margin-bottom:20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <span>${esc(t(sharedPreview.auto ? "plan.auto.banner" : "plan.shared.banner", { d: sharedPreview.days.length, p: sharedPreview.totalPlaces }))}</span>
          <div style="display:flex;gap:8px;">
            <button type="button" id="tr-apply-shared" class="btn btn-solid btn-sm">${esc(t("plan.shared.apply"))}</button>
            <button type="button" id="tr-dismiss-shared" class="btn btn-sm">${esc(t("close"))}</button>
          </div>
        </div>` : ""}

      ${statusMsg ? `<div id="tr-notice" class="notice notice-ok no-print" role="status" style="margin-bottom:20px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
        <span>${esc(statusMsg)}</span>
        ${undoPlan ? `<button type="button" id="tr-undo" class="btn btn-solid btn-sm">${esc(t("plan.undo"))}</button>` : ""}
      </div>` : ""}

      <!-- 1. SELECTION BASKET -->
      <div class="planner-day no-print" style="background:var(--paper-2);">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <p class="eyebrow text-seal">${esc(t("dock.label"))} (${basket.length})</p>
            <p class="text-ink-2" style="font-size:.88rem;margin-top:4px;">
              ${basket.length ? esc(t("dock.count", { n: basket.length })) : esc(t("plan.basket.empty"))}
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${basket.length ? `<button type="button" id="tr-import-basket" class="btn btn-seal btn-sm">${esc(t("dock.import"))}</button>` : ""}
            ${basket.length ? `<button type="button" id="tr-clear-basket" class="btn btn-sm">${esc(t("plan.basket.clear"))}</button>` : ""}
            ${favs.length ? `<button type="button" id="tr-import-favs" class="btn btn-sm">${esc(t("nav.fav"))} (${favs.length}) → ${esc(t("nav.trip"))}</button>` : ""}
            <a href="./kham-pha.html" class="btn btn-sm">${icon("plus", 15)} ${esc(t("nav.explore"))}</a>
          </div>
        </div>
        ${basket.length ? `
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
            ${basket.map((id) => {
              const p = placeById(id);
              return `<span class="chip" style="background:var(--paper-card);">
                <a href="./dia-danh.html?id=${encodeURIComponent(id)}" style="text-decoration:none;">${esc(placeName(p, lang))}</a>
                ${inPlan.has(id) ? `<span class="text-seal" style="font-size:.72rem;">✓</span>` : ""}
                <button type="button" data-rm-basket="${esc(id)}" aria-label="${esc(t("delete"))}" style="margin-left:4px;opacity:.7;">×</button>
              </span>`;
            }).join("")}
          </div>` : ""}
      </div>

      <!-- 2. 1-CLICK SAMPLE ITINERARIES (Clearly marked as templates, never auto-filled) -->
      <details class="planner-day no-print" ${totalStops === 0 ? "open" : ""}>
        <summary style="cursor:pointer;display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;list-style:none;">
          <span class="eyebrow text-seal">${esc(t("plan.tpl.k"))} (${TEMPLATES.length})</span>
          <span class="text-mute" style="font-size:.82rem;">${esc(t("plan.tpl.note"))}</span>
        </summary>
        <div class="tpl-grid" style="margin-top:16px;">
          ${TEMPLATES.map((tpl) => {
            const count = tpl.days.reduce((s, a) => s + a.length, 0);
            return `<div class="tpl-card">
              <p class="font-display" style="font-size:1.25rem;line-height:1.2;">${esc(tpl.title[lang] || tpl.title.vi)}</p>
              <p class="text-ink-2" style="font-size:.82rem;margin-top:4px;flex:1;">${esc(tpl.sub[lang] || tpl.sub.vi)}</p>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:12px;gap:8px;">
                <span class="text-mute" style="font-size:.76rem;">${tpl.days.length} ${esc(t("days"))} · ${esc(t("count.places", { n: count }))}</span>
                <button type="button" class="btn btn-solid btn-sm" style="white-space:nowrap;flex-shrink:0;" data-apply-tpl="${esc(tpl.id)}">${esc(t("plan.tpl.apply"))}</button>
              </div>
            </div>`;
          }).join("")}
        </div>
      </details>

      <!-- 3. DAILY ROUTE MAP -->
      <section class="planner-day no-print">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;">
          <h2 class="eyebrow text-seal">${esc(t("plan.route.title"))}</h2>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${plan.days.map((d, di) => {
              const km = dayDistanceKm(d.items);
              return `<span style="display:inline-flex;align-items:center;gap:5px;font-size:.78rem;">
                <span style="width:10px;height:10px;border-radius:50%;background:${DAY_COLORS[di % DAY_COLORS.length]};display:inline-block;"></span>
                ${esc(t("plan.day", { n: di + 1 }))}${km > 0 ? ` (${esc(kmLabel(km))})` : ""}
              </span>`;
            }).join("")}
          </div>
        </div>
        ${hasMappedStops
          ? `<div id="tr-route-map" style="width:100%;height:340px;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:#cde3eb;"></div>`
          : `<p class="text-mute" style="font-size:.88rem;padding:12px 0;">${esc(t("plan.route.empty"))}</p>`}
      </section>

      <!-- 4. SETTINGS & BUDGET SUMMARY -->
      <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));margin-bottom:24px;">
        <label class="planner-day" style="margin:0;display:flex;flex-direction:column;gap:8px;">
          <span class="eyebrow text-mute">${esc(t("plan.start"))}</span>
          <input id="tr-start" type="date" class="field" style="margin-top:auto;" value="${esc(plan.start)}">
        </label>
        <label class="planner-day" style="margin:0;display:flex;flex-direction:column;gap:8px;">
          <span class="eyebrow text-mute">${esc(t("plan.people"))}</span>
          <input id="tr-people" type="number" min="1" max="50" class="field" style="margin-top:auto;" value="${plan.people}">
        </label>
        <label class="planner-day no-print" style="margin:0;display:flex;flex-direction:column;gap:8px;">
          <span class="eyebrow text-mute">${esc(t("plan.pace"))}</span>
          <input id="tr-pace" type="number" min="1" max="8" class="field" style="margin-top:auto;" value="${plan.pace}">
        </label>
        <div class="planner-day" style="margin:0;background:var(--c-deep);color:#fff;border-top:6px solid var(--c-pop);">
          <span class="eyebrow" style="color:rgba(244,239,230,.7);">${esc(t("plan.total"))}</span>
          <p id="tr-total" class="font-display tabular" style="font-size:1.75rem;margin-top:6px;"></p>
          <p id="tr-total-meta" style="font-size:.76rem;color:rgba(244,239,230,.72);margin-top:2px;"></p>
        </div>
      </div>

      <!-- 5. DAYS LIST -->
      <div>
        ${plan.days.map((day, di) => {
          const color = DAY_COLORS[di % DAY_COLORS.length];
          const km = dayDistanceKm(day.items);
          return `
          <section class="planner-day" data-day-idx="${di}" style="border-left:4px solid ${color};">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--line);">
              <h2 class="font-display" style="font-size:1.6rem;font-weight:400;display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;">
                <span style="width:10px;height:10px;border-radius:50%;background:${color};display:inline-block;"></span>
                ${esc(t("plan.day", { n: di + 1 }))}
                <span data-day-date="${di}" style="font-size:1.1rem;"></span>
                <span class="text-mute" style="font-family:var(--font-sans);font-size:.82rem;">(${esc(t("count.places", { n: day.items.length }))}${km > 0 ? ` · ${esc(kmLabel(km))}` : ""})</span>
              </h2>
              <div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;">
                ${day.items.length ? `<a class="btn btn-sm" href="${esc(googleMapsDirUrl(day.items.map(placeById).filter(Boolean)))}" target="_blank" rel="noreferrer">${icon("pin", 14)} ${esc(t("plan.gmaps"))} ↗</a>` : ""}
                ${plan.days.length > 1 ? `<button type="button" class="btn btn-sm" data-rm-day="${di}" aria-label="${esc(t("delete"))} — ${esc(t("plan.day", { n: di + 1 }))}">${icon("trash", 14)} ${esc(t("delete"))}</button>` : ""}
              </div>
            </div>

            ${day.items.length ? `
              <div style="margin-top:8px;">
                ${day.items.map((id, ii) => {
                  const p = placeById(id);
                  if (!p) return "";
                  const r = regionById(p.r);
                  return `
                    <div class="planner-item">
                      <a href="./dia-danh.html?id=${encodeURIComponent(id)}" style="display:flex;align-items:center;gap:12px;flex:1;min-width:210px;text-decoration:none;">
                        ${imgHtml(p.img ? thumb(id) : null, "", { tint: r?.theme?.[1] || "#2e3b36", style: "width:60px;height:46px;border-radius:6px;flex-shrink:0;" })}
                        <span style="min-width:0;">
                          <span style="display:block;font-weight:500;">${ii + 1}. ${esc(placeName(p, lang))}</span>
                          <span class="text-mute" style="display:block;font-size:.78rem;">${esc(regionName(r, lang))}${p.d ? ` · ~${p.d} ${esc(t("min"))}` : ""}${p.tk ? ` · ${esc(fmtMoney(p.tk, lang))}` : ""}</span>
                        </span>
                      </a>
                      <div class="no-print" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
                        <button type="button" class="icon-btn" data-mv-up="${di}:${ii}" ${ii === 0 ? "disabled" : ""} aria-label="${esc(t("up"))}">${icon("up", 16)}</button>
                        <button type="button" class="icon-btn" data-mv-dn="${di}:${ii}" ${ii === day.items.length - 1 ? "disabled" : ""} aria-label="${esc(t("down"))}">${icon("down", 16)}</button>
                        ${plan.days.length > 1 ? `
                          <select class="field" style="width:auto;min-height:36px;padding:2px 8px;font-size:.8rem;" data-mv-day="${di}:${ii}" aria-label="${esc(t("plan.moveto"))} — ${esc(placeName(p, lang))}">
                            ${plan.days.map((_, td) => `<option value="${td}"${td === di ? " selected" : ""}>${esc(t("plan.day", { n: td + 1 }))}</option>`).join("")}
                          </select>` : ""}
                        <button type="button" class="icon-btn" data-rm-item="${di}:${ii}" aria-label="${esc(t("delete"))}">${icon("trash", 16)}</button>
                      </div>
                      <input type="text" class="field" data-place-note="${esc(id)}" aria-label="${esc(t("plan.note.edit"))} — ${esc(placeName(p, lang))}" value="${esc(plan.placeNotes[id] || "")}" placeholder="${esc(t("plan.note.ph"))}" style="min-height:36px;font-size:.84rem;margin-top:4px;">
                    </div>`;
                }).join("")}
              </div>` : `<p class="text-mute" style="padding:18px 0;font-size:.9rem;">${esc(t("plan.day.empty"))}</p>`}

            <div style="margin-top:14px;padding-top:14px;border-top:1px dashed var(--line);display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));align-items:end;">
              <label style="grid-column:1/-1;">
                <span class="eyebrow text-mute">${esc(t("plan.day.note"))}</span>
                <input type="text" class="field" data-day-note="${di}" placeholder=" " value="${esc(day.note)}" style="margin-top:4px;min-height:38px;">
              </label>
              ${COST_KEYS.map((k) => `
                <label>
                  <span class="eyebrow text-mute" style="text-transform:none;letter-spacing:.04em;">${esc(t("cost." + k))}</span>
                  <input type="number" min="0" step="50000" class="field" data-day-cost="${di}:${k}" value="${day[k] || ""}" placeholder="0 ₫" style="margin-top:4px;min-height:38px;">
                </label>`).join("")}
            </div>
          </section>`;
        }).join("")}
      </div>

      <!-- 6. SAVED MULTIPLE TRIPS -->
      <section class="planner-day no-print" style="margin-top:28px;">
        <p class="eyebrow text-seal">${esc(t("plan.saved.k"))} (${savedTrips.length})</p>
        <form id="tr-save-trip-form" style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">
          <input id="tr-save-name" type="text" class="field" style="flex:1;min-width:220px;" maxlength="80" placeholder="${esc(t("plan.saved.ph"))}" required>
          <button type="submit" class="btn btn-solid btn-sm" ${totalStops === 0 ? "disabled" : ""}>${esc(t("plan.saved.save"))}</button>
        </form>
        ${savedTrips.length ? `
          <ul style="margin-top:14px;">
            ${savedTrips.map((st) => {
              const cnt = st.plan.days.reduce((s, d) => s + d.items.length, 0);
              return `<li style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-bottom:1px solid var(--line);">
                <div>
                  <strong style="font-size:.94rem;">${esc(st.name)}</strong>
                  <span class="text-mute" style="font-size:.78rem;margin-left:8px;">${st.plan.days.length} ${esc(t("days"))} · ${esc(t("count.places", { n: cnt }))}</span>
                </div>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="btn btn-sm" data-load-trip="${esc(st.id)}">${esc(t("plan.saved.load"))}</button>
                  <button type="button" class="icon-btn" data-del-trip="${esc(st.id)}" aria-label="${esc(t("delete"))}">${icon("trash", 15)}</button>
                </div>
              </li>`;
            }).join("")}
          </ul>` : ""}
      </section>
    </section>
  `;

  hydrateImages(root);
  refreshSummary();

  // Render Leaflet route map
  if (hasMappedStops) renderRouteMap(plan, lang);

  // Wire buttons
  root.querySelector("#tr-add-day").addEventListener("click", () => setPlan((p) => ({ ...p, days: [...p.days, newDay()] })));
  root.querySelector("#tr-print").addEventListener("click", () => window.print());
  const resetBtn = root.querySelector("#tr-reset");
  if (resetBtn) resetBtn.addEventListener("click", () =>
    replacePlan((p) => ({ ...p, days: [newDay()], placeNotes: {} }), t("plan.reset.done")));
  root.querySelector("#tr-undo")?.addEventListener("click", () => {
    const before = undoPlan;
    setPlan(() => before, t("plan.undo.done"));
  });
  const shareBtn = root.querySelector("#tr-share");
  if (shareBtn) shareBtn.addEventListener("click", () => {
    const url = buildShareUrl(planStore.get());
    const manual = () => window.prompt(t("plan.share"), url);
    if (!navigator.clipboard) { manual(); return; }
    navigator.clipboard.writeText(url).then(() => {
      undoPlan = null;
      statusMsg = t("plan.share.ok");
      rerender();
    }).catch(manual);
  });

  const cleanTripUrl = () => {
    const curLang = new URLSearchParams(location.search).get("lang");
    history.replaceState(null, "", curLang ? `./chuyen-di.html?lang=${encodeURIComponent(curLang)}` : "./chuyen-di.html");
  };
  const applyShared = root.querySelector("#tr-apply-shared");
  if (applyShared && sharedPreview) applyShared.addEventListener("click", () => {
    const sp = sharedPreview;
    sharedPreview = null;
    cleanTripUrl();
    if (sp.auto) applyAuto(sp.days);
    else replacePlan((p) => ({ ...p, people: sp.people, days: sp.days.map((items) => newDay(items)) }), t("plan.shared.apply") + " ✓");
  });
  const dismissShared = root.querySelector("#tr-dismiss-shared");
  if (dismissShared) dismissShared.addEventListener("click", () => {
    sharedPreview = null;
    cleanTripUrl();
    renderPage();
  });

  root.querySelectorAll("[data-apply-tpl]").forEach((btn) => btn.addEventListener("click", () => {
    const tpl = TEMPLATES.find((x) => x.id === btn.dataset.applyTpl);
    if (!tpl) return;
    const validDays = tpl.days.map((arr) => arr.filter((id) => !!placeById(id))).filter((a) => a.length);
    replacePlan((p) => ({ ...p, days: validDays.map((items) => newDay(items)) }), `${tpl.title[lang] || tpl.title.vi} ✓`);
  }));

  root.querySelector("#tr-start").addEventListener("change", (e) => editPlan((p) => ({ ...p, start: e.target.value })));
  root.querySelector("#tr-people").addEventListener("change", (e) => {
    const people = Math.min(50, Math.max(1, Math.round(Number(e.target.value)) || 1));
    e.target.value = people;
    editPlan((p) => ({ ...p, people }));
  });
  root.querySelector("#tr-pace").addEventListener("change", (e) => {
    const pace = Math.min(8, Math.max(1, Math.round(Number(e.target.value)) || 3));
    e.target.value = pace;
    editPlan((p) => ({ ...p, pace }));
  });

  const impBasket = root.querySelector("#tr-import-basket");
  if (impBasket) impBasket.addEventListener("click", () => {
    importIds(basketStore.get());
    basketStore.set([]);
    rerender();
  });
  const clrBasket = root.querySelector("#tr-clear-basket");
  if (clrBasket) clrBasket.addEventListener("click", () => { basketStore.set([]); rerender(); });
  const impFavs = root.querySelector("#tr-import-favs");
  if (impFavs) impFavs.addEventListener("click", () => {
    importIds(favStore.get());
    rerender();
  });
  root.querySelectorAll("[data-rm-basket]").forEach((b) => b.addEventListener("click", () => {
    basketStore.set((arr) => arr.filter((x) => x !== b.dataset.rmBasket));
    rerender();
  }));
  root.querySelectorAll("[data-rm-day]").forEach((b) => b.addEventListener("click", () => {
    const di = Number(b.dataset.rmDay);
    const d = planStore.get().days[di];
    const drop = (p) => ({ ...p, days: p.days.filter((_, i) => i !== di) });
    if (d.items.length || d.note || COST_KEYS.some((k) => d[k])) replacePlan(drop, t("plan.day.removed", { n: di + 1 }));
    else setPlan(drop);
  }));
  root.querySelectorAll("[data-rm-item]").forEach((b) => b.addEventListener("click", () => {
    const [di, ii] = b.dataset.rmItem.split(":").map(Number);
    setPlan((p) => ({ ...p, days: p.days.map((d, i) => i === di ? { ...d, items: d.items.filter((_, k) => k !== ii) } : d) }));
  }));
  root.querySelectorAll("[data-mv-up]").forEach((b) => b.addEventListener("click", () => {
    const [di, ii] = b.dataset.mvUp.split(":").map(Number);
    if (ii <= 0) return;
    setPlan((p) => ({
      ...p,
      days: p.days.map((d, i) => {
        if (i !== di) return d;
        const a = [...d.items];
        [a[ii - 1], a[ii]] = [a[ii], a[ii - 1]];
        return { ...d, items: a };
      }),
    }));
  }));
  root.querySelectorAll("[data-mv-dn]").forEach((b) => b.addEventListener("click", () => {
    const [di, ii] = b.dataset.mvDn.split(":").map(Number);
    setPlan((p) => ({
      ...p,
      days: p.days.map((d, i) => {
        if (i !== di || ii >= d.items.length - 1) return d;
        const a = [...d.items];
        [a[ii], a[ii + 1]] = [a[ii + 1], a[ii]];
        return { ...d, items: a };
      }),
    }));
  }));
  root.querySelectorAll("[data-mv-day]").forEach((sel) => sel.addEventListener("change", () => {
    const [fromD, ii] = sel.dataset.mvDay.split(":").map(Number);
    const toD = Number(sel.value);
    if (fromD === toD) return;
    setPlan((p) => {
      const id = p.days[fromD].items[ii];
      return {
        ...p,
        days: p.days.map((d, i) => {
          if (i === fromD) return { ...d, items: d.items.filter((_, k) => k !== ii) };
          if (i === toD) return { ...d, items: [...d.items, id] };
          return d;
        }),
      };
    });
  }));
  root.querySelectorAll("[data-day-note]").forEach((inp) => inp.addEventListener("change", () => {
    const di = Number(inp.dataset.dayNote);
    editPlan((p) => ({ ...p, days: p.days.map((d, i) => i === di ? { ...d, note: inp.value } : d) }));
  }));
  root.querySelectorAll("[data-place-note]").forEach((inp) => inp.addEventListener("change", () => {
    const pid = inp.dataset.placeNote;
    editPlan((p) => ({ ...p, placeNotes: { ...p.placeNotes, [pid]: inp.value } }));
  }));
  root.querySelectorAll("[data-day-cost]").forEach((inp) => inp.addEventListener("change", () => {
    const [di, k] = inp.dataset.dayCost.split(":");
    const val = Math.max(0, Number(inp.value) || 0);
    editPlan((p) => ({ ...p, days: p.days.map((d, i) => i === Number(di) ? { ...d, [k]: val } : d) }));
  }));

  // Multi-trip save / load / delete
  root.querySelector("#tr-save-trip-form").addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = root.querySelector("#tr-save-name").value.trim();
    if (!name || totalStops === 0) return;
    const snap = clone(planStore.get());
    savedTripsStore.set((prev) => [{ id: newId(), name, plan: snap }, ...prev]);
    undoPlan = null;
    statusMsg = `${t("plan.saved.save")}: ${name} ✓`;
    renderPage();
    document.getElementById("tr-notice")?.scrollIntoView({ block: "center", behavior: "instant" });
  });
  root.querySelectorAll("[data-load-trip]").forEach((btn) => btn.addEventListener("click", () => {
    const found = savedTripsStore.get().find((x) => x.id === btn.dataset.loadTrip);
    if (!found) return;
    replacePlan(() => clone(found.plan), `${found.name} ✓`);
  }));
  root.querySelectorAll("[data-del-trip]").forEach((btn) => btn.addEventListener("click", () => {
    const trip = savedTripsStore.get().find((x) => x.id === btn.dataset.delTrip);
    if (!trip || !window.confirm(t("plan.trip.del.confirm", { n: trip.name }))) return;
    savedTripsStore.set((prev) => prev.filter((x) => x.id !== trip.id));
    rerender();
  }));
}

function importIds(ids) {
  const res = importToPlan(ids);
  undoPlan = null;
  statusMsg = t("dock.done", { a: res.added, s: res.skipped });
}

function applyAuto(days) {
  replacePlan(
    (p) => ({ ...p, pace: PLACES_PER_DAY[prefStore.get().pace] || p.pace, days: days.map((items) => newDay(items)) }),
    t("plan.auto.done")
  );
}

loadCoreData().then(() => {
  sharedPreview = parseSharedFromUrl();

  // Điểm chọn từ trang 3D / trang chi tiết cũ (hàng đợi riêng hoặc ?add=dalat:ga)
  const sp = new URLSearchParams(location.search);
  const incoming = [...new Set([...takeLegacyQueue(), ...sp.getAll("add").map(legacyKeyToId)])].filter((id) => placeById(id));
  if (incoming.length) importIds(incoming);

  // Lịch gợi ý từ La bàn: chỉ tự áp dụng khi lịch đang trống
  let auto = null;
  if (sp.has("auto")) {
    const days = buildItinerary(prefStore.get());
    if (planHasContent(planStore.get())) sharedPreview = { days, auto: true, totalPlaces: days.flat().length };
    else auto = days;
  }
  if (sp.has("add") || sp.has("auto") || sp.has("lang")) {
    ["add", "auto", "lang"].forEach((k) => sp.delete(k));
    history.replaceState(null, "", `./chuyen-di.html${sp.size ? `?${sp}` : ""}`);
  }

  initShell({ active: "trip", hideDock: true, onLangChange: renderPage });
  renderPage();
  if (auto) applyAuto(auto);
}).catch((err) => showLoadError("trip-root", "trip", err));
