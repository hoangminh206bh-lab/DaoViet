// Dạo Việt — Giao diện trang tự chọn chuyến đi, lập lịch trình cá nhân hóa và hồ sơ booking tổng hợp (Đà Lạt).
// Tệp này chỉ vẽ giao diện và xử lý tương tác; dữ liệu ở gia-da-lat.js, thuật toán ở xep-ngay.js & tinh-chuyen.js, hồ sơ ở ho-so-booking.js.
import { esc, googleMapsDirUrl, hero, loadCoreData, norm, placeById, regionById, thumb } from "./data.js";
import { creditsBlockHtml, hydrateImages, icon, imgHtml, initShell, setTheme, showLoadError, wireCreditsBlock } from "./shell.js";
import { langStore, tripStore } from "./store.js";
import { addBaseMap, fitPins } from "./basemap.js";
import {
  BASE, CARS, CHECKED, CHILD_AGES, CHILD_HEIGHTS, DALAT_CONFIG, EXTRAS, ORIGINS,
  PACES, PLACES, PRESETS, RIDES, SRC, STAY_AREAS, STAY_TYPES, STAYS, WHEN,
} from "./gia-da-lat.js";
import {
  ARRIVE, CHECKIN_HOURS, CHECKOUT_HOURS, LEAVE, MAX_ADULTS, MAX_CHILDREN, MAX_DAYS, MAX_NIGHTS,
  MAX_ROOM_CAP, MAX_ROOMS, MODES, MONEY_MAX, about, at, bill, carsFor, childProfiles, clock,
  dateName, effectiveDayType, explain, freshState, fromQuery, hasChoices, hasOwn, hours,
  isValidIsoDate, kindOf, lasts, maxEndDate, moved, nameOf, oddMoney, originName, paired, people,
  priceOf, range, recommendedCar, rideDay, roomOf, schedule, short, stayBase, stayOf,
  suggestPlaces, syncKids, toQuery, tripDays, tripNights, tripSpanLabel, vnd,
} from "./tinh-chuyen.js";
import {
  buildBookingDossier, deleteDraft, dossierToText, loadDrafts, loadPrivateNote, saveDraft, savePrivateNote,
} from "./ho-so-booking.js";

const DAY_COLORS = ["#b3261e", "#0f766e", "#9a5b13", "#3b5998", "#6d3b7d"];
const FIRST_SHOWN = 12;

