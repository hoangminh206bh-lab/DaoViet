// Dạo Việt — Giao diện trang tự chọn chuyến đi, lập lịch trình cá nhân hóa và hồ sơ booking tổng hợp (Đà Lạt).
// Tệp này chỉ vẽ giao diện và xử lý tương tác; dữ liệu ở gia-da-lat.js, thuật toán ở xep-ngay.js & tinh-chuyen.js, hồ sơ ở ho-so-booking.js.
import { esc, googleMapsDirUrl, hero, loadCoreData, norm, placeById, regionById, thumb } from "./data.js";
import { creditsBlockHtml, hydrateImages, icon, imgHtml, initShell, setTheme, showLoadError, wireCreditsBlock } from "./shell.js";
import { langStore, tripStore } from "./store.js";
import { addBaseMap, fitPins } from "./basemap.js";
import {
  BASE, BUS, CARS, CHECKED, CHILD_AGES, CHILD_HEIGHTS, DALAT_CONFIG, EXTRAS, ORIGINS,
  PACES, PLACES, PRESETS, RIDES, SRC, STAY_AREAS, STAYS, WHEN,
} from "./gia-da-lat.js";
import {
  ARRIVE, CHECKIN_HOURS, CHECKOUT_HOURS, LEAVE, MAX_ADULTS, MAX_CHILDREN, MAX_NIGHTS,
  MAX_ROOM_CAP, MAX_ROOMS, MODES, MONEY_MAX, about, asksArrival, at, bill, carsFor, childProfiles, clock,
  dateName, dropped, effectiveDayType, explain, freshState, fromQuery, hasChoices, hasOwn, hours,
  isValidIsoDate, kindOf, lasts, maxEndDate, missingDates, nameOf, oddGroup, oddMoney, originName, paired, people,
  priceOf, putInto, range, recommendedCar, rideDay, roomOf, schedule, short, slotChoices, stayBase, stayOf,
  suggestPlaces, syncKids, toQuery, travelDays, tripDays, tripNights, tripSpanLabel, vnd, wayHint,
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
let expandedPlaces = false;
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
  // Màn hình nhỏ: chỉ mở bước 1, các bước sau hiện sẵn lựa chọn ở tiêu đề, bấm vào mới bung ra
  const foldOpen = matchMedia("(max-width: 1079px)").matches ? "" : " open";
  const rule = (s) => [`Nhận ${clock(s.inAt)}`, `trả ${clock(s.outAt)}`];
  const regGroups = regionById("da-lat")?.groups || [];
  return `
  <article lang="vi">
    <section class="page-head tc-head on-dark">
      ${imgHtml(hero("tuyenlam"), "", { cls: "tc-head__pic", eager: true })}
      <div class="wrap">
        <h1 class="page-title">Đà Lạt <span id="tc-title-span">${esc(tripSpanLabel(state))}</span> <span>hết bao nhiêu</span></h1>
        <p class="tc-head__sub">Bạn chọn, lịch và tổng tiền tự đổi theo.</p>
        ${ONLY_VI[lang] ? `<p class="tc-head__sub" lang="${lang}">${esc(ONLY_VI[lang])}</p>` : ""}
        <nav class="tc-jump no-print" aria-label="Đi nhanh tới từng bước">
          <a href="#muc-thoi-gian">Ngày đi</a>
          <a href="#muc-di-chuyen">Đi lại</a>
          <a href="#muc-luu-tru">Chỗ ngủ</a>
          <a href="#muc-dia-danh">Nơi ghé</a>
          <a href="#lich-trinh">Lịch trình</a>
        </nav>
      </div>
    </section>
    <div class="wrap tc">
      <form class="tc-main no-print" id="tc-form" autocomplete="off">
        ${resumed ? '<p class="tc-again" id="tc-again">Đang giữ lựa chọn lần trước. <button type="button" class="link-btn" data-reset>Làm lại từ đầu</button></p>' : ""}
        <details class="tc-fold" id="muc-thoi-gian" open>
          <summary class="tc-fold__head"><h2 class="font-display">1. Đi ngày nào, mấy người</h2><span class="tc-fold__val" id="tc-fold-1"></span></summary>
          <div class="tc-fold__body">
            <div class="tc-dates">
              <div class="tc-date"><label for="tc-ngay"><strong>Ngày tới Đà Lạt</strong><small id="tc-ngay-note"></small></label><input type="date" id="tc-ngay" name="ngay" required min="${today()}" value="${state.ngay}"></div>
              <div class="tc-date"><label for="tc-ngay-ve"><strong>Ngày rời Đà Lạt</strong><small id="tc-ngay-ve-note"></small></label><input type="date" id="tc-ngay-ve" name="ngayve" required min="${state.ngay || today()}"${state.ngay ? ` max="${maxEndDate(state.ngay)}"` : ""} value="${state.ngayve}"></div>
            </div>
            <div class="tc-alert tc-alert--err tc-hide" id="tc-trip-err" role="alert"></div>
            <fieldset><legend class="sr-only">Ngày thường, cuối tuần hay lễ Tết</legend>
              <div class="tc-row tc-row--3 tc-row--when">${Object.entries(WHEN).map(([k, w]) => option("g", k, `<strong>${w.name}</strong>`)).join("")}</div>
            </fieldset>
            <p class="tc-tip tc-hide" id="tc-daytype-note" role="status"></p>
            <div class="tc-steps">${stepper("n", "Người lớn", "từ 12 tuổi")}${stepper("k", "Trẻ em", "dưới 12 tuổi")}</div>
            <p class="tc-tip" id="tc-group" hidden>Đoàn đông hơn nữa thì hỏi giá công ty du lịch, trang <a id="tc-group-link">Đi đông người</a> soạn sẵn phiếu cho bạn.</p>
            <div class="tc-kids tc-hide" data-when="be">
              <div class="tc-kids__head">
                <strong>Chiều cao, tuổi của bé</strong>
                <small>Để tính đúng vé trẻ em, theo ${srcHtml("ve", "Dalattourist")} và ${srcHtml("tre", "MerPerle")}.</small>
              </div>
              <div class="tc-kids__list" id="tc-kids-list"></div>
            </div>
          </div>
        </details>

        <details class="tc-fold" id="muc-di-chuyen"${foldOpen}>
          <summary class="tc-fold__head"><h2 class="font-display">2. Đi lại</h2><span class="tc-fold__val" id="tc-fold-2"></span></summary>
          <div class="tc-fold__body">
            <fieldset><legend class="sr-only">Cách tới Đà Lạt</legend>
              <div class="tc-row tc-row--5">${Object.entries(MODES).map(([k, a]) => option("x", k, `${pic({ dem: "moon", sang: "sun", rieng: "car", bay: "plane", san: "pin" }[k], 26)}<strong>${a.name}</strong>`)).join("")}</div>
            </fieldset>
            <div class="tc-times">
              <label class="tc-hide" data-when="xa"><span>Xuất phát</span>
                <select name="tu">${Object.entries(ORIGINS).map(([k, o]) => `<option value="${k}">${esc(o.name)}</option>`).join("")}</select>
              </label>
              <label class="tc-hide" data-when="tuten"><span>Tỉnh, thành</span><input type="text" id="tc-tuten" name="tuten" maxlength="60" placeholder="Biên Hòa, Quy Nhơn..." value="${esc(state.tuten)}"></label>
              <label class="tc-hide" data-when="den"><span id="tc-den-name"></span><select name="den"></select></label>
              <label><span id="tc-di-name"></span><select name="di"></select></label>
            </div>
            <p class="tc-tip" id="tc-fly-note"></p>
            <div class="tc-hide" data-when="ve"><div class="tc-fill">
              <p><strong>Giá vé 1 người</strong><small id="tc-fare"></small></p>
              <label class="tc-fare"><span>Chiều đi<small id="tc-vd-day"></small></span>${moneyBox("vd", "tc-vd")}</label>
              <label class="tc-fare"><span>Chiều về<small id="tc-ve-day"></small></span>${moneyBox("ve", "tc-ve")}</label>
              <p class="tc-odd" id="tc-odd-ve" role="status"></p>
            </div></div>
            <fieldset class="tc-hide" data-when="pho"><legend>Đi lại trong phố</legend>
              <div class="tc-row tc-row--3 tc-row--slim">${Object.entries(RIDES).map(([k, r]) => option("d", k, `${pic({ may: "bike", oto: "car", khong: "key" }[k], 22)}<strong>${r.name}</strong><small data-ride="${k}"></small>`)).join("")}</div>
              <div class="tc-row tc-row--3 tc-row--slim tc-hide" data-when="oto">${Object.entries(CARS).map(([k, c]) => option("c", k, `<strong>Xe ${k} chỗ, ${c.passengers} khách</strong><small data-car="${k}"></small>`, "tc-opt--plain")).join("")}</div>
            </fieldset>
          </div>
        </details>

        <details class="tc-fold" id="muc-luu-tru"${foldOpen}>
          <summary class="tc-fold__head"><h2 class="font-display">3. Chỗ ngủ</h2><span class="tc-fold__val" id="tc-fold-3"></span></summary>
          <div class="tc-fold__body">
            <p class="tc-tip tc-hide" data-when="daytrip">Đi về trong ngày (0 đêm).</p>
            <div class="tc-hide" data-when="overnight">
              <fieldset><legend class="sr-only">Chỗ ngủ</legend>
                <div class="tc-row tc-row--3">
                  ${Object.entries(STAYS).filter(([, s]) => s.sourceType === "recommended").map(([k, s]) => option("o", k, `
                    <span class="tc-stay"><strong>${esc(s.name)}</strong><b data-room="${k}"></b></span>
                    <small>${esc(s.where)}</small><small data-rooms="${k}"></small>
                    <small>${s.early === null && s.ask ? `Gọi ${esc(s.ask)}` : [...rule(s), s.bag && s.bag[0].toLowerCase() + s.bag.slice(1)].filter(Boolean).map(esc).join(", ")}</small>`, "tc-opt--stay")).join("")}
                </div>
                <p class="tc-tip">Ở chỗ khác thì nhập giá bạn hỏi được:</p>
                <div class="tc-row tc-row--4">
                  ${Object.entries(STAYS).filter(([, s]) => s.sourceType === "category").map(([k, s]) => option("o", k, `<strong>${esc(s.name)}</strong>`, "tc-opt--plain")).join("")}
                  ${option("o", "khac", "<strong>Chỗ khác</strong>", "tc-opt--plain")}
                </div>
              </fieldset>
              <div class="tc-alert tc-hide" id="tc-stay-warn" role="status"></div>
              <div class="tc-hide" data-when="khac"><div class="tc-fill tc-fill--col">
                <div class="tc-fill__row">
                  <p><label for="tc-gp"><strong>Tiền phòng 1 đêm, cả nhóm</strong></label><small id="tc-gp-note"></small></p>
                  ${moneyBox("gp", "tc-gp")}
                </div>
                <p class="tc-odd" id="tc-odd-gp" role="status"></p>
                <p class="tc-odd" id="tc-gp-review" role="status"></p>
                <details class="tc-sub"><summary>Tên, khu vực, số phòng, giờ nhận trả</summary><div class="tc-stay-custom">
                  <label><span>Tên chỗ nghỉ</span><input type="text" id="tc-oten" name="oten" maxlength="80" placeholder="Tùy chọn" value="${esc(state.oten)}"></label>
                  <label><span>Khu vực</span>
                    <select name="okhu">${Object.entries(STAY_AREAS).map(([k, a]) => `<option value="${k}">${esc(a.name)}</option>`).join("")}</select>
                  </label>
                  <label><span>Số phòng (tối đa ${MAX_ROOMS})</span><input type="number" id="tc-oph" name="oph" min="0" max="${MAX_ROOMS}" placeholder="Tự tính" value="${state.oph || ""}"></label>
                  <label><span>Sức chứa / phòng</span><input type="number" id="tc-osuc" name="osuc" min="0" max="${MAX_ROOM_CAP}" placeholder="Mặc định" value="${state.osuc || ""}"></label>
                  <label><span>Nhận phòng</span><select name="ci"><option value="0">14:00</option>${CHECKIN_HOURS.map((m) => `<option value="${m}">${clock(m)}</option>`).join("")}</select></label>
                  <label><span>Trả phòng</span><select name="co"><option value="0">12:00</option>${CHECKOUT_HOURS.map((m) => `<option value="${m}">${clock(m)}</option>`).join("")}</select></label>
                </div></details>
              </div></div>
            </div>
          </div>
        </details>

        <details class="tc-fold" id="muc-dia-danh"${foldOpen}>
          <summary class="tc-fold__head"><h2 class="font-display">4. Nơi ghé <span class="tc-count" id="tc-count"></span></h2></summary>
          <div class="tc-fold__body">
            <fieldset><legend class="sr-only">Nhịp độ trải nghiệm</legend>
              <div class="tc-row tc-row--3 tc-row--when">${Object.entries(PACES).map(([k, x]) => option("nd", k, `<strong>${x.name}</strong>`)).join("")}</div>
            </fieldset>

            <div class="tc-presets">
              <span class="tc-presets__label">Gợi ý:</span>
              <button type="button" class="chip" data-preset="auto">Hợp với nhóm bạn</button>
              ${Object.entries(PRESETS).map(([k, pr]) => `<button type="button" class="chip" data-preset="${k}">${esc(pr.name)}</button>`).join("")}
            </div>

            <details class="tc-sub"><summary>Tìm và lọc</summary><div class="tc-filterbar">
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
            </div></details>

            <p class="tc-tip">Bấm ${pic("star", 14)} ở nơi nhất định phải ghé.</p>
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
        <details class="tc-blank"${foldOpen}>
          <summary>Nhập khoản chưa cộng</summary>
          <ul id="tc-blank"></ul>
          <button type="button" class="link-btn no-print" id="tc-add-buffer">Điền dự phòng 10%</button>
        </details>
        <div class="tc-budget"><label for="tc-ns"><strong>Ngân sách dự kiến</strong></label>${moneyBox("ns", "tc-ns")}<p id="tc-ns-say" role="status"></p></div>
        <p class="tc-bill__note">Giá xem ngày ${CHECKED}, nguồn MerPerle chỉ để tham khảo. Chưa hỏi còn phòng hay không. <span id="tc-note"></span></p>
      </aside>

      <section class="tc-plan" id="lich-trinh">
        <h2 class="font-display" id="tc-plan-title">Hai ngày của bạn</h2>
        <p class="tc-tip" id="tc-loose"></p>
        <p class="tc-tip tc-pace-note" id="tc-pace-note"></p>
        <div class="tc-tools no-print">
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
              <h2 class="font-display">Hồ sơ chuyến đi</h2>
              <small>Ghi chú riêng, lưu bản nháp, chép tóm tắt</small>
            </div>
          </summary>
          <div class="tc-dossier__body">
            <div class="tc-dossier__notes no-print">
              <label for="tc-yc"><strong>Ghi chú riêng</strong><small>Chỉ lưu trên máy bạn, không có trong link chia sẻ.</small></label>
              <textarea id="tc-yc" name="yc" rows="2" maxlength="400" placeholder="Phòng tầng trệt, ăn chay, ghế trẻ em...">${esc(state.yc)}</textarea>
            </div>

            <div class="tc-dossier__grid" id="tc-dossier-grid"></div>

            <div class="tc-dossier__actions no-print">
              <button type="button" class="btn btn-sm is-primary" id="tc-save-draft">Lưu bản nháp</button>
              <button type="button" class="btn btn-sm" id="tc-copy-summary">Chép tóm tắt</button>
              <button type="button" class="btn btn-sm" id="tc-export-json">Tải JSON</button>
              <span id="tc-dossier-said" role="status"></span>
            </div>

            <div class="tc-drafts no-print" id="tc-drafts"></div>
          </div>
        </details>

        <p class="tc-links no-print"><a class="btn" href="./chuyen-di.html?r=da-lat">Lịch trình Đà Lạt khác</a> <a class="btn" href="./vung-dat.html?r=da-lat">Trang Đà Lạt</a></p>
      </section>
    </div>
    ${creditsBlockHtml()}
    <dialog class="tc-sheet no-print" id="tc-sheet" aria-labelledby="tc-sheet-name"></dialog>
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

/* ---------- Lọc địa danh ---------- */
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
const NO_PRICE = "chưa có giá";
const lineSum = (g) => {
  if (g.own) return `${range(g.sum)}<small>bạn nhập</small>`;
  const none = g.rows.filter((r) => r.none);
  if (!none.length) return brief(g.sum);
  return g.sum[1] ? `${brief(g.sum)}<small>${none.length > 1 ? "chưa có vé" : `chưa có vé ${none[0].field === "vd" ? "đi" : "về"}`}</small>` : NO_PRICE;
};
const rowSum = (r) => (r.none ? NO_PRICE : range(r.sum));
const rowMetaHtml = (r) => `${esc(r.how)}${r.src ? ` · ${srcHtml(r.src, SRC[r.src][0].split(",")[0])}` : ""}`;
const rowEdit = new Set(); // mục tiền nào đang mở ô sửa từng dòng
const lineHtml = (g) => `
  <details class="tc-line${g.own ? " is-own" : ""}${rowEdit.has(g.key) || g.rows.some((r) => r.own) ? " is-editing" : ""}" data-line="${g.key}"${openLines.has(g.key) ? " open" : ""}>
    <summary>${pic(LINE_ICON[g.key]())}<span>${g.name}</span><b>${lineSum(g)}</b></summary>
    <div class="tc-line__body">
      <div class="tc-own no-print"><label for="tc-own-${g.key}">Sửa cả mục</label>${moneyBox(`sua.${g.key}`, `tc-own-${g.key}`)}<p class="tc-odd" role="status">${esc(oddGroup(state, g))}</p></div>
      <ul>${g.rows.map((r) => `<li data-row="${esc(r.id || "")}"${r.own ? ' class="is-row-own"' : ""}><span>${esc(r.name)}<small>${rowMetaHtml(r)}</small></span><b${r.none ? ' class="is-none"' : ""}>${rowSum(r)}</b>${r.none ? `<a class="tc-row-fill no-print" href="#tc-${r.field}" data-jump="tc-${r.field}">Nhập giá</a>` : r.id ? `<span class="tc-row-edit no-print">${moneyBox(`dong.${r.id}`, `tc-dong-${r.id}`, `Sửa ${r.name}`, "sửa giá")}</span>` : ""}</li>`).join("")}</ul>
      <button type="button" class="link-btn tc-edit-rows no-print" data-edit-rows="${g.key}">Sửa từng dòng</button>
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
      el.querySelector(".tc-odd").textContent = oddGroup(state, g);
      g.rows.forEach((r) => {
        if (!r.id) return;
        const li = el.querySelector(`li[data-row="${r.id}"]`);
        if (!li) return;
        li.classList.toggle("is-row-own", !!r.own);
        const bEl = li.querySelector(":scope > b");
        if (bEl) bEl.textContent = rowSum(r);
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
    const shown = b.warnings.filter((w) => w.kind === "car_size" || w.kind === "bike_short" || w.kind === "car_multi" || w.kind === "stay_capacity" || w.kind === "odd_price");
    const extraReview = gpRoomReview ? [`<p>${esc(gpRoomReview)} <a href="#tc-gp" data-jump="tc-gp">Kiểm tra giá</a></p>`] : [];
    warnBox.innerHTML = [
      ...shown.map((w) => {
        if (w.kind === "car_size") return `<p>${esc(w.text)} <button type="button" class="link-btn" data-fix-car="${w.fixCar}">Đổi sang ${w.fixCount || 1} xe ${w.fixCar} chỗ</button></p>`;
        if (w.kind === "bike_short") return `<p>${esc(w.text)} <button type="button" class="link-btn" data-fix-car="${w.fixCar}">Đổi sang ô tô ${w.fixCar} chỗ</button></p>`;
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
const slotName = (i) => { const { day, name } = plan.slotInfo[i]; return `Ngày ${day + 1}, ${name.toLowerCase()}`; };
const PART = { "Buổi sáng": "Sáng", "Buổi chiều": "Chiều", "Đi cả ngày": "Cả ngày" };
/** Bảng "Đổi": một câu hỏi, mỗi buổi một nút to, bấm là xong */
function sheetHtml(id) {
  // Cáp treo và Trúc Lâm đi chung một vòng nên đổi buổi cùng nhau
  const both = paired(state.p) && (id === "cap-treo-da-lat" || id === "truclam"), key = both ? "cap-treo-da-lat" : id;
  const picks = slotChoices(plan, key), free = picks.some((x) => x.xep);
  const say = (x) => (x.state === "here" ? "đang ở đây" : x.state === "swap" ? `đổi chỗ với ${esc(nameOf(x.other))}` : x.state === "full" ? "không kịp giờ" : x.empty ? "đang trống" : "còn chỗ");
  const days = [...new Set(picks.map((x) => x.day))];
  return `<div class="tc-sheet__top">${imgHtml(thumb(id), "", { style: "width:56px;height:56px;" })}
      <h3 id="tc-sheet-name">${esc(nameOf(id))}</h3>
      <button type="button" class="tc-sheet__close" data-sheet-close aria-label="Đóng">${icon("close", 20)}</button></div>
    ${picks.length > 1 ? `<p class="tc-sheet__ask">Bạn muốn đi buổi nào?</p>
    ${both ? '<p class="tc-sheet__note">Cáp treo và Trúc Lâm đi chung một vòng nên đổi cùng nhau.</p>' : ""}
    ${days.map((d) => `<div class="tc-sheet__day"><p><strong>Ngày ${d + 1}</strong>${state.ngay ? ` ${dateName(state, d)}` : ""}</p><div>${picks.filter((x) => x.day === d).map((x) => `
      <button type="button" class="is-${x.state}" ${x.xep ? `data-pick="${x.slot}"` : "disabled"}><strong>${PART[x.name] || x.name}</strong><small>${say(x)}</small></button>`).join("")}</div></div>`).join("")}
    ${free ? "" : '<p class="tc-sheet__note">Các buổi khác đã kín. Bỏ bớt một nơi rồi đổi lại nhé.</p>'}` : ""}
    <button type="button" class="tc-sheet__out" data-out="${id}">Bỏ nơi này</button>`;
}
function rowHtml(e, n) {
  if (!e.id) return `<li class="tc-do">${pic(e.k, 20)}<p><strong>${esc(e.text)}</strong>${e.note ? `<small>${esc(e.note)}</small>` : ""}</p></li>`;
  // Chợ đêm chỉ có buổi tối nên không có buổi nào để đổi, chỉ bỏ được
  const name = esc(nameOf(e.id)), button = PLACES[e.id].night
    ? `<button type="button" class="tc-swap-btn no-print" data-out="${e.id}" aria-label="Bỏ ${name}">Bỏ</button>`
    : `<button type="button" class="tc-swap-btn no-print" data-swap="${e.id}" aria-haspopup="dialog" aria-label="Đổi ${name}">Đổi</button>`;
  return `<li class="tc-go" data-at="${e.id}"><a href="./dia-danh.html?id=${e.id}">${imgHtml(thumb(e.id), "", { style: "width:100%;height:100%;" })}<b>${n}</b></a>
    <p><strong><a href="./dia-danh.html?id=${e.id}">${esc(nameOf(e.id))}</a>${e.must ? ` <span class="tc-must" title="Bắt buộc phải ghé">${pic("star", 14)}</span>` : ""}</strong><small>${esc(e.note)}</small></p>
    ${button}</li>`;
}
/** Tới sớm, tới trễ: chưa đi chưa biết nên chỉ nhắc, không bắt chọn trước */
function heedHtml({ early, late }) {
  const s = stayOf(state), cost = roomOf(state).cost, say = [];
  if (early) {
    say.push(s.early && cost
      ? `Muốn vào phòng từ 6 giờ sáng thì báo trước, ${srcHtml(s.rule, s.name)} thu thêm ${vnd(cost * s.early)}đ.`
      : `Muốn vào phòng sớm thì hỏi trước${s.ask ? `, số ${esc(s.ask)}` : ""}, có thể phải trả thêm.`);
  }
  if (late) say.push(`Tới trễ thì bấm Đổi để dời bớt nơi ở ${late} sang buổi khác.`);
  return `<p class="tc-heed"><strong>Lưu ý:</strong> ${say.join(" ")}</p>`;
}

const LOAD = { play: "chơi", go: "đi lại", wait: "xếp hàng", meal: "ăn trưa", free: "dư" };
function loadHtml(load, over) {
  const parts = Object.keys(LOAD).filter((k) => load[k] >= (k === "free" ? 15 : 10));
  return `<div class="tc-load"><div aria-hidden="true">${parts.map((k) => `<i class="is-${k}" style="flex-grow:${load[k]}"></i>`).join("")}</div>
    <p>${parts.map((k) => `<span class="is-${k}" data-min="${load[k]}">${LOAD[k]} ${lasts(load[k])}</span>`).join(" ")}${over || load.free >= 15 ? "" : "<span>khá sít giờ</span>"}</p>
    ${over ? `<p class="tc-over">Quá giờ chừng ${lasts(over)}, dời hoặc bỏ bớt một nơi.</p>` : ""}</div>`;
}
const LOOSE = {
  thuong: "Giờ đi lại, xếp hàng là ước tính, đường thật xem ở Google Maps.",
  cuoi: "Giờ đi lại, xếp hàng là ước tính, đã cộng thêm kẹt xe cuối tuần.",
  le: "Giờ đi lại, xếp hàng là ước tính, ngày lễ vẫn có thể trễ hơn.",
};
const NOTE = {
  thuong: "", cuoi: "Cuối tuần phòng có thể cao hơn.",
  le: "Ngày lễ mới có giá riêng cho xe máy, Thác Prenn, Thung lũng Tình Yêu. Phòng, xe khách, ô tô có thể cao hơn.",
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
    return;
  }
  if (errBanner) { errBanner.innerHTML = ""; errBanner.hidden = true; }

  const { days, left, mine, paceNote } = plan;
  const dayCount = days.length;
  set("tc-plan-title", missingDates(state).length ? `Lịch thử ${tripSpanLabel(state)}` : dayCount === 2 ? "Hai ngày của bạn" : dayCount === 1 ? "Một ngày của bạn" : `Lịch trình ${tripSpanLabel(state)}`);
  const paceEl = $("tc-pace-note");
  if (paceEl) { paceEl.textContent = paceNote || ""; paceEl.hidden = !paceNote; }

  set("tc-days", days.map((d, di) => {
    let i = 0;
    const color = DAY_COLORS[di % DAY_COLORS.length];
    const ids = d.flatMap((part) => part.rows).filter((e) => e.id && !(e.id === "truclam" && paired(state.p))).map((e) => e.id);
    return `<section class="tc-day" data-day="${di}" style="--day:${color};"><h3 class="font-display">Ngày ${di + 1}${state.ngay ? ` <small>${dateName(state, di)}</small>` : ""}</h3>
      ${ids.length ? `<a class="tc-gmap no-print" href="${esc(googleMapsDirUrl(ids.map(placeById)))}" target="_blank" rel="noreferrer">${pic("pin", 15)} Chỉ đường Google Maps</a>` : ""}
      ${d.map((part) => `<div class="tc-part"${part.slot === undefined ? "" : ` data-slot="${part.slot}"`}><h4>${part.name}${part.when ? ` <small>${part.when}</small>` : ""}</h4>${part.load ? loadHtml(part.load, part.over) : ""}<ol>${part.rows.map((e) => rowHtml(e, e.id ? ++i : 0)).join("")}</ol>${part.heed ? heedHtml(part.heed) : ""}${part.suggestions?.length ? `<div class="tc-slot-suggest no-print"><span>Thêm nhanh:</span>${part.suggestions.map((sg) => `<button type="button" class="chip" data-add-place="${sg.id}" data-to="${part.slot}">+ ${esc(sg.name)}</button>`).join("")}</div>` : ""}</div>`).join("")}</section>`;
  }).join(""));
  hydrateImages($("tc-days"));
  set("tc-mine", mine ? '<p class="tc-mine">Đang theo thứ tự bạn xếp. <button type="button" class="link-btn" data-auto>Để trang xếp lại</button></p>' : "");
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
  set("tc-left", `<div class="tc-left"><p><strong>${WHEN[state.g].name} không kịp ${ids.length} nơi, chưa tính vé</strong></p><ul>${ids.slice(0, 3).map(item).join("")}</ul>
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

  const isInvalid = d.status !== "local_draft_ready";
  ["tc-save-draft", "tc-copy-summary", "tc-export-json"].forEach((id) => {
    const btn = $(id);
    if (btn) btn.disabled = isInvalid;
  });

  if (isInvalid) {
    grid.innerHTML = `<div class="tc-dcard tc-dcard--wide">
      <div class="tc-dcard__top"><h3>Chưa thể tạo hồ sơ chuyến đi</h3>${editLink("#muc-thoi-gian")}</div>
      ${d.missingDates.length ? `<p class="tc-dcard__warn">Chọn ${d.missingDates.join(" và ")} Đà Lạt trước.</p>` : ""}
      ${d.validationErrors.map((e) => `<p class="tc-dcard__warn">${esc(e.text)}</p>`).join("")}
    </div>`;
    drawDrafts();
    return;
  }

  const row = (part, name, what, cost, href) => `<li data-dossier-part="${part}"><span><strong>${name}</strong><small>${what}</small></span><b>${typeof cost === "string" ? cost : cost && cost[1] > 0 ? esc(range(cost)) : ""}</b>${editLink(href)}</li>`;
  const { accommodation: bed, transport: way, tickets: tk } = d;
  const city = way.localMode === "may" ? `${way.vehicleCount} xe máy` : way.vehicleSize ? `${way.vehicleCount} xe ${way.vehicleSize} chỗ` : way.localLabel;
  // Vé đi, vé về, xe trong phố mỗi thứ một dòng, vì mỗi thứ đặt ở một nơi khác nhau
  const fares = b.groups.find((g) => g.key === "way"), rideSum = b.groups.find((g) => g.key === "ride")?.sum, days = travelDays(state);
  const dayOf = { "way-vd": days.go?.text, "way-ve": days.back?.text };
  const moves = !fares
    ? [row("transport", "Đi lại", `${esc(way.intercityLabel)}, ${esc(city)}`, way.costRange, "#muc-di-chuyen")]
    : [
      ...(fares.own ? [row("transport", `${fares.name}, hai chiều`, esc([dayOf["way-vd"], dayOf["way-ve"]].filter(Boolean).join(" và ")), fares.sum, "#muc-di-chuyen")]
        : fares.rows.map((r) => row("transport", esc(r.name), esc(dayOf[r.id] || r.how), r.none ? NO_PRICE : r.sum, "#muc-di-chuyen"))),
      row("transport", "Xe trong phố", esc(city), rideSum, "#muc-di-chuyen"),
    ];
  grid.innerHTML = `<ul class="tc-dossier__rows">
      ${bed.needed ? row("accommodation", "Chỗ ngủ", `${esc(bed.name)}, ${esc(bed.roomsSummary)}, ${bed.nights} đêm`, bed.costRange, "#muc-luu-tru") : ""}
      ${moves.join("")}
      ${row("tickets", "Vé tham quan", `${tk.paidCount} nơi bán vé, ${tk.freeCount} nơi miễn phí${tk.unverifiedCount ? `, ${tk.unverifiedCount} nơi chưa rõ giá` : ""}`, tk.costRange, "#muc-dia-danh")}
    </ul>
    <p class="tc-dcard__warn">Mới là dự kiến, chưa đặt phòng, xe hay vé nào.</p>
    ${d.privateNotes ? `<p class="tc-print-only">Ghi chú riêng: ${esc(d.privateNotes)}</p>` : ""}`;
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
    den: asksArrival(state),
    khac: isCustomOrCatStay && nights > 0,
    ...Object.fromEntries(Object.entries(EXTRAS).map(([k, x]) => [k, state.p.includes(x.at)])),
  };
  document.querySelectorAll("[data-when]").forEach((el) => { el.hidden = !show[el.dataset.when]; });
  if (!money) drawForm(n, s);

  const spanText = tripSpanLabel(state), noDate = missingDates(state);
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
    set("tc-state", `${noDate.length ? `<strong class="tc-lack">Chưa chọn ${noDate.join(", ")}</strong>` : ""}${lacks ? `<strong class="tc-lack">${lacks}</strong>` : ""}${b.missing ? `Còn ${b.missing} khoản chưa cộng` : "Các khoản chính đã có số"}`);
    set("tc-bar-sum", `<span class="tc-min">${least}</span><i>${short(b.sum)} triệu</i>`);
    set("tc-bar-each", noDate.length ? `Chưa chọn ${noDate.join(", ")}` : lacks || each);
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
  // Trang này tính tối đa 12 người lớn; đông hơn thì chỉ sang trang soạn phiếu hỏi giá
  $("tc-group").hidden = state.n < MAX_ADULTS;
  $("tc-group-link").href = `./di-doan.html?v=da-lat&n=${state.n}&k=${state.k}${state.ngay ? `&ngay=${state.ngay}` : ""}${state.ngayve ? `&ve=${state.ngayve}` : ""}`;
  drawKids();

  const days = tripDays(state), nights = tripNights(state);
  const dt = effectiveDayType(state);
  const validStart = isValidIsoDate(state.ngay);
  const holiday = validStart && nights >= 0 && nights <= MAX_NIGHTS && dt.autoWhy;
  const validEnd = isValidIsoDate(state.ngayve), night = state.x === "dem", board = travelDays({ ...state, ngayve: validEnd ? state.ngayve : state.ngay }).go;
  const gone = night && validStart && board && board.iso < today();
  set("tc-ngay-note", !validStart ? "Bắt buộc chọn" : gone ? "Xe đêm cho ngày này đã chạy tối qua, chọn ngày khác hoặc đi xe sáng"
    : `${dateName(state)}${holiday ? ` (${holiday})` : ""}${night && board ? `, lên xe ${board.text}` : ""}`);
  set("tc-ngay-ve-note", validEnd ? (validStart && nights >= 0 && nights <= MAX_NIGHTS ? dateName(state, days - 1) : "") : "Bắt buộc chọn");
  $("tc-ngay").closest(".tc-date").classList.toggle("is-need", !validStart || !!gone);
  $("tc-ngay-ve").closest(".tc-date").classList.toggle("is-need", !validEnd);
  const ngayVeInput = $("tc-ngay-ve");
  if (ngayVeInput) {
    ngayVeInput.min = validStart ? state.ngay : today();
    if (validStart) ngayVeInput.max = maxEndDate(state.ngay);
    else ngayVeInput.removeAttribute("max");
  }

  const dtNote = $("tc-daytype-note");
  if (dtNote) {
    // Ngày đã chọn thì nút bên trên tự sáng đúng loại, chỉ nhắc khi khách chọn khác với lịch
    dtNote.hidden = !(validStart && dt.isOverride);
    dtNote.innerHTML = dtNote.hidden ? "" : `Ngày bạn chọn là ${esc((dt.autoWhy || WHEN[dt.autoG].name).replace(/^(Ngày|Cuối|Lễ)/, (x) => x.toLowerCase()))}. <button type="button" class="link-btn" data-sync-daytype>Tính theo ngày đó</button>`;
  }

  Object.keys(STAYS).forEach((k) => {
    const r = roomOf(state, k);
    const roomEl = document.querySelector(`[data-room="${k}"]`);
    const roomsEl = document.querySelector(`[data-rooms="${k}"]`);
    if (roomEl) roomEl.textContent = `${vnd(r.cost)}đ/đêm`;
    if (roomsEl) roomsEl.textContent = r.text;
  });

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

  set("tc-gp-note", `${curRoom.roomsCount} ${esc(curRoom.unitName || "phòng")}, đủ ${curRoom.capacity} khách${nights > 1 ? `, trang tự nhân ${nights} đêm` : ""}`);
  const okhuSel = document.querySelector('select[name="okhu"]');
  if (okhuSel) okhuSel.value = state.okhu;
  const ciSel = document.querySelector('select[name="ci"]');
  if (ciSel) ciSel.value = String(state.ci);
  const coSel = document.querySelector('select[name="co"]');
  if (coSel) coSel.value = String(state.co);
  const osucInput = $("tc-osuc");
  if (osucInput) osucInput.placeholder = `${(hasOwn(STAYS, state.o) && STAYS[state.o].unitCap) || 2} khách`;

  const carRec = recommendedCar(n);
  const perDay = (c) => {
    const count = carsFor(state, c), day = CARS[c].day;
    return `${count} xe, ${day ? `${brief(day.map((v) => v * count))}/ngày` : "chưa có giá"}`;
  };
  document.querySelector('[data-ride="may"]').textContent = `${range(rideDay(state, RIDES.may))}/ngày, ${RIDES.may.need}`;
  document.querySelector('[data-ride="oto"]').textContent = state.d === "oto" ? "" : carRec.size === 4
    ? `${range(CARS[4].day)}/ngày`
    : `${carRec.count} xe ${carRec.size} chỗ`;
  document.querySelector('[data-ride="khong"]').textContent = RIDES.khong.line;
  document.querySelectorAll("[data-car]").forEach((el) => { el.textContent = perDay(el.dataset.car); });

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
    flyNote.hidden = here;
    if (!fly) {
      const hint = wayHint(state);
      flyNote.innerHTML = here ? "" : `${hint?.x === "bay" ? "" : `Thường tới Đà Lạt cỡ ${state.x === "dem" ? `${WHEN[state.g].bus} sáng` : about(hrs.auto[0])}. `}${hint ? `${esc(hint.text)}${hint.x ? ` <button type="button" class="chip" data-way="${hint.x}">Đổi sang ${MODES[hint.x].name.toLowerCase()}</button>` : ""}` : ""}`;
    }
    else {
      flyNote.textContent = `Về phố cỡ ${about(hrs.cityArrive)} (+${lasts(hrs.landBuf)}); ngày về rời phố cỡ ${about(hrs.cityLeave)} (chừa ${lasts(hrs.depBuf)}).`;
    }
  }
  document.querySelector('select[name="tu"]').value = state.tu;
  const hcm = state.tu === "hcm" && state.x !== "bay";
  $("tc-vd").placeholder = hcm ? vnd(BUS.price) : "chưa có";
  set("tc-fare", state.x === "bay"
    ? `Nhập vé máy bay từ ${esc(originName(state))}.`
    : hcm
      ? `Chiều đi lấy giá ${srcHtml("futa", "Phương Trang")}.`
      : `Nhập giá xe khách từ ${esc(originName(state))}.`);
  const trip = travelDays(state);
  set("tc-vd-day", esc(trip.go?.text || ""));
  set("tc-ve-day", esc(trip.back?.text || ""));
  set("tc-count", state.p.length ? `${state.p.length} nơi${state.m.length ? ` · ${state.m.length} ★` : ""}` : "0 nơi");
  set("tc-note", NOTE[state.g]);
  set("tc-loose", LOOSE[state.g]);

  // Tóm tắt gọn khi gập bước trên điện thoại
  set("tc-fold-1", `${missingDates(state).length ? "Chưa đủ ngày" : esc(tripSpanLabel(state))} · ${n} khách`);
  set("tc-fold-2", `${esc(MODES[state.x].name)}${state.x !== "rieng" ? ` · ${esc(RIDES[state.d].name.split(",")[0].toLowerCase())}` : ""}`);
  set("tc-fold-3", nights > 0 ? esc(s.name) : "Đi về trong ngày");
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
  const sheet = root.querySelector("#tc-sheet"), toast = document.createElement("p");
  // Để ngoài <main>: main có hiệu ứng chuyển trang nên thanh bám đáy đặt bên trong sẽ bị trôi
  $("tc-toast")?.remove();
  Object.assign(toast, { id: "tc-toast", className: "tc-toast no-print", lang: "vi" });
  toast.setAttribute("role", "status");
  document.body.append(toast);
  // Đổi lịch xong thì báo ngay đáy màn hình kèm nút hoàn tác, bấm nhầm khỏi phải làm lại
  let undo = null, toastEnd = 0;
  const kept = () => ({ p: [...state.p], m: [...state.m], xep: state.xep });
  const hush = () => { undo = null; toast.classList.remove("is-on"); };
  const notice = (text, before = null) => {
    undo = before;
    toast.innerHTML = `<span>${esc(text)}</span>${before ? '<button type="button" data-undo>Hoàn tác</button>' : ""}`;
    toast.classList.add("is-on");
    clearTimeout(toastEnd);
    toastEnd = setTimeout(hush, before ? 9000 : 3000);
  };
  toast.addEventListener("click", (e) => {
    if (!e.target.closest("[data-undo]") || !undo) return;
    Object.assign(state, undo);
    syncForm(form);
    changed();
    notice("Đã trả lại như cũ.");
  });
  const changed = (opts) => { hush(); update(opts); keepChoices(); $("tc-again")?.remove(); };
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
      const val = /^\d+$/.test(el.value) ? Number(el.value) : el.value, oldFare = fareOf();
      state[el.name] = val;
      if (el.name === "g") {
        if (isValidIsoDate(state.ngay)) {
          const autoG = kindOf(state.ngay, state.ngayve).g;
          state.gm = val !== autoG ? 1 : 0;
        } else {
          state.gm = 0;
        }
      }
      if (el.name === "x" || el.name === "tu") newWay(oldFare);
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

  /** Vẽ lại lịch mà chỗ vừa bấm vẫn đứng yên trên màn hình, khách khỏi kéo đi tìm */
  const redraw = (sel, act) => {
    const before = root.querySelector(sel)?.getBoundingClientRect().top;
    act();
    const anchor = root.querySelector(sel);
    if (before === undefined || !anchor) return;
    const align = () => {
      if (!anchor.isConnected) return;
      const dy = anchor.getBoundingClientRect().top - before;
      if (Math.abs(dy) > 1) window.scrollBy({ top: dy, behavior: "instant" });
    };
    align();
    // Lượt cuộn cũ có thể còn dịch trang ở khung hình kế tiếp sau khi đổi buổi.
    requestAnimationFrame(align);
  };

  /** Vé đang tính là vé gì, từ đâu */
  const fareOf = () => `${state.x === "bay" ? "bay" : "xe"}-${state.tu}`;
  /** Đổi cách đi hay nơi xuất phát thì giờ tới, giờ về tính lại; khác loại vé thì bỏ giá đã nhập, vì đó là giá của chuyến cũ */
  function newWay(oldFare) {
    state.den = 0; state.di = 0;
    if (fareOf() === oldFare) return;
    state.vd = 0; state.ve = 0;
    delete state.sua.way;
    ["way-vd", "way-ve", "way-sb"].forEach((id) => delete state.dong[id]);
  }

  root.addEventListener("click", (e) => {
    const hit = (sel) => e.target.closest(sel);
    const step = hit("[data-step]"), drop = hit("[data-drop]"), fix = hit("[data-fix]"), star = hit("[data-star]"), jump = hit("[data-jump]");
    const presetBtn = hit("[data-preset]"), fixCarBtn = hit("[data-fix-car]"), fixRoomsBtn = hit("[data-fix-rooms]"), fixTripBtn = hit("[data-fix-trip]"), wayBtn = hit("[data-way]");
    const openDraftBtn = hit("[data-open-draft]"), delDraftBtn = hit("[data-del-draft]"), addPlaceBtn = hit("[data-add-place]");
    const anchorHit = hit('a[href^="#"]');

    if (anchorHit && !jump) {
      const target = $(anchorHit.getAttribute("href").slice(1));
      if (target) {
        const det = target.tagName === "DETAILS" ? target : target.closest("details");
        if (det && !det.open) det.open = true;
      }
    }
    if (addPlaceBtn) {
      // Một lượt bấm mới chấm dứt cuộn tới buổi vừa đổi trước khi đo và vẽ lại lịch.
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      const id = addPlaceBtn.dataset.addPlace, slot = Number(addPlaceBtn.dataset.to), next = hasOwn(PLACES, id) && putInto(state, plan, id, slot);
      if (next) {
        const before = kept();
        redraw(`[data-slot="${slot}"]`, () => { Object.assign(state, next); syncForm(form); changed(); });
        root.querySelector(`[data-swap="${id}"]`)?.focus({ preventScroll: true });
        notice(`Đã thêm ${nameOf(id)}.`, before);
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
      state.d = "oto";
      state.c = Number(fixCarBtn.dataset.fixCar);
      syncForm(form);
      changed();
    }
    if (wayBtn) {
      const oldFare = fareOf();
      state.x = wayBtn.dataset.way;
      newWay(oldFare);
      syncForm(form);
      changed();
      root.querySelector('input[name="x"]:checked')?.focus({ preventScroll: true });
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
    const swap = hit("[data-swap]"), pick = hit("[data-pick]"), out = hit("[data-out]");
    if (swap) {
      sheet.dataset.id = swap.dataset.swap;
      sheet.innerHTML = sheetHtml(swap.dataset.swap);
      hydrateImages(sheet);
      sheet.showModal();
    }
    if (pick) {
      const id = sheet.dataset.id, key = id === "truclam" && paired(state.p) ? "cap-treo-da-lat" : id;
      const { slot, other, xep } = slotChoices(plan, key).find((x) => x.slot === Number(pick.dataset.pick)), before = kept();
      sheet.close();
      state.xep = xep;
      changed();
      const row = root.querySelector(`[data-at="${id}"]`);
      row?.classList.add("is-new");
      row?.scrollIntoView({ block: "center" });
      row?.querySelector("button")?.focus({ preventScroll: true });
      notice(other ? `Đã đổi chỗ với ${nameOf(other)}.` : `Đã chuyển sang ${slotName(slot)}.`, before);
    }
    if (out) {
      const id = out.dataset.out, before = kept(), day = `[data-day="${root.querySelector(`[data-at="${id}"]`).closest(".tc-day").dataset.day}"]`;
      if (sheet.open) sheet.close();
      redraw(day, () => { Object.assign(state, dropped(state, plan, id)); syncForm(form); changed(); });
      root.querySelector(`${day} [data-swap], ${day} [data-add-place]`)?.focus({ preventScroll: true });
      notice(`Đã bỏ ${nameOf(id)}.`, before);
    }
    if (hit("[data-sheet-close]") || e.target === sheet) sheet.close();
    const rowsBtn = hit("[data-edit-rows]");
    if (rowsBtn) {
      rowEdit.add(rowsBtn.dataset.editRows);
      const line = rowsBtn.closest(".tc-line");
      line.classList.add("is-editing");
      line.querySelector(".tc-row-edit input")?.focus({ preventScroll: true });
    }
    if (hit("[data-auto]")) { state.xep = ""; changed(); root.querySelector("[data-swap]")?.focus({ preventScroll: true }); }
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
    if (hit("#tc-print")) window.print();
    if (hit("#tc-share")) {
      const shareUrl = `${location.origin}${location.pathname}?${toQuery(state)}`;
      if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share({ title: document.title, url: shareUrl }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).then(() => say("Đã chép link chia sẻ."), () => say("Chưa chép được, hãy chép từ thanh địa chỉ."));
      else say("Chép link trên thanh địa chỉ rồi gửi nhé.");
    }
    if (hit("#tc-copy-summary") && lastDossier && lastDossier.status === "local_draft_ready") {
      const text = dossierToText(lastDossier);
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => say("Đã chép tóm tắt hồ sơ.", "tc-dossier-said"), () => say("Không chép được, hãy dùng In hoặc Tải JSON.", "tc-dossier-said"));
      else say("Trình duyệt không hỗ trợ chép tự động.", "tc-dossier-said");
    }
    if (hit("#tc-export-json") && lastDossier && lastDossier.status === "local_draft_ready") {
      const blob = new Blob([JSON.stringify(lastDossier, null, 2)], { type: "application/json;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `daoviet-hoso-${lastDossier.trip.destinationId}-${today()}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      say("Đã tải tệp JSON.", "tc-dossier-said");
    }
    if (hit("#tc-save-draft") && lastDossier && lastDossier.status === "local_draft_ready") {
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
      placeFilterGroup = "all";
      placeFilterPrice = "all";
      placeSearch = "";
      openLines.clear();
      rowEdit.clear();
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