const PIC = {
  bus: '<path d="M6.4 4h11.2c.8 0 1.4.6 1.4 1.4V17H5V5.4C5 4.6 5.6 4 6.4 4ZM5 11h14M7.6 17v2.6M16.4 17v2.6M8.4 14h.01M15.6 14h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  moon: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2Z"/>',
  car: '<path d="M3 16v-3.6l2.2-1L7.4 7h8l3 4.2 2.6 1V16h-2M8.6 16h6.2M3 16h1.4M7.1 11.2h10.6"/><circle cx="6.5" cy="16.4" r="2"/><circle cx="17" cy="16.4" r="2"/>',
  bike: '<circle cx="5.6" cy="17" r="3"/><circle cx="18.4" cy="17" r="3"/><path d="M8.6 17h5.2l2.6-6.4-1.6-3.8h2.6M2.8 11.6h6.4l1.4 2.4h3.6M16.4 10.6l2 3.4"/>',
  bed: '<path d="M4 18v-7.4M4 15h16v3M20 15v-1.6c0-1.6-1-2.8-2.6-2.8H9.4V15M4 11.6h5.4"/>',
  bag: '<path d="M6 8h12l1 12H5L6 8ZM9 8V6a3 3 0 0 1 6 0v2"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 8-8M16 6l2.4 2.4M14 8l1.6 1.6"/>',
  eat: '<path d="M3 11.4h18c0 4.4-3 8-6.6 8.6H9.6C6 19.4 3 15.8 3 11.4ZM8 8.4c-1-1.2 1-2.2 0-3.6M12 8.4c-1-1.2 1-2.2 0-3.6M16 8.4c-1-1.2 1-2.2 0-3.6"/>',
  plane: '<path d="M21 3 10.6 13.4M21 3l-6.4 18-4-7.6L3 9.4 21 3Z"/>',
  pin: '<path d="M12 21s7-6.2 7-11.4A7 7 0 0 0 5 9.6C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.6" r="2.4"/>',
  star: '<path d="m12 3.6 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.6Z"/>',
  ticket: '<path d="M4 7h16v3.4a1.8 1.8 0 0 0 0 3.4V17H4v-3.2a1.8 1.8 0 0 0 0-3.4ZM14 7v10"/>',
  cup: '<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM16 10.4h1.6a2 2 0 0 1 0 4.4H16M8 6V4.6M12 6V4.6"/>',
};
const pic = (k, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[k]}</svg>`;

const brief = ([lo, hi]) => (lo !== hi && hi >= 1e6 ? `${short([lo, hi])} triệu` : range([lo, hi]));
const srcHtml = (key, name) => (hasOwn(SRC, key) ? `<a href="${esc(SRC[key][1])}" target="_blank" rel="noreferrer">${esc(name || SRC[key][0])}</a>` : "");

/* ---------- Trạng thái trang ---------- */
let state = freshState();
let resumed = false;
let editing = false;
let expandedPlaces = false;
let stayFilter = "all";
let placeFilterGroup = "all";
let placeFilterPrice = "all";
let placeSearch = "";
let plan = null;
let lastBill = null;
let lastDossier = null;
let gpRoomReview = "";
const tripFixes = new Map();

function readChoices() {
  const q = new URLSearchParams(location.search);
  const hadUrlChoices = hasChoices(q);
  resumed = !hadUrlChoices && !!tripStore.get();
  state = fromQuery(resumed ? new URLSearchParams(tripStore.get()) : q);
  // Chỉ nạp ghi chú riêng tư từ localStorage khi đang quay lại phiên của chính người dùng (không nạp khi mở link chia sẻ mới)
  if (!hadUrlChoices) state.yc = loadPrivateNote();
}
function keepChoices() {
  const q = toQuery(state, new URLSearchParams(location.search));
  q.delete("yc");
  history.replaceState(null, "", `?${q}`);
  tripStore.set(String(toQuery(state)));
}

/* ---------- Helper render ---------- */
const priceMeta = (id) => {
  const x = priceOf(state, id);
  if (x.free) return { text: id === "ca-phe-tung" ? "Trả tiền nước" : "Miễn phí", kind: "free" };
  if (x.adult) return { text: `${vnd(x.adult)}đ`, kind: "paid" };
  return { text: "Chưa rõ giá", kind: "unverified" };
};
const option = (name, value, body, cls = "", attrs = "") => `<label class="tc-opt ${cls}"${attrs ? ` ${attrs}` : ""}><input type="radio" name="${name}" value="${value}"${String(state[name]) === String(value) ? " checked" : ""}><span class="tc-opt__box">${body}</span></label>`;
const moneyBox = (key, id, label = "", ph = "chưa có") => `<span class="tc-money"><input id="${id}" data-money="${key}" inputmode="numeric" placeholder="${esc(ph)}"${label ? ` aria-label="${esc(label)}"` : ""}> đ</span>`;
const stepper = (key, name, sub) => `
  <div class="tc-step" role="group" aria-label="${name}">
    <span><strong>${name}</strong><small>${sub}</small></span>
    <button type="button" data-step="${key}" data-by="-1" aria-label="Bớt một ${name.toLowerCase()}">−</button>
    <output id="tc-${key}">${state[key]}</output>
    <button type="button" data-step="${key}" data-by="1" aria-label="Thêm một ${name.toLowerCase()}">+</button>
  </div>`;

const ONLY_VI = {
  en: "This trip planner is currently available in Vietnamese only.",
  zh: "本行程与预算页面目前仅提供越南语版本。",
  ko: "이 일정·예산 페이지는 현재 베트남어만 지원합니다.",
  ja: "この旅程・予算ページは現在ベトナム語のみ対応しています。",
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

function pageHtml(lang) {
  const rule = (s) => [`Nhận ${clock(s.inAt)}`, `Trả ${clock(s.outAt)}`];
  const regGroups = regionById("da-lat")?.groups || [];
  return `
  <article lang="vi">
    <section class="page-head tc-head on-dark">
      ${imgHtml(hero("tuyenlam"), "", { cls: "tc-head__pic", eager: true })}
      <div class="wrap">
        <p class="tc-head__eyebrow">Lập lịch trình &amp; dự toán Đà Lạt</p>
        <h1 class="page-title">Đà Lạt <span id="tc-title-span">${esc(tripSpanLabel(state))}</span> <span>hết bao nhiêu</span></h1>
        <p class="tc-head__sub">Chọn ngày, số khách, chỗ nghỉ và điểm ghé — lịch và chi phí tự cập nhật.</p>
        ${ONLY_VI[lang] ? `<p class="tc-head__sub" lang="${lang}">${esc(ONLY_VI[lang])}</p>` : ""}
        <nav class="tc-jump no-print" aria-label="Đi nhanh tới từng bước">
          <a href="#muc-thoi-gian">1. Ngày &amp; khách</a>
          <a href="#muc-di-chuyen">2. Di chuyển</a>
          <a href="#muc-luu-tru">3. Lưu trú</a>
          <a href="#muc-dia-danh">4. Địa danh</a>
          <a href="#lich-trinh">Lịch trình</a>
          <a href="#ho-so-booking">Hồ sơ</a>
        </nav>
      </div>
    </section>
    <div class="wrap tc">
      <form class="tc-main no-print" id="tc-form" autocomplete="off">
        ${resumed ? '<p class="tc-again" id="tc-again">Đang giữ lựa chọn lần trước. <button type="button" class="link-btn" data-reset>Làm lại từ đầu</button></p>' : ""}
        <div class="tc-mob-bar">
          <button type="button" class="chip" id="tc-toggle-steps">Thu gọn 4 bước</button>
          <a class="chip is-accent" href="#lich-trinh">Tới lịch trình ↓</a>
        </div>

        <details class="tc-fold" id="muc-thoi-gian" open>
          <summary class="tc-fold__head"><h2 class="font-display">1. Đi ngày nào, mấy người</h2><span class="tc-fold__val" id="tc-fold-1"></span></summary>
          <div class="tc-fold__body">
            <div class="tc-dates">
              <div class="tc-date"><label for="tc-ngay"><strong>Ngày đi</strong><small id="tc-ngay-note"></small></label><input type="date" id="tc-ngay" name="ngay" min="${today()}" value="${state.ngay}"></div>
              <div class="tc-date"><label for="tc-ngay-ve"><strong>Ngày về</strong><small id="tc-ngayve-note">Tối đa ${MAX_DAYS}N${MAX_NIGHTS}Đ</small></label><input type="date" id="tc-ngay-ve" name="ngayve" min="${state.ngay || today()}"${state.ngay ? ` max="${maxEndDate(state.ngay)}"` : ""} value="${state.ngayve}"></div>
            </div>
            <div class="tc-alert tc-alert--err tc-hide" id="tc-trip-err" role="alert"></div>
            <fieldset><legend class="sr-only">Ngày thường, cuối tuần hay lễ Tết</legend>
              <div class="tc-row tc-row--3 tc-row--when">${Object.entries(WHEN).map(([k, w]) => option("g", k, `<strong>${w.name}</strong><small>${w.line}</small>`)).join("")}</div>
            </fieldset>
            <p class="tc-tip tc-hide" id="tc-daytype-note" role="status"></p>
            <div class="tc-steps">${stepper("n", "Người lớn", "từ 12 tuổi")}${stepper("k", "Trẻ em", "dưới 12 tuổi")}</div>
            <div class="tc-kids tc-hide" data-when="be">
              <div class="tc-kids__head">
                <strong>Chiều cao &amp; tuổi trẻ em</strong>
                <small>Dưới 1m4: cáp treo, Datanla, Langbiang, Thung lũng Tình Yêu; dưới 1m2: vườn hoa, Dinh III; Ga Đà Lạt miễn dưới 6 tuổi hoặc 1m32 (${srcHtml("ve", "Dalattourist")}, ${srcHtml("tre", "tham khảo")}).</small>
              </div>
              <div class="tc-kids__list" id="tc-kids-list"></div>
            </div>
          </div>
        </details>

        <details class="tc-fold" id="muc-di-chuyen" open>
          <summary class="tc-fold__head"><h2 class="font-display">2. Di chuyển</h2><span class="tc-fold__val" id="tc-fold-2"></span></summary>
          <div class="tc-fold__body">
            <fieldset><legend class="sr-only">Cách tới Đà Lạt</legend>
              <div class="tc-row tc-row--5">${Object.entries(MODES).map(([k, a]) => option("x", k, `${pic({ dem: "moon", sang: "sun", rieng: "car", bay: "plane", san: "pin" }[k], 26)}<strong>${a.name}</strong><small>${a.line}</small>`)).join("")}</div>
            </fieldset>
            <div class="tc-times">
              <label class="tc-hide" data-when="xa"><span>Xuất phát</span>
                <select name="tu">${Object.entries(ORIGINS).map(([k, o]) => `<option value="${k}">${esc(o.name)}</option>`).join("")}</select>
              </label>
              <label class="tc-hide" data-when="tuten"><span>Tỉnh, thành</span><input type="text" id="tc-tuten" name="tuten" maxlength="60" placeholder="Biên Hòa, Quy Nhơn..." value="${esc(state.tuten)}"></label>
              <label><span id="tc-den-name"></span><select name="den"></select></label>
              <label><span id="tc-di-name"></span><select name="di"></select></label>
            </div>
            <p class="tc-tip tc-hide" id="tc-fly-note"></p>
            <div class="tc-hide" data-when="ve"><div class="tc-fill">
              <p><strong>Giá vé 1 người</strong><small id="tc-fare"></small></p>
              <label class="tc-fare">Đi ${moneyBox("vd", "tc-vd")}</label>
              <label class="tc-fare">Về ${moneyBox("ve", "tc-ve")}</label>
              <p class="tc-odd" id="tc-odd-ve" role="status"></p>
            </div></div>
            <fieldset class="tc-hide" data-when="pho"><legend>Đi lại trong phố</legend>
              <div class="tc-row tc-row--3 tc-row--slim">${Object.entries(RIDES).map(([k, r]) => option("d", k, `${pic({ may: "bike", oto: "car", khong: "key" }[k], 22)}<strong>${r.name}</strong><small data-ride="${k}"></small>`)).join("")}</div>
              <div class="tc-row tc-row--3 tc-row--slim tc-hide" data-when="oto">${Object.entries(CARS).map(([k, c]) => option("c", k, `<strong>Xe ${k} chỗ (${c.passengers} khách)</strong><small data-car="${k}"></small>`, "tc-opt--plain")).join("")}</div>
              <div class="tc-alert tc-hide" id="tc-car-warn" role="status"></div>
            </fieldset>
          </div>
        </details>

        <details class="tc-fold" id="muc-luu-tru" open>
          <summary class="tc-fold__head"><h2 class="font-display">3. Lưu trú</h2><span class="tc-fold__val" id="tc-fold-3"></span></summary>
          <div class="tc-fold__body">
            <p class="tc-tip tc-hide" data-when="daytrip">Đi về trong ngày (0 đêm).</p>
            <div class="tc-hide" data-when="overnight">
              <div class="tc-chips" role="group" aria-label="Lọc theo loại hình lưu trú" id="tc-stay-filter">
                ${Object.entries(STAY_TYPES).map(([k, label]) => `<button type="button" class="chip${stayFilter === k ? " is-on" : ""}" data-stay-type="${k}">${esc(label)}</button>`).join("")}
              </div>
              <fieldset><legend class="sr-only">Chỗ ngủ</legend>
                <div class="tc-row tc-row--2" id="tc-stay-grid">
                  ${Object.entries(STAYS).map(([k, s]) => option("o", k, `
                    <span class="tc-stay"><strong>${esc(s.name)}</strong><b data-room="${k}"></b></span>
                    ${s.where ? `<small>${esc(s.where)}</small>` : ""}<small data-rooms="${k}"></small>
                    <span class="tc-tags">
                      <i class="tc-tag--type">${esc(STAY_TYPES[s.type] || "")}</i>
                      ${s.sourceType === "recommended" ? (s.early === null && s.ask ? `<i>Gọi ${esc(s.ask)}</i>` : [...rule(s), s.bag].filter(Boolean).map((x) => `<i>${esc(x)}</i>`).join("")) : "<i>Tự nhập giá</i>"}
                    </span>`, "tc-opt--stay", `data-stay-kind="${s.type}"`)).join("")}
                  ${option("o", "khac", `<span class="tc-stay"><strong>Chỗ nghỉ khác</strong><b data-room="khac"></b></span><small>Tự nhập tên, khu vực, số phòng &amp; giá</small>`, "tc-opt--stay", `data-stay-kind="custom"`)}
                </div>
              </fieldset>
              <div class="tc-alert tc-hide" id="tc-stay-warn" role="status"></div>
              <div class="tc-hide" data-when="khac"><div class="tc-fill tc-fill--col">
                <div class="tc-fill__row">
                  <p><label for="tc-gp"><strong id="tc-gp-label">Tiền phòng 1 đêm cả nhóm</strong></label><small id="tc-gp-note">Tự nhân theo số đêm.</small></p>
                  ${moneyBox("gp", "tc-gp")}
                </div>
                <p class="tc-odd" id="tc-odd-gp" role="status"></p>
                <p class="tc-odd" id="tc-gp-review" role="status"></p>
                <div class="tc-stay-custom">
                  <label><span>Tên chỗ nghỉ</span><input type="text" id="tc-oten" name="oten" maxlength="80" placeholder="Tùy chọn" value="${esc(state.oten)}"></label>
                  <label><span>Khu vực</span>
                    <select name="okhu">${Object.entries(STAY_AREAS).map(([k, a]) => `<option value="${k}">${esc(a.name)}</option>`).join("")}</select>
                  </label>
                  <label><span>Số phòng (tối đa ${MAX_ROOMS})</span><input type="number" id="tc-oph" name="oph" min="0" max="${MAX_ROOMS}" placeholder="Tự tính" value="${state.oph || ""}"></label>
                  <label><span>Sức chứa / phòng</span><input type="number" id="tc-osuc" name="osuc" min="0" max="${MAX_ROOM_CAP}" placeholder="Mặc định" value="${state.osuc || ""}"></label>
                  <label><span>Nhận phòng</span><select name="ci"><option value="0">14:00</option>${CHECKIN_HOURS.map((m) => `<option value="${m}">${clock(m)}</option>`).join("")}</select></label>
                  <label><span>Trả phòng</span><select name="co"><option value="0">12:00</option>${CHECKOUT_HOURS.map((m) => `<option value="${m}">${clock(m)}</option>`).join("")}</select></label>
                </div>
              </div></div>
              <fieldset class="tc-hide" data-when="som"><legend>Tới sớm, phòng chưa mở</legend>
                <div class="tc-row tc-row--2 tc-row--slim">
                  ${option("s", "gui", `${pic("bag", 22)}<strong>Gửi đồ, đi chơi luôn</strong><small>Miễn phí</small>`)}
                  ${option("s", "som", `${pic("bed", 22)}<strong>Vào phòng sớm</strong><small id="tc-early"></small>`)}
                </div>
                <p class="tc-tip">Quy định nhận sớm: ${srcHtml("laritaRule", "LaRita")}, ${srcHtml("minhchien", "Minh Chiến")}.</p>
              </fieldset>
            </div>
          </div>
        </details>

        <details class="tc-fold" id="muc-dia-danh" open>
          <summary class="tc-fold__head"><h2 class="font-display">4. Địa danh <span class="tc-count" id="tc-count"></span></h2><span class="tc-fold__val" id="tc-fold-4"></span></summary>
          <div class="tc-fold__body">
            <fieldset><legend class="sr-only">Nhịp độ trải nghiệm</legend>
              <div class="tc-row tc-row--3 tc-row--when">${Object.entries(PACES).map(([k, x]) => option("nd", k, `<strong>${x.name}</strong><small>${x.line}</small>`)).join("")}</div>
            </fieldset>

            <div class="tc-presets">
              <span class="tc-presets__label">Gợi ý:</span>
              <button type="button" class="chip" data-preset="auto">Theo đoàn &amp; ngân sách</button>
              ${Object.entries(PRESETS).map(([k, pr]) => `<button type="button" class="chip" data-preset="${k}" title="${esc(pr.desc)}">${esc(pr.name)}</button>`).join("")}
            </div>

            <div class="tc-filterbar">
              <input type="search" id="tc-psearch" class="tc-search" placeholder="Tìm địa danh..." aria-label="Tìm địa danh Đà Lạt" value="${esc(placeSearch)}">
              <select id="tc-pgroup" aria-label="Lọc theo nhóm trải nghiệm">
                <option value="all">Mọi nhóm</option>
                ${regGroups.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join("")}
              </select>
              <select id="tc-pprice" aria-label="Lọc theo giá vé">
                <option value="all">Mọi mức vé</option>
                <option value="free">Miễn phí</option>
                <option value="paid">Có giá</option>
                <option value="unverified">Chưa rõ giá</option>
              </select>
            </div>

            <p class="tc-tip">Bấm ${pic("star", 14)} để ưu tiên giữ điểm bắt buộc.</p>
            <div class="tc-places" id="tc-places">
              ${Object.keys(PLACES).map((id, i) => {
                const pObj = placeById(id) || {};
                const pm = priceMeta(id);
                return `
                <div class="tc-cell" data-pid="${id}" data-group="${esc(pObj.g || "")}" data-pkind="${pm.kind}"${i >= FIRST_SHOWN && !state.p.includes(id) ? " data-more" : ""}>
                  <label class="tc-place"><input type="checkbox" name="p" value="${id}"${state.p.includes(id) ? " checked" : ""}>
                    <span class="tc-place__box">${imgHtml(thumb(id), "", { style: "width:100%;height:100%;" })}<span class="tc-place__tick" aria-hidden="true">✓</span>
                    <span class="tc-place__text"><strong>${esc(nameOf(id))}</strong><small class="tc-pbadge is-${pm.kind}" data-price="${id}">${esc(pm.text)}</small></span></span></label>
                  ${PLACES[id].night ? "" : `<button type="button" class="tc-star" data-star="${id}" aria-label="Nhất định ghé ${esc(nameOf(id))}" title="Bắt buộc phải ghé">${pic("star", 19)}</button>`}
                </div>`;
              }).join("")}
            </div>
            <p class="tc-empty tc-hide" id="tc-pempty">Không khớp bộ lọc.</p>
            <button type="button" class="btn btn-sm tc-more" id="tc-more">Xem thêm (${Object.keys(PLACES).length - FIRST_SHOWN})</button>
            <div class="tc-extras">${Object.entries(EXTRAS).map(([k, x]) => `<label class="tc-hide tc-extra" data-when="${k}"><input type="checkbox" name="t" value="${k}"${state.t.includes(k) ? " checked" : ""}> <span><strong>${x.name}</strong> ${vnd(x.adult)}đ/người, ${x.note}</span></label>`).join("")}</div>
          </div>
        </details>
      </form>

      <aside class="tc-bill" id="tong-tien">
        <div class="tc-bill__top on-dark">
          <p id="tc-who"></p>
          <p class="tc-bill__sum font-display"><span class="tc-min" id="tc-min"></span><b id="tc-sum"></b> triệu</p>
          <p id="tc-each"></p>
          <p id="tc-state"></p>
        </div>
        <div id="tc-warnings" class="tc-warnings" role="status"></div>
        <div id="tc-lines"></div>
        <div class="tc-blank">
          <div class="tc-blank__head">
            <strong>Chưa cộng / Nhập thêm</strong>
            <button type="button" class="link-btn no-print" id="tc-add-buffer" title="Điền nhanh 10% dự phòng">+10% dự phòng</button>
          </div>
          <ul id="tc-blank"></ul>
        </div>
        <div class="tc-budget"><label for="tc-ns"><strong>Ngân sách dự kiến</strong></label>${moneyBox("ns", "tc-ns")}<p id="tc-ns-say" role="status"></p></div>
        <p class="tc-bill__note">Giá xem ngày ${CHECKED} (có link nguồn từng dòng). Chưa kiểm tra phòng trống hay đặt dịch vụ. <span id="tc-note"></span></p>
      </aside>

      <section class="tc-plan" id="lich-trinh">
        <h2 class="font-display" id="tc-plan-title">Hai ngày của bạn</h2>
        <p class="tc-tip" id="tc-loose"></p>
        <p class="tc-tip tc-pace-note" id="tc-pace-note"></p>
        <div class="tc-tools no-print">
          <button type="button" class="btn btn-sm" id="tc-edit" aria-pressed="false">Đổi thứ tự</button>
          <button type="button" class="btn btn-sm" id="tc-share">Chia sẻ link</button>
          <button type="button" class="btn btn-sm" id="tc-print">${icon("print", 15)} In / PDF</button>
          <button type="button" class="btn btn-sm" data-reset>Làm lại</button>
          <span id="tc-said" role="status"></span>
        </div>
        <div id="tc-mine"></div>
        <div id="tc-left"></div>
        <div class="tc-days" id="tc-days"></div>
        <div class="mini-map tc-map no-print" id="tc-map" role="region" aria-label="Bản đồ các nơi đã chọn"></div>

        <details class="tc-dossier" id="ho-so-booking">
          <summary class="tc-dossier__summary">
            <div>
              <h2 class="font-display" id="tc-dossier-title">Hồ sơ chuyến đi</h2>
              <small id="tc-dossier-brief">Lưu trú · Xe · Vé tham quan — Dự kiến (bấm để mở)</small>
            </div>
            <span class="tc-dossier__status">Dự kiến</span>
          </summary>
          <div class="tc-dossier__body">
            <div class="tc-dossier__notes no-print">
              <label for="tc-yc"><strong>Ghi chú riêng tư</strong><small>Chỉ lưu trên máy bạn, không gắn vào link chia sẻ.</small></label>
              <textarea id="tc-yc" name="yc" rows="2" maxlength="400" placeholder="Phòng tầng trệt, ăn chay, ghế trẻ em...">${esc(state.yc)}</textarea>
            </div>

            <div class="tc-dossier__grid" id="tc-dossier-grid"></div>

            <div class="tc-dossier__actions no-print">
              <button type="button" class="btn btn-sm is-primary" id="tc-save-draft">Lưu bản nháp</button>
              <button type="button" class="btn btn-sm" id="tc-copy-summary">Chép tóm tắt</button>
              <button type="button" class="btn btn-sm" id="tc-export-json">Tải JSON</button>
              <button type="button" class="btn btn-sm" id="tc-dossier-share">Chép link</button>
              <button type="button" class="btn btn-sm" id="tc-dossier-print">${icon("print", 15)} In / PDF</button>
              <span id="tc-dossier-said" role="status"></span>
            </div>

            <div class="tc-drafts no-print" id="tc-drafts"></div>
          </div>
        </details>

        <p class="tc-links no-print"><a class="btn" href="./chuyen-di.html?r=da-lat">Lịch trình Đà Lạt khác</a> <a class="btn" href="./vung-dat.html?r=da-lat">Trang Đà Lạt</a></p>
      </section>
    </div>
    ${creditsBlockHtml()}
  </article>`;
}

const openLines = new Set();
const $ = (id) => document.getElementById(id);
const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };

/* ---------- Bảng chi tiết trẻ em ---------- */
function drawKids() {
  const box = $("tc-kids-list");
  if (!box) return;
  const kids = childProfiles(state);
  if (!kids.length) { box.innerHTML = ""; return; }
  box.innerHTML = kids.map((c, idx) => `
    <div class="tc-kid-row" data-kid-idx="${idx}">
      <strong>Bé ${idx + 1}</strong>
      <label><span>Chiều cao</span>
        <select data-kid-field="h" data-kid-i="${idx}">
          ${Object.entries(CHILD_HEIGHTS).map(([k, v]) => `<option value="${k}"${c.h === k ? " selected" : ""}>${esc(v.name)}</option>`).join("")}
        </select>
      </label>
      <label><span>Độ tuổi</span>
        <select data-kid-field="a" data-kid-i="${idx}">
          ${Object.entries(CHILD_AGES).map(([k, v]) => `<option value="${k}"${c.a === k ? " selected" : ""}>${esc(v.name)}</option>`).join("")}
        </select>
      </label>
    </div>`).join("");
}

/* ---------- Lọc danh sách lưu trú & địa danh ---------- */
function applyStayFilter() {
  document.querySelectorAll("#tc-stay-filter [data-stay-type]").forEach((btn) => {
    btn.classList.toggle("is-on", btn.dataset.stayType === stayFilter);
  });
  document.querySelectorAll("#tc-stay-grid [data-stay-kind]").forEach((card) => {
    const kind = card.dataset.stayKind;
    const isChecked = card.querySelector("input")?.checked;
    const show = stayFilter === "all" || kind === stayFilter || kind === "custom" || isChecked;
    card.hidden = !show;
  });
}

function applyPlaceFilters() {
  const nq = norm(placeSearch);
  const filtering = Boolean(nq || placeFilterGroup !== "all" || placeFilterPrice !== "all");
  let visible = 0;
  document.querySelectorAll("#tc-places .tc-cell").forEach((cell) => {
    const id = cell.dataset.pid;
    const pm = priceMeta(id);
    cell.dataset.pkind = pm.kind;
    const matchText = !nq || norm(nameOf(id)).includes(nq);
    const matchGroup = placeFilterGroup === "all" || cell.dataset.group === placeFilterGroup;
    const matchPrice = placeFilterPrice === "all" || pm.kind === placeFilterPrice;
    const hideByMore = !filtering && !expandedPlaces && cell.hasAttribute("data-more") && !state.p.includes(id);
    const show = matchText && matchGroup && matchPrice && !hideByMore;
    cell.hidden = !show;
    if (show) visible++;
  });
  const emptyEl = $("tc-pempty");
  if (emptyEl) emptyEl.hidden = visible > 0;
  const moreBtn = $("tc-more");
  if (moreBtn) moreBtn.hidden = filtering || expandedPlaces || !document.querySelector("#tc-places .tc-cell[data-more]");
}

/* ---------- Bảng tiền ---------- */
const LINE_ICON = { way: () => (state.x === "bay" ? "plane" : "bus"), bed: () => "bed", ride: () => (state.d === "may" ? "bike" : "car"), ticket: () => "ticket", eat: () => "eat" };
const lineSum = (g) => (g.own ? `${range(g.sum)}<small>bạn nhập</small>` : brief(g.sum));
const rowMetaHtml = (r) => `${esc(r.how)}${r.src ? `<br>${srcHtml(r.src)}${SRC[r.src]?.[2] === "secondary" ? " (tham khảo)" : ""}, ${CHECKED}` : ""}`;
const lineHtml = (g) => `
  <details class="tc-line${g.own ? " is-own" : ""}" data-line="${g.key}"${openLines.has(g.key) ? " open" : ""}>
    <summary>${pic(LINE_ICON[g.key]())}<span>${g.name}</span><b>${lineSum(g)}</b></summary>
    <div class="tc-line__body">
      <div class="tc-own no-print"><label for="tc-own-${g.key}">Sửa cả mục</label>${moneyBox(`sua.${g.key}`, `tc-own-${g.key}`)}<p class="tc-odd" role="status">${esc(oddMoney(state, g.was, g.own))}</p></div>
      <ul>${g.rows.map((r) => `<li data-row="${esc(r.id || "")}"${r.own ? ' class="is-row-own"' : ""}><span>${esc(r.name)}<small>${rowMetaHtml(r)}</small></span><b>${range(r.sum)}</b>${r.id ? `<span class="tc-row-edit no-print">${moneyBox(`dong.${r.id}`, `tc-dong-${r.id}`, `Sửa ${r.name}`, "sửa dòng")}</span>` : ""}</li>`).join("")}</ul>
    </div>
  </details>`;

function drawBill(b) {
  const box = $("tc-lines"), busy = document.activeElement;
  if (b.invalid) {
    box.innerHTML = "";
    const warnBox = $("tc-warnings");
    if (warnBox) {
      warnBox.innerHTML = b.errors.map((err) => `<p>${esc(err.text)}</p>`).join("");
      warnBox.hidden = !b.errors.length;
    }
    const list = $("tc-blank");
    if (list) { list.dataset.sig = ""; list.innerHTML = ""; }
    set("tc-ns-say", "");
    return;
  }

  const keys = b.groups.map((g) => g.key);
  [...box.children].forEach((el) => { if (!keys.includes(el.dataset.line)) el.remove(); });
  let next = box.firstElementChild;
  b.groups.forEach((g) => {
    let el = box.querySelector(`[data-line="${g.key}"]`);
    if (el && el.contains(busy) && busy.matches("input")) {
      el.classList.toggle("is-own", !!g.own);
      el.querySelector("summary b").innerHTML = lineSum(g);
      el.querySelector(".tc-odd").textContent = oddMoney(state, g.was, g.own);
      g.rows.forEach((r) => {
        if (!r.id) return;
        const li = el.querySelector(`li[data-row="${r.id}"]`);
        if (!li) return;
        li.classList.toggle("is-row-own", !!r.own);
        const bEl = li.querySelector(":scope > b");
        if (bEl) bEl.textContent = range(r.sum);
        const sm = li.querySelector("span > small");
        if (sm) sm.innerHTML = rowMetaHtml(r);
      });
    } else {
      const t = document.createElement("template");
      t.innerHTML = lineHtml(g).trim();
      const fresh = t.content.firstElementChild;
      fresh.addEventListener("toggle", () => openLines[fresh.open ? "add" : "delete"](g.key));
      if (el) el.replaceWith(fresh); else box.insertBefore(fresh, next);
      el = fresh;
    }
    next = el.nextElementSibling;
  });

  const warnBox = $("tc-warnings");
  if (warnBox) {
    const shown = b.warnings.filter((w) => w.kind === "car_size" || w.kind === "car_multi" || w.kind === "stay_capacity" || w.kind === "odd_price");
    const extraReview = gpRoomReview ? [`<p>${esc(gpRoomReview)} <a href="#tc-gp" data-jump="tc-gp">Kiểm tra giá</a></p>`] : [];
    warnBox.innerHTML = [
      ...shown.map((w) => {
        if (w.kind === "car_size") return `<p>${esc(w.text)} <button type="button" class="link-btn" data-fix-car="${w.fixCar}">Đổi sang ${w.fixCount || 1} xe ${w.fixCar} chỗ</button></p>`;
        if (w.kind === "stay_capacity") return `<p>${esc(w.text)} <button type="button" class="link-btn" data-fix-rooms="${w.fixRooms}">Tăng lên ${w.fixRooms} phòng</button></p>`;
        return `<p>${esc(w.text)}</p>`;
      }),
      ...extraReview,
    ].join("");
    warnBox.hidden = !shown.length && !extraReview.length;
  }

  const list = $("tc-blank"), sig = JSON.stringify(b.blanks.map((x) => [x.key, x.field, x.text]));
  if (list.dataset.sig !== sig) {
    list.dataset.sig = sig;
    list.innerHTML = b.blanks.map((x) => (x.field
      ? `<li><a href="#tc-${x.field}" data-jump="tc-${x.field}">${esc(x.text)}</a><span>nhập ở trên</span></li>`
      : `<li><label for="tc-them-${x.key}">${esc(x.text)}</label>${moneyBox(`them.${x.key}`, `tc-them-${x.key}`)}</li>`)).join("");
  }
  fillMoney();
  const [lo, hi] = b.sum, ns = state.ns, more = b.missing ? `, chưa kể ${b.missing} khoản chưa cộng` : "";
  set("tc-ns-say", !ns ? "" : ns >= hi ? `Còn dư ${short([ns - hi, ns - lo])} triệu${more}.` : ns < lo ? `Vượt ${short([lo - ns, hi - ns])} triệu${more}.` : `Vừa đủ mức thấp, mức cao vượt ${short([hi - ns, hi - ns])} triệu${more}.`);
}

const moneyAt = (key) => { const [a, b] = key.split("."); return b ? (hasOwn(state[a], b) ? state[a][b] : 0) : state[a]; };
function fillMoney() {
  document.querySelectorAll("[data-money]").forEach((el) => { if (el !== document.activeElement) el.value = moneyAt(el.dataset.money) ? vnd(moneyAt(el.dataset.money)) : ""; });
}

/* ---------- Lịch trình các ngày ---------- */
function rowHtml(e, n, last) {
  if (!e.id) return `<li class="tc-do">${pic(e.k, 20)}<p><strong>${esc(e.text)}</strong>${e.note ? `<small>${esc(e.note)}</small>` : ""}</p></li>`;
  const arrow = (by, say, off) => `<button type="button" data-move="${e.id}" data-by="${by}" aria-label="Dời ${esc(nameOf(e.id))} ${say}"${off ? " disabled" : ""}>${by < 0 ? "↑" : "↓"}</button>`;
  return `<li class="tc-go"><a href="./dia-danh.html?id=${e.id}">${imgHtml(thumb(e.id), "", { style: "width:100%;height:100%;" })}<b>${n}</b></a>
    <p><strong><a href="./dia-danh.html?id=${e.id}">${esc(nameOf(e.id))}</a>${e.must ? ` <span class="tc-must" title="Bắt buộc phải ghé">${pic("star", 14)}</span>` : ""}</strong><small>${esc(e.note)}</small></p>
    ${editing && e.move ? `<span class="tc-move">${arrow(-1, "lên trước", e.id === last[0])}${arrow(1, "ra sau", e.id === last[1])}</span>` : ""}</li>`;
}

const LOAD = { play: "chơi", go: "đi lại", wait: "xếp hàng", meal: "ăn trưa", free: "dư" };
function loadHtml(load, over) {
  const parts = Object.keys(LOAD).filter((k) => load[k] >= (k === "free" ? 15 : 10));
  return `<div class="tc-load"><div aria-hidden="true">${parts.map((k) => `<i class="is-${k}" style="flex-grow:${load[k]}"></i>`).join("")}</div>
    <p>${parts.map((k) => `<span class="is-${k}" data-min="${load[k]}">${LOAD[k]} ${lasts(load[k])}</span>`).join(" ")}${over || load.free >= 15 ? "" : "<span>khá sít giờ</span>"}</p>
    ${over ? `<p class="tc-over">Quá giờ chừng ${lasts(over)}, dời hoặc bỏ bớt một nơi.</p>` : ""}</div>`;
}
const LOOSE = {
  thuong: "Thời gian đi ước tính theo đường chim bay ×1,35; bấm Google Maps để xem đường thực tế.",
  cuoi: "Ước tính đường chim bay ×1,35 cộng kẹt xe cuối tuần; xem lộ trình thật trên Google Maps.",
  le: "Ngày lễ đường hay kẹt, ước tính đường chim bay ×1,35 đã nới thêm nhưng thực tế vẫn có thể trễ.",
};
const NOTE = {
  thuong: "", cuoi: "Cuối tuần phòng có thể cao hơn.",
  le: "Ngày lễ mới có giá riêng cho xe máy, Thác Prenn, Thung lũng Tình Yêu.",
};

function renderTripErrors(errors) {
  tripFixes.clear();
  return errors.map((err, idx) => {
    const key = `tf-${idx}`;
    if (err.fix) tripFixes.set(key, err.fix.change);
    return `<div class="tc-err-item"><p>${esc(err.text)}</p>${err.fix ? `<button type="button" class="chip" data-fix-trip="${key}">${esc(err.fix.text)}</button>` : ""}</div>`;
  }).join("");
}

function drawPlan() {
  const errBanner = $("tc-trip-err");
  if (plan.invalid) {
    const html = renderTripErrors(plan.errors);
    if (errBanner) { errBanner.innerHTML = html; errBanner.hidden = false; }
    set("tc-plan-title", "Chưa tạo được lịch trình");
    const paceEl = $("tc-pace-note");
    if (paceEl) { paceEl.textContent = ""; paceEl.hidden = true; }
    set("tc-mine", "");
    set("tc-left", "");
    set("tc-days", `<div class="tc-invalid-box"><strong>Cần chỉnh thời gian trước khi lập lịch:</strong>${html}</div>`);
    $("tc-edit").hidden = true;
    return;
  }
  if (errBanner) { errBanner.innerHTML = ""; errBanner.hidden = true; }

  const { days, left, mine, lists, paceNote } = plan;
  const order = lists.flat();
  const ends = [order[0], order.at(-1)];
  const dayCount = days.length;
  set("tc-plan-title", dayCount === 2 ? "Hai ngày của bạn" : dayCount === 1 ? "Một ngày của bạn" : `Lịch trình ${tripSpanLabel(state)}`);
  const paceEl = $("tc-pace-note");
  if (paceEl) { paceEl.textContent = paceNote || ""; paceEl.hidden = !paceNote; }

  set("tc-days", days.map((d, di) => {
    let i = 0;
    const color = DAY_COLORS[di % DAY_COLORS.length];
    const ids = d.flatMap((part) => part.rows).filter((e) => e.id && !(e.id === "truclam" && paired(state.p))).map((e) => e.id);
    return `<section class="tc-day" style="--day:${color};"><h3 class="font-display">Ngày ${di + 1}${state.ngay ? ` <small>${dateName(state, di)}</small>` : ""}</h3>
      ${ids.length ? `<a class="tc-gmap no-print" href="${esc(googleMapsDirUrl(ids.map(placeById)))}" target="_blank" rel="noreferrer">${pic("pin", 15)} Chỉ đường Google Maps</a>` : ""}
      ${d.map((part) => `<div class="tc-part"><h4>${part.name}${part.when ? ` <small>${part.when}</small>` : ""}</h4>${part.load ? loadHtml(part.load, part.over) : ""}<ol>${part.rows.map((e) => rowHtml(e, e.id ? ++i : 0, ends)).join("")}</ol>${part.suggestions?.length ? `<div class="tc-slot-suggest no-print"><span>Thêm nhanh:</span>${part.suggestions.map((sg) => `<button type="button" class="chip" data-add-place="${sg.id}">+ ${esc(sg.name)}</button>`).join("")}</div>` : ""}</div>`).join("")}</section>`;
  }).join(""));
  hydrateImages($("tc-days"));
  $("tc-edit").setAttribute("aria-pressed", String(editing));
  $("tc-edit").textContent = editing ? "Xong" : "Đổi thứ tự";
  $("tc-edit").hidden = order.length < 2 && !editing;
  set("tc-mine", mine ? '<p class="tc-mine">Đang theo thứ tự bạn xếp. <button type="button" class="link-btn" data-auto>Để trang xếp lại</button></p>' : editing ? '<p class="tc-mine">Bấm ↑ ↓ để dời địa danh.</p>' : "");
  drawLeft(left);
  drawMap(days);
}

let turn = 0;
const fixes = new Map();
function drawLeft(left) {
  const my = ++turn, ids = left.filter((id) => !(id === "truclam" && left.includes("cap-treo-da-lat")));
  fixes.clear();
  if (!ids.length) return set("tc-left", "");
  const days = tripDays(state);
  const item = (id) => `<li data-left="${id}"><p><strong>${esc(id === "cap-treo-da-lat" && left.includes("truclam") ? `${nameOf(id)}, ${nameOf("truclam")}` : nameOf(id))}</strong><small>${days === 2 ? "Hai" : days} ngày đã kín giờ.</small></p>
    <span><button type="button" class="chip" data-drop="${id}" aria-label="Bỏ ${esc(nameOf(id))}">Bỏ ${icon("close", 13)}</button></span></li>`;
  set("tc-left", `<div class="tc-left"><p><strong>${WHEN[state.g].name} không kịp ${ids.length} nơi, chưa tính vé (không tự xóa khỏi lựa chọn)</strong></p><ul>${ids.slice(0, 3).map(item).join("")}</ul>
    ${ids.length > 3 ? `<details${openLines.has("left") ? " open" : ""}><summary>Xem ${ids.length - 3} nơi còn lại</summary><ul>${ids.slice(3).map(item).join("")}</ul></details>` : ""}</div>`);
  $("tc-left").querySelector("details")?.addEventListener("toggle", (e) => openLines[e.target.open ? "add" : "delete"]("left"));
  const next = (i) => {
    const li = my === turn && ids[i] && document.querySelector(`[data-left="${ids[i]}"]`);
    if (!li) return;
    const { why, fix } = explain(state, plan, ids[i]);
    li.querySelector("small").textContent = why;
    if (fix) {
      fixes.set(ids[i], fix.change);
      li.querySelector("span").insertAdjacentHTML("afterbegin", `<button type="button" class="chip" data-fix="${ids[i]}">${esc(fix.text)}</button> `);
    }
    setTimeout(next, 0, i + 1);
  };
  setTimeout(next, 30, 0);
}

let map = null, layer = null, drawn = "";
function drawMap(days) {
  const L = window.L;
  if (!L) return;
  if (!map) {
    map = L.map("tc-map", { minZoom: 9, maxZoom: 16, scrollWheelZoom: true }).setView(BASE, 12);
    addBaseMap(map, "vi");
    layer = L.layerGroup().addTo(map);
  }
  const basePt = stayBase(state);
  const ids = days.map((d) => d.flatMap((part) => part.rows).filter((e) => e.id).map((e) => e.id));
  const sig = JSON.stringify({ ids, basePt });
  if (sig === drawn) return;
  drawn = sig;
  layer.clearLayers();

  L.circleMarker(basePt, { radius: 7, color: "#1c1a16", weight: 2, fillColor: "#ffc233", fillOpacity: 1 })
    .bindPopup(`<strong>Điểm xuất phát / Chỗ nghỉ</strong><br>${esc(stayOf(state).name)}`)
    .addTo(layer);

  ids.forEach((list, di) => {
    const color = DAY_COLORS[di % DAY_COLORS.length];
    if (list.length > 1) L.polyline(list.map(at), { color, weight: 3, opacity: 0.8, dashArray: "6 7" }).addTo(layer);
    list.forEach((id, i) => L.marker(at(id), {
      title: nameOf(id), alt: nameOf(id), riseOnHover: true,
      icon: L.divIcon({ className: "", html: `<div class="route-pin" style="background:${color};">${i + 1}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
    }).bindPopup(`<strong>Ngày ${di + 1}</strong><br><a href="./dia-danh.html?id=${id}">${esc(nameOf(id))}</a>`).addTo(layer));
  });
  const all = [basePt, ...ids.flat().map(at)];
  if (all.length > 1) fitPins(map, all, 14); else map.setView(all[0] || BASE, 13, { animate: false });
}

/* ---------- Hồ sơ yêu cầu booking tổng hợp ---------- */
function drawDossier(b) {
  lastDossier = buildBookingDossier(state, plan, b, DALAT_CONFIG);
  const d = lastDossier;
  const editLink = (href) => `<a class="tc-dossier__edit no-print" href="${href}">Sửa</a>`;
  const grid = $("tc-dossier-grid");
  if (!grid) return;

  const isInvalid = d.status === "invalid_trip_inputs";
  ["tc-save-draft", "tc-copy-summary", "tc-export-json"].forEach((id) => {
    const btn = $(id);
    if (btn) btn.disabled = isInvalid;
  });

  if (isInvalid) {
    grid.innerHTML = `<div class="tc-dcard tc-dcard--wide">
      <div class="tc-dcard__top"><h3>Chưa thể tạo hồ sơ chuyến đi</h3>${editLink("#muc-thoi-gian")}</div>
      ${d.validationErrors.map((e) => `<p class="tc-dcard__warn">${esc(e.text)}</p>`).join("")}
    </div>`;
    drawDrafts();
    return;
  }

  const kidsText = d.guests.childDetails.length
    ? `<ul class="tc-dossier__sub">${d.guests.childDetails.map((c) => `<li>Bé ${c.index}: ${esc(c.heightLabel)}, ${esc(c.ageLabel)}</li>`).join("")}</ul>`
    : "";

  const timeSummary = d.trip.flightBuffersMin
    ? `Đáp Liên Khương cỡ ${esc(d.trip.arriveWindow)} (tới phố cỡ ${esc(d.trip.cityArriveWindow)}) · Rời phố cỡ ${esc(d.trip.cityLeaveWindow)} (bay về cỡ ${esc(d.trip.leaveWindow)})`
    : `Tới cỡ ${esc(d.trip.arriveWindow)}, rời cỡ ${esc(d.trip.leaveWindow)}`;

  const dayTypeBadge = d.trip.dayTypeManualOverride
    ? `${esc(d.trip.dayTypeLabel)} (chọn thủ công; lịch thực tế là ${esc(d.trip.autoDayTypeLabel)}${d.trip.holidayName ? `, ${esc(d.trip.holidayName)}` : ""})`
    : `${esc(d.trip.dayTypeLabel)}${d.trip.dayTypeMode === "auto_from_dates" ? " (tự động theo ngày)" : ""}${d.trip.holidayName ? ` (${esc(d.trip.holidayName)} — dự kiến tham khảo)` : ""}`;

  const statusBadge = (key, label) => `<span class="tc-dstatus is-planned" data-part-status="${key}">${esc(label)}</span>`;
  const rangeLine = (label, r) => (r && r[1] > 0 ? `<p class="tc-dcard__cost">${label}: <strong>${esc(range(r))}</strong></p>` : "");

  grid.innerHTML = `
    <div class="tc-dcard">
      <div class="tc-dcard__top"><h3>Thông tin chuyến đi</h3>${editLink("#muc-thoi-gian")}</div>
      <p><strong>${esc(d.trip.destinationName)}</strong> · ${esc(d.trip.spanLabel)}</p>
      <p>Xuất phát: ${esc(d.trip.originName)} · ${dayTypeBadge}</p>
      <p>${d.trip.startDate ? `Ngày: ${esc(d.trip.startDate)}${d.trip.endDate ? ` → ${esc(d.trip.endDate)}` : ""}` : "Chưa chốt ngày cụ thể"}</p>
      <p>${timeSummary}</p>
      <p>Nhịp độ: ${esc(d.trip.paceLabel)}</p>
    </div>

    <div class="tc-dcard">
      <div class="tc-dcard__top"><h3>Số khách</h3>${editLink("#muc-thoi-gian")}</div>
      <p><strong>${d.guests.total} khách</strong> (${d.guests.adults} người lớn${d.guests.children ? `, ${d.guests.children} trẻ em` : ""})</p>
      ${kidsText || "<p class=\"text-mute\">Không có trẻ em đi cùng.</p>"}
    </div>

    <div class="tc-dcard tc-dcard--service" data-dossier-part="accommodation">
      <div class="tc-dcard__top">
        <h3>Lưu trú</h3>
        <span class="tc-dcard__head-right">${statusBadge("accommodation", d.accommodation.statusLabel)}${editLink("#muc-luu-tru")}</span>
      </div>
      ${d.accommodation.needed ? `
        <p><strong>${esc(d.accommodation.name)}</strong> (${esc(d.accommodation.typeLabel)})</p>
        <p>Khu vực: ${esc(d.accommodation.areaLabel)}</p>
        <p>${esc(d.accommodation.roomsSummary)} · ${d.accommodation.nights} đêm (nhận ${esc(d.accommodation.checkIn)}, trả ${esc(d.accommodation.checkOut)}${d.accommodation.earlyCheckInRequested ? ", yêu cầu nhận sớm" : ""})</p>
        ${rangeLine("Tạm tính lưu trú", d.accommodation.costRange)}
        ${d.accommodation.underCapacity ? `<p class="tc-dcard__warn">Cảnh báo thiếu sức chứa: đang chọn ${d.accommodation.capacity} chỗ cho ${d.guests.total} khách (nên chọn từ ${d.accommodation.recommendedMinRooms} phòng/căn hoặc nhập đúng sức chứa).</p>` : ""}
        <p class="tc-dcard__warn">${esc(d.accommodation.statusNote)}</p>
      ` : `<p>${esc(d.accommodation.note)}</p>`}
    </div>

    <div class="tc-dcard tc-dcard--service" data-dossier-part="transport">
      <div class="tc-dcard__top">
        <h3>Xe &amp; di chuyển</h3>
        <span class="tc-dcard__head-right">${statusBadge("transport", d.transport.statusLabel)}${editLink("#muc-di-chuyen")}</span>
      </div>
      <p>Hai chiều: <strong>${esc(d.transport.intercityLabel)}</strong> (từ ${esc(d.transport.originName)})</p>
      <p>Nội thành: <strong>${esc(d.transport.localLabel)}</strong>${d.transport.vehicleSize ? ` · ${d.transport.vehicleCount} xe ${d.transport.vehicleSize} chỗ (tối đa ${d.transport.passengersPerVehicle} khách/xe)` : d.transport.localMode === "may" ? ` · ${d.transport.vehicleCount} xe máy` : ""}</p>
      ${rangeLine("Tạm tính di chuyển", d.transport.costRange)}
      <p class="text-mute">${esc(d.transport.statusNote)}</p>
    </div>

    <div class="tc-dcard tc-dcard--wide tc-dcard--service" data-dossier-part="tickets">
      <div class="tc-dcard__top">
        <h3>Vé tham quan (${d.tickets.scheduledCount} điểm trong lịch)</h3>
        <span class="tc-dcard__head-right">${statusBadge("tickets", d.tickets.statusLabel)}${editLink("#muc-dia-danh")}</span>
      </div>
      <p class="text-mute">${d.tickets.paidCount} điểm có giá tham khảo · ${d.tickets.freeCount} miễn phí${d.tickets.unverifiedCount ? ` · ${d.tickets.unverifiedCount} chưa xác minh giá` : ""}</p>
      <div class="tc-dtags" style="margin-top:6px;">
        ${d.tickets.items.map((p) => `<span class="tc-dtag is-${p.ticketStatus === "free" ? "free" : p.adultPrice ? "paid" : "unverified"}">${p.mustVisit ? "★ " : ""}${esc(p.name)} <small>${p.ticketStatus === "free" ? "Miễn phí" : p.adultPrice ? `${vnd(p.adultPrice)}đ` : "Chưa rõ giá"}</small></span>`).join("") || "<span class=\"text-mute\">Chưa chọn địa danh nào.</span>"}
      </div>
      ${d.tickets.extras.length ? `<p style="margin-top:8px;">Trải nghiệm thêm: ${esc(d.tickets.extras.map((e) => e.name).join(", "))}</p>` : ""}
      ${rangeLine("Tạm tính vé tham quan", d.tickets.costRange)}
      ${d.tickets.excluded.length ? `<p class="tc-dcard__warn" style="margin-top:6px;">Chưa kịp xếp (${d.tickets.excluded.length}): ${esc(d.tickets.excluded.map((p) => p.name).join(", "))}</p>` : ""}
      <p class="text-mute" style="margin-top:4px;">${esc(d.tickets.statusNote)}</p>
    </div>

    <div class="tc-dcard tc-dcard--wide">
      <div class="tc-dcard__top"><h3>Tóm tắt chi phí</h3>${editLink("#tong-tien")}</div>
      <ul class="tc-dossier__costs">
        ${d.pricing.groups.map((g) => `<li><span>${esc(g.name)}${g.userOverride ? " (bạn nhập)" : ""}</span><strong>${esc(range(g.totalRange))}</strong></li>`).join("")}
        ${d.pricing.unpricedItems.filter((x) => x.userEntered).map((x) => `<li><span>${esc(x.label)} (bạn nhập)</span><strong>${vnd(x.userEntered)}đ</strong></li>`).join("")}
        <li class="is-total"><span>Tổng tạm tính (${d.guests.total} người)</span><strong>${d.pricing.isLowerBound ? "ít nhất " : ""}${esc(range(d.pricing.totalRange))}</strong></li>
        <li><span>Bình quân / người</span><strong>${esc(range(d.pricing.perPersonRange))}</strong></li>
        ${d.trip.budgetTarget ? `<li><span>Ngân sách dự kiến</span><strong>${vnd(d.trip.budgetTarget)}đ</strong></li>` : ""}
      </ul>
      ${d.pricing.unpricedItems.some((x) => !x.userEntered) ? `<p class="text-mute" style="margin-top:6px;">Chưa cộng: ${esc(d.pricing.unpricedItems.filter((x) => !x.userEntered).map((x) => x.label).join(", "))}.</p>` : ""}
      ${d.privateNotes ? `<p class="text-mute" style="margin-top:4px;">Ghi chú riêng: "${esc(d.privateNotes)}"</p>` : ""}
    </div>
  `;
  const briefEl = $("tc-dossier-brief");
  if (briefEl) briefEl.textContent = `${d.trip.spanLabel} · ${d.guests.total} khách · Lưu trú, Xe, Vé tham quan (Dự kiến)`;
  drawDrafts();
}

function drawDrafts() {
  const box = $("tc-drafts");
  if (!box) return;
  const list = loadDrafts();
  if (!list.length) {
    box.innerHTML = `<p class="text-mute">Chưa có bản nháp lưu trên máy.</p>`;
    return;
  }
  box.innerHTML = `
    <p class="tc-drafts__title"><strong>Bản nháp trên máy (${list.length})</strong></p>
    <ul>${list.map((d) => `
      <li>
        <span><strong>${esc(d.title)}</strong><small>${esc(d.summary)}${d.privateNotes ? " · có ghi chú" : ""}</small></span>
        <span>
          <button type="button" class="chip" data-open-draft="${esc(d.id)}">Mở lại</button>
          <button type="button" class="chip" data-del-draft="${esc(d.id)}" aria-label="Xóa bản nháp ${esc(d.title)}">Xóa</button>
        </span>
      </li>`).join("")}
    </ul>`;
}

/* ---------- Cập nhật toàn trang ---------- */
function update({ money = false } = {}) {
  syncKids(state);
  const dt = effectiveDayType(state);
  state.g = dt.g;
  state.gm = dt.isOverride ? 1 : 0;
  if (!money || !plan) {
    plan = schedule(state);
    if (state.xep && !plan.mine) state.xep = "";
  }
  const n = people(state), b = bill(state, plan), s = stayOf(state), nights = tripNights(state);
  lastBill = b;
  const far = state.x !== "san", fare = far && state.x !== "rieng";
  const isCustomOrCatStay = state.o === "khac" || (hasOwn(STAYS, state.o) && STAYS[state.o].sourceType === "category");
  if (!isCustomOrCatStay || !state.gp) gpRoomReview = "";
  const show = {
    be: state.k > 0,
    xa: far,
    tuten: far && state.tu === "khac",
    ve: fare,
    pho: state.x !== "rieng",
    oto: state.x !== "rieng" && state.d === "oto",
    overnight: nights > 0,
    daytrip: nights === 0,
    som: !plan.invalid && plan.early && far && nights > 0,
    khac: isCustomOrCatStay && nights > 0,
    ...Object.fromEntries(Object.entries(EXTRAS).map(([k, x]) => [k, state.p.includes(x.at)])),
  };
  document.querySelectorAll("[data-when]").forEach((el) => { el.hidden = !show[el.dataset.when]; });
  if (!money) drawForm(n, s);

  const spanText = tripSpanLabel(state);
  set("tc-title-span", esc(spanText));
  if (b.invalid) {
    set("tc-who", `${n} người · ${esc(spanText)} · cần sửa thời gian`);
    set("tc-sum", "—");
    set("tc-min", "");
    set("tc-each", "");
    set("tc-state", "Chỉnh lại ngày hoặc giờ ở mục 1–2.");
    set("tc-bar-sum", `<i>Chưa hợp lệ</i>`);
    set("tc-bar-each", "Cần chỉnh lại thời gian");
  } else {
    set("tc-who", `${n} người · ${spanText} · ${isValidIsoDate(state.ngay) ? dateName(state) : state.g === "le" ? "lễ Tết" : WHEN[state.g].name.toLowerCase()} · ${MODES[state.x].name.toLowerCase().replace("đà lạt", "Đà Lạt")}${nights > 0 ? ` · ${esc(s.name)}` : ""}`);
    const lacks = b.lacks.length ? `Chưa gồm ${b.lacks.join(", ")}` : "", least = state.g === "le" || lacks ? "ít nhất " : "";
    const each = `${short(b.sum.map((v) => v / n))} triệu / người`;
    set("tc-sum", short(b.sum));
    set("tc-min", least);
    set("tc-each", each);
    set("tc-state", `${lacks ? `<strong class="tc-lack">${lacks}</strong>` : ""}${b.missing ? `Còn ${b.missing} khoản chưa cộng` : "Các khoản chính đã có số"}`);
    set("tc-bar-sum", `<span class="tc-min">${least}</span><i>${short(b.sum)} triệu</i>`);
    set("tc-bar-each", lacks || each);
  }
  set("tc-odd-ve", esc(oddMoney(state, "vd", state.vd) || oddMoney(state, "ve", state.ve)));
  set("tc-odd-gp", esc(oddMoney(state, "gp", state.gp)));
  set("tc-gp-review", esc(gpRoomReview));

  drawBill(b);
  if (!money) drawPlan();
  drawDossier(b);
}

function drawForm(n, s) {
  for (const key of ["n", "k"]) set(`tc-${key}`, state[key]);
  document.querySelectorAll("[data-step]").forEach((el) => {
    const v = state[el.dataset.step] + Number(el.dataset.by);
    el.disabled = el.dataset.step === "n" ? v < 1 || v > MAX_ADULTS : v < 0 || v > MAX_CHILDREN;
  });
  drawKids();

  const days = tripDays(state), nights = tripNights(state);
  const dt = effectiveDayType(state);
  const validStart = isValidIsoDate(state.ngay);
  const holiday = validStart && nights >= 0 && nights <= MAX_NIGHTS && dt.autoWhy;
  set("tc-ngay-note", validStart
    ? `${dateName(state)}${days > 1 && nights <= MAX_NIGHTS ? ` – ${dateName(state, days - 1)}` : ""}${holiday ? ` (${holiday})` : ""}`
    : (state.ngayve ? "Hãy chọn ngày đi" : "Hoặc chọn loại ngày bên dưới"));
  const ngayVeInput = $("tc-ngay-ve");
  if (ngayVeInput) {
    ngayVeInput.min = validStart ? state.ngay : today();
    if (validStart) ngayVeInput.max = maxEndDate(state.ngay);
    else ngayVeInput.removeAttribute("max");
  }
  set("tc-ngayve-note", validStart ? `Tối đa đến ${maxEndDate(state.ngay)}` : `Tối đa ${MAX_DAYS}N${MAX_NIGHTS}Đ (trống = 2N1Đ)`);

  const dtNote = $("tc-daytype-note");
  if (dtNote) {
    if (!validStart) {
      dtNote.hidden = true;
      dtNote.innerHTML = "";
    } else if (dt.isOverride) {
      dtNote.hidden = false;
      dtNote.innerHTML = `Đang chọn thủ công: <strong>${esc(WHEN[dt.g].name)}</strong> (lịch thực tế: ${esc(WHEN[dt.autoG].name)}${dt.autoWhy ? `, ${esc(dt.autoWhy)}` : ""}). <button type="button" class="link-btn" data-sync-daytype>Theo ngày thực tế</button>`;
    } else {
      dtNote.hidden = false;
      dtNote.innerHTML = `Tự động theo lịch: <strong>${esc(WHEN[dt.g].name)}</strong>${dt.autoWhy ? ` (${esc(dt.autoWhy)})` : ""}.`;
    }
  }

  Object.keys(STAYS).forEach((k) => {
    const r = roomOf(state, k);
    const roomEl = document.querySelector(`[data-room="${k}"]`);
    const roomsEl = document.querySelector(`[data-rooms="${k}"]`);
    if (roomEl) roomEl.textContent = r.verified ? `${vnd(r.cost)}đ/đêm` : "Nhập giá";
    if (roomsEl) roomsEl.textContent = r.verified
      ? `${r.text} · ${nights} đêm: ${vnd(r.cost * nights)}đ`
      : `${r.roomsCount} ${STAYS[k].unitName} (${r.capacity} khách), ${nights} đêm`;
  });
  const khacRoom = document.querySelector('[data-room="khac"]');
  if (khacRoom) khacRoom.textContent = state.o === "khac" && state.gp ? `${vnd(state.gp)}đ/đêm` : "";

  const curRoom = roomOf(state);
  const stayWarn = $("tc-stay-warn");
  if (stayWarn) {
    const showCapWarn = nights > 0 && curRoom.underCapacity;
    stayWarn.hidden = !showCapWarn;
    if (showCapWarn) {
      const unitLabel = curRoom.unitName || "phòng";
      stayWarn.innerHTML = `Thiếu ${n - curRoom.capacity} chỗ (${curRoom.roomsCount} ${unitLabel} = ${curRoom.capacity} khách). <button type="button" class="chip" data-fix-rooms="${curRoom.minRooms}">Tăng lên ${curRoom.minRooms} ${unitLabel}</button>`;
    }
  }

  const gpLabel = $("tc-gp-label");
  if (gpLabel) gpLabel.textContent = `Tiền phòng 1 đêm cả nhóm (${nights > 0 ? `×${nights} đêm` : "0 đêm"})`;
  const gpNote = $("tc-gp-note");
  if (gpNote) gpNote.textContent = "Tự nhân theo số đêm.";
  const okhuSel = document.querySelector('select[name="okhu"]');
  if (okhuSel) okhuSel.value = state.okhu;
  const ciSel = document.querySelector('select[name="ci"]');
  if (ciSel) ciSel.value = String(state.ci);
  const coSel = document.querySelector('select[name="co"]');
  if (coSel) coSel.value = String(state.co);
  const osucInput = $("tc-osuc");
  if (osucInput) osucInput.placeholder = `${(hasOwn(STAYS, state.o) && STAYS[state.o].unitCap) || 2} khách`;

  applyStayFilter();

  const carRec = recommendedCar(n);
  const perDay = (c) => {
    const count = carsFor(state, c), day = CARS[c].day, cap = CARS[c].passengers;
    return `${count} xe (${cap} khách/xe), ${day ? `${brief(day.map((v) => v * count))}/ngày` : "chưa có giá"}`;
  };
  document.querySelector('[data-ride="may"]').textContent = `${range(rideDay(state, RIDES.may))}/ngày, ${RIDES.may.need}`;
  document.querySelector('[data-ride="oto"]').textContent = carRec.size === 4
    ? `${range(CARS[4].day)}/ngày (${CARS[4].passengers} khách)`
    : `${carRec.count} xe ${carRec.size} chỗ (${carRec.maxPerCar} khách/xe)`;
  document.querySelector('[data-ride="khong"]').textContent = RIDES.khong.line;
  document.querySelectorAll("[data-car]").forEach((el) => { el.textContent = perDay(el.dataset.car); });

  const carWarn = $("tc-car-warn");
  if (carWarn) {
    const curCount = carsFor(state, state.c);
    const needSwitch = state.x !== "rieng" && state.d === "oto" && state.c < carRec.size && curCount > carRec.count;
    const needMulti = state.x !== "rieng" && state.d === "oto" && !needSwitch && carRec.needMultiple && state.c === carRec.size;
    carWarn.hidden = !needSwitch && !needMulti;
    if (needSwitch) {
      carWarn.innerHTML = `${curCount} xe ${state.c} chỗ (${CARS[state.c].passengers} khách/xe). <button type="button" class="chip" data-fix-car="${carRec.size}">Đổi ${carRec.count} xe ${carRec.size} chỗ</button>`;
    } else if (needMulti) {
      carWarn.innerHTML = `Đoàn ${n} người cần <strong>${carRec.count} xe ${carRec.size} chỗ</strong> (${carRec.maxPerCar} khách/xe).`;
    }
  }

  document.querySelectorAll("[data-price]").forEach((el) => {
    const pm = priceMeta(el.dataset.price);
    el.textContent = pm.text;
    el.className = `tc-pbadge is-${pm.kind}`;
  });
  document.querySelectorAll("[data-star]").forEach((el) => {
    el.hidden = !state.p.includes(el.dataset.star);
    el.setAttribute("aria-pressed", String(state.m.includes(el.dataset.star)));
  });
  applyPlaceFilters();

  const hrs = hours(state), here = state.x === "san", fly = state.x === "bay";
  set("tc-den-name", here ? "Bắt đầu" : fly ? "Đáp Liên Khương" : "Tới Đà Lạt");
  set("tc-di-name", here ? "Kết thúc" : fly ? "Bay rời Liên Khương" : "Rời Đà Lạt");
  [["den", ARRIVE, state.x === "dem" ? WHEN[state.g].bus : about(hrs.auto[0])], ["di", LEAVE, about(hrs.auto[1])]].forEach(([key, all, say]) => {
    const el = document.querySelector(`select[name="${key}"]`);
    el.innerHTML = `<option value="0">Cỡ ${say}</option>${all.filter((v) => v !== hrs.auto[key === "den" ? 0 : 1]).map((v) => `<option value="${v}">Cỡ ${about(v)}</option>`).join("")}`;
    el.value = String(state[key]);
    if (el.selectedIndex < 0) el.value = "0";
  });
  const flyNote = $("tc-fly-note");
  if (flyNote) {
    flyNote.hidden = !fly;
    if (fly) {
      flyNote.textContent = `Về phố cỡ ${about(hrs.cityArrive)} (+${lasts(hrs.landBuf)}); ngày về rời phố cỡ ${about(hrs.cityLeave)} (chừa ${lasts(hrs.depBuf)}).`;
    }
  }
  document.querySelector('select[name="tu"]').value = state.tu;
  const hcm = state.tu === "hcm" && state.x !== "bay";
  $("tc-vd").placeholder = hcm ? vnd(320000) : "chưa có";
  set("tc-fare", state.x === "bay"
    ? `Nhập vé máy bay từ ${esc(originName(state))}.`
    : hcm
      ? `Vé đi theo ${srcHtml("futa", "Phương Trang")}; vé về tự nhập.`
      : `Nhập giá xe khách từ ${esc(originName(state))}.`);
  set("tc-early", s.early ? `+${vnd(roomOf(state).cost * s.early)}đ` : "Hỏi lễ tân");
  set("tc-count", state.p.length ? `${state.p.length} nơi${state.m.length ? ` · ${state.m.length} ★` : ""}` : "0 nơi");
  set("tc-note", NOTE[state.g]);
  set("tc-loose", LOOSE[state.g]);

  // Tóm tắt gọn khi gập bước trên điện thoại
  set("tc-fold-1", `${esc(tripSpanLabel(state))} · ${n} khách`);
  set("tc-fold-2", `${esc(MODES[state.x].name)}${state.x !== "rieng" ? ` · ${esc(RIDES[state.d].name)}` : ""}`);
  set("tc-fold-3", nights > 0 ? esc(s.name) : "Đi về trong ngày");
  set("tc-fold-4", `${state.p.length} địa danh`);
}

function syncForm(form) {
  form.querySelectorAll('input[type="radio"]').forEach((el) => { el.checked = el.value === String(state[el.name]); });
  form.querySelectorAll('input[type="checkbox"]').forEach((el) => { el.checked = state[el.name].includes(el.value); });
  form.elements.ngay.value = state.ngay;
  if (form.elements.ngayve) form.elements.ngayve.value = state.ngayve;
  if (form.elements.tuten) form.elements.tuten.value = state.tuten;
  if (form.elements.oten) form.elements.oten.value = state.oten;
  if (form.elements.oph) form.elements.oph.value = state.oph || "";
  if (form.elements.osuc) form.elements.osuc.value = state.osuc || "";
  const yc = $("tc-yc");
  if (yc && yc !== document.activeElement) yc.value = state.yc;
}

function applyRoomCountChange(nextCount) {
  const prevEffective = roomOf(state).roomsCount;
  state.oph = Math.min(MAX_ROOMS, Math.max(0, nextCount));
  const nextEffective = roomOf(state).roomsCount;
  if (state.gp > 0 && nextEffective !== prevEffective) {
    gpRoomReview = `Số phòng/căn đã đổi (${prevEffective} → ${nextEffective}), nhưng giá lưu trú vẫn đang giữ ${vnd(state.gp)}đ/đêm. Hãy kiểm tra và cập nhật lại tổng giá 1 đêm cho khớp.`;
  }
}

function wire(root) {
  const form = root.querySelector("#tc-form");
  const changed = (opts) => { update(opts); keepChoices(); $("tc-again")?.remove(); };
  form.addEventListener("submit", (e) => e.preventDefault());

  form.addEventListener("change", ({ target: el }) => {
    if (el.dataset.kidField) {
      const idx = Number(el.dataset.kidI);
      syncKids(state);
      if (state.be[idx]) state.be[idx][el.dataset.kidField] = el.value;
      changed();
      return;
    }
    if (el.id === "tc-pgroup") { placeFilterGroup = el.value; applyPlaceFilters(); return; }
    if (el.id === "tc-pprice") { placeFilterPrice = el.value; applyPlaceFilters(); return; }
    if (el.name === "ngay" || el.name === "ngayve") {
      state[el.name] = el.value;
      state.gm = 0;
      const dt = effectiveDayType(state);
      if (isValidIsoDate(state.ngay)) state.g = dt.g;
      state.xep = "";
      syncForm(form);
    } else if (el.name === "oph") {
      applyRoomCountChange(parseInt(el.value, 10) || 0);
      syncForm(form);
    } else if (el.name === "osuc") {
      state.osuc = Math.min(MAX_ROOM_CAP, Math.max(0, parseInt(el.value, 10) || 0));
      syncForm(form);
    } else if (el.type === "radio" || el.tagName === "SELECT") {
      const val = /^\d+$/.test(el.value) ? Number(el.value) : el.value;
      state[el.name] = val;
      if (el.name === "g") {
        if (isValidIsoDate(state.ngay)) {
          const autoG = kindOf(state.ngay, state.ngayve).g;
          state.gm = val !== autoG ? 1 : 0;
        } else {
          state.gm = 0;
        }
      }
      if (el.name === "x") { state.den = 0; state.di = 0; }
      if (el.name === "d" && val === "oto" && people(state) >= 5 && state.c === 4) {
        state.c = recommendedCar(people(state)).size;
        syncForm(form);
      }
      if (el.name === "o" && hasOwn(STAYS, val)) {
        state.okhu = STAYS[val].area || "trung-tam";
        gpRoomReview = "";
      }
    } else if (el.type === "checkbox") {
      const list = state[el.name].filter((id) => id !== el.value);
      state[el.name] = el.checked ? [...list, el.value] : list;
      state.m = state.m.filter((id) => state.p.includes(id));
    } else return;
    changed();
  });

  root.addEventListener("input", ({ target: el }) => {
    if (el.id === "tc-psearch") { placeSearch = el.value; applyPlaceFilters(); return; }
    if (el.name === "tuten") { state.tuten = el.value.slice(0, 60); changed({ money: true }); return; }
    if (el.name === "oten") { state.oten = el.value.slice(0, 80); changed({ money: true }); return; }
    if (el.name === "oph") { applyRoomCountChange(parseInt(el.value, 10) || 0); changed(); return; }
    if (el.name === "osuc") { state.osuc = Math.min(MAX_ROOM_CAP, Math.max(0, parseInt(el.value, 10) || 0)); changed(); return; }
    if (el.id === "tc-yc") {
      state.yc = savePrivateNote(el.value.slice(0, 400));
      drawDossier(lastBill || bill(state, plan));
      return;
    }
    if (!el.dataset.money) return;
    const v = Math.min(MONEY_MAX, Number(el.value.replace(/\D/g, "").slice(0, 10))), [a, b] = el.dataset.money.split(".");
    if (b) {
      if (v) state[a][b] = v; else delete state[a][b];
      if (a === "dong") {
        const grp = el.closest("[data-line]")?.dataset.line;
        if (grp && state.sua[grp]) {
          delete state.sua[grp];
          const grpInp = $(`tc-own-${grp}`);
          if (grpInp) grpInp.value = "";
        }
      }
    } else state[a] = v;
    if (el.dataset.money === "gp") gpRoomReview = "";
    el.value = v ? vnd(v) : "";
    changed({ money: true });
  });

  const say = (text, targetId = "tc-said") => {
    set(targetId, esc(text));
    clearTimeout(say[targetId]);
    say[targetId] = setTimeout(() => set(targetId, ""), 6000);
  };

  const syncToggleStepsLabel = () => {
    const btn = $("tc-toggle-steps");
    if (!btn) return;
    const folds = [...form.querySelectorAll("details.tc-fold")];
    const allClosed = folds.every((d) => !d.open);
    btn.textContent = allClosed ? "Mở 4 bước" : "Thu gọn 4 bước";
  };
  form.querySelectorAll("details.tc-fold").forEach((d) => d.addEventListener("toggle", syncToggleStepsLabel));

  root.addEventListener("click", (e) => {
    const hit = (sel) => e.target.closest(sel);
    const step = hit("[data-step]"), drop = hit("[data-drop]"), fix = hit("[data-fix]"), star = hit("[data-star]"), move = hit("[data-move]"), jump = hit("[data-jump]");
    const stayTypeBtn = hit("[data-stay-type]"), presetBtn = hit("[data-preset]"), fixCarBtn = hit("[data-fix-car]"), fixRoomsBtn = hit("[data-fix-rooms]"), fixTripBtn = hit("[data-fix-trip]");
    const openDraftBtn = hit("[data-open-draft]"), delDraftBtn = hit("[data-del-draft]"), addPlaceBtn = hit("[data-add-place]");
    const anchorHit = hit('a[href^="#"]');

    if (anchorHit && !jump) {
      const target = $(anchorHit.getAttribute("href").slice(1));
      if (target) {
        const det = target.tagName === "DETAILS" ? target : target.closest("details");
        if (det && !det.open) det.open = true;
      }
    }
    if (hit("#tc-toggle-steps")) {
      const folds = [...form.querySelectorAll("details.tc-fold")];
      const nextOpen = folds.every((d) => !d.open);
      folds.forEach((d) => { d.open = nextOpen; });
      syncToggleStepsLabel();
    }
    if (addPlaceBtn) {
      const id = addPlaceBtn.dataset.addPlace;
      if (hasOwn(PLACES, id) && !state.p.includes(id)) {
        state.p = [...state.p, id];
        state.xep = "";
        syncForm(form);
        changed();
        say(`Đã thêm ${nameOf(id)} vào lịch.`);
      }
    }
    if (step) {
      const prevRooms = roomOf(state).roomsCount;
      state[step.dataset.step] += Number(step.dataset.by);
      syncKids(state);
      const nextRooms = roomOf(state).roomsCount;
      if (state.gp > 0 && nextRooms !== prevRooms) {
        gpRoomReview = `Số phòng đổi (${prevRooms} → ${nextRooms}), giá đang giữ ${vnd(state.gp)}đ/đêm. Hãy kiểm tra lại.`;
      }
      changed();
    }
    if (hit("[data-sync-daytype]")) {
      state.gm = 0;
      const dt = effectiveDayType(state);
      state.g = dt.g;
      syncForm(form);
      changed();
    }
    if (stayTypeBtn) { stayFilter = stayTypeBtn.dataset.stayType; applyStayFilter(); }
    if (presetBtn) {
      state.p = suggestPlaces(state, presetBtn.dataset.preset);
      state.m = state.m.filter((id) => state.p.includes(id));
      state.xep = "";
      expandedPlaces = true;
      syncForm(form);
      changed();
      say("Đã cập nhật gợi ý địa danh.");
    }
    if (fixCarBtn) {
      state.c = Number(fixCarBtn.dataset.fixCar);
      syncForm(form);
      changed();
    }
    if (fixRoomsBtn) {
      applyRoomCountChange(Number(fixRoomsBtn.dataset.fixRooms));
      syncForm(form);
      changed();
    }
    if (fixTripBtn) {
      const ch = tripFixes.get(fixTripBtn.dataset.fixTrip);
      if (ch) {
        Object.assign(state, ch);
        const dt = effectiveDayType(state);
        if (isValidIsoDate(state.ngay)) state.g = dt.g;
        syncForm(form);
        changed();
      }
    }
    if (star) {
      const id = star.dataset.star;
      state.m = state.m.includes(id) ? state.m.filter((x) => x !== id) : [...state.m, id];
      changed();
    }
    if (drop || fix) {
      const id = drop?.dataset.drop, pair = id === "cap-treo-da-lat" && plan.left.includes("truclam");
      Object.assign(state, fix ? fixes.get(fix.dataset.fix) : { p: state.p.filter((x) => x !== id && !(pair && x === "truclam")) });
      state.m = state.m.filter((x) => state.p.includes(x));
      syncForm(form);
      changed();
      (root.querySelector("[data-drop]") || root.querySelector("#tc-days a"))?.focus({ preventScroll: true });
    }
    if (move) {
      const { move: id, by } = move.dataset;
      state.xep = moved(plan, id, Number(by)) || state.xep;
      changed();
      const same = [...root.querySelectorAll(`[data-move="${id}"]`)];
      (same.find((el) => el.dataset.by === by && !el.disabled) || same.find((el) => !el.disabled))?.focus({ preventScroll: true });
    }
    if (hit("[data-auto]")) { state.xep = ""; changed(); $("tc-edit").focus({ preventScroll: true }); }
    if (hit("#tc-edit")) { editing = !editing; drawPlan(); }
    if (jump) {
      e.preventDefault();
      const el = $(jump.dataset.jump);
      const det = el?.closest("details");
      if (det && !det.open) det.open = true;
      el?.scrollIntoView({ block: "center" });
      el?.focus({ preventScroll: true });
    }
    if (hit("#tc-add-buffer") && lastBill && !lastBill.invalid) {
      const baseSum = Math.round(((lastBill.sum[0] + lastBill.sum[1]) / 2 - (state.them.phong || 0)) * 0.1 / 10000) * 10000;
      state.them.phong = Math.max(100000, baseSum);
      changed({ money: true });
    }
    if (hit("#tc-print") || hit("#tc-dossier-print")) window.print();
    if (hit("#tc-share") || hit("#tc-dossier-share")) {
      const tid = hit("#tc-dossier-share") ? "tc-dossier-said" : "tc-said";
      const shareUrl = `${location.origin}${location.pathname}?${toQuery(state)}`;
      if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share({ title: document.title, url: shareUrl }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).then(() => say("Đã chép link chia sẻ.", tid), () => say("Chưa chép được, hãy chép từ thanh địa chỉ.", tid));
      else say("Chép link trên thanh địa chỉ rồi gửi nhé.", tid);
    }
    if (hit("#tc-copy-summary") && lastDossier && lastDossier.status !== "invalid_trip_inputs") {
      const text = dossierToText(lastDossier);
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => say("Đã chép tóm tắt hồ sơ.", "tc-dossier-said"), () => say("Không chép được, hãy dùng In hoặc Tải JSON.", "tc-dossier-said"));
      else say("Trình duyệt không hỗ trợ chép tự động.", "tc-dossier-said");
    }
    if (hit("#tc-export-json") && lastDossier && lastDossier.status !== "invalid_trip_inputs") {
      const blob = new Blob([JSON.stringify(lastDossier, null, 2)], { type: "application/json;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `daoviet-hoso-${lastDossier.trip.destinationId}-${today()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      say("Đã tải tệp JSON.", "tc-dossier-said");
    }
    if (hit("#tc-save-draft") && lastDossier && lastDossier.status !== "invalid_trip_inputs") {
      const res = saveDraft("", lastDossier);
      drawDrafts();
      say(res.ok ? "Đã lưu bản nháp trên máy." : "Trình duyệt chặn lưu cục bộ.", "tc-dossier-said");
    }
    if (openDraftBtn) {
      const found = loadDrafts().find((d) => d.id === openDraftBtn.dataset.openDraft);
      if (found) {
        state = fromQuery(new URLSearchParams(found.query));
        state.yc = savePrivateNote(found.privateNotes || "");
        gpRoomReview = "";
        editing = false;
        syncForm(form);
        changed();
        say(`Đã mở "${found.title}".`, "tc-dossier-said");
      }
    }
    if (delDraftBtn) {
      deleteDraft(delDraftBtn.dataset.delDraft);
      drawDrafts();
      say("Đã xóa bản nháp.", "tc-dossier-said");
    }
    if (hit("[data-reset]")) {
      state = freshState();
      state.yc = savePrivateNote("");
      gpRoomReview = "";
      editing = false;
      stayFilter = "all";
      placeFilterGroup = "all";
      placeFilterPrice = "all";
      placeSearch = "";
      openLines.clear();
      syncForm(form);
      const sInp = $("tc-psearch"); if (sInp) sInp.value = "";
      const gSel = $("tc-pgroup"); if (gSel) gSel.value = "all";
      const pSel = $("tc-pprice"); if (pSel) pSel.value = "all";
      changed();
      say("Đã đưa về mặc định.");
    }
    if (hit("#tc-more")) {
      expandedPlaces = true;
      root.querySelectorAll("[data-more]").forEach((el, i) => { el.removeAttribute("data-more"); if (!i) el.querySelector("input")?.focus({ preventScroll: true }); });
      applyPlaceFilters();
    }
  });

  // Thanh tổng tiền dính đáy màn hình điện thoại
  $("tc-bar")?.remove();
  const bar = document.createElement("a");
  Object.assign(bar, { id: "tc-bar", className: "tc-bar no-print", href: "#tong-tien", lang: "vi" });
  bar.innerHTML = '<span><b id="tc-bar-sum"></b><small id="tc-bar-each"></small></span><em>Xem từng khoản</em>';
  document.body.append(bar);
  new IntersectionObserver(([x]) => bar.classList.toggle("is-off", x.isIntersecting)).observe(root.querySelector("#tong-tien"));
}

let folded = [];
window.addEventListener("beforeprint", () => { folded = [...document.querySelectorAll(".tc details:not([open])")]; folded.forEach((el) => { el.open = true; }); });
window.addEventListener("afterprint", () => { folded.forEach((el) => { el.open = false; }); folded = []; });

function render() {
  const root = $("article-root");
  if (map) { map.remove(); map = null; drawn = ""; }
  const page = document.createElement("div");
  page.innerHTML = pageHtml(langStore.get());
  root.replaceChildren(page);
  document.title = `Đà Lạt ${tripSpanLabel(state)} hết bao nhiêu — Dạo Việt`;
  wire(page);
  hydrateImages(page);
  wireCreditsBlock(page, ["tuyenlam"]);
  update();
}

loadCoreData().then(() => {
  readChoices();
  setTheme(regionById("da-lat").theme);
  initShell({ active: "article", onLangChange: render });
  render();
}).catch((err) => showLoadError("article-root", "article", err));
