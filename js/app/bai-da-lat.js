// Dạo Việt — Trang "Đà Lạt 2 ngày 1 đêm hết bao nhiêu" (chỉ có tiếng Việt): khách chọn ngày, người đi, cách đi, chỗ ngủ, nơi ghé; tiền và lịch tự tính lại.
// Tệp này chỉ vẽ trang và nghe khách bấm. Giá nằm trong gia-da-lat.js, phần tính nằm trong tinh-chuyen.js.
import { esc, googleMapsDirUrl, hero, loadCoreData, placeById, regionById, thumb } from "./data.js";
import { creditsBlockHtml, hydrateImages, icon, imgHtml, initShell, setTheme, showLoadError, wireCreditsBlock } from "./shell.js";
import { langStore, tripStore } from "./store.js";
import { addBaseMap, fitPins } from "./basemap.js";
import { BASE, CARS, CHECKED, EXTRAS, PACES, PLACES, RIDES, SRC, STAYS, WHEN } from "./gia-da-lat.js";
import {
  ARRIVE, LEAVE, MODES, MONEY_MAX, about, at, bill, carsFor, clock, dateName, explain, freshState, fromQuery, hasChoices, hours, kindOf, lasts,
  moved, nameOf, oddMoney, paired, people, priceOf, range, rideDay, roomOf, schedule, short, stayOf, toQuery, vnd,
} from "./tinh-chuyen.js";

const DAY_COLORS = ["#b3261e", "#0f766e"];
const FIRST_SHOWN = 12;

const PIC = {
  bus: '<path d="M6.4 4h11.2c.8 0 1.4.6 1.4 1.4V17H5V5.4C5 4.6 5.6 4 6.4 4ZM5 11h14M7.6 17v2.6M16.4 17v2.6M8.4 14h.01M15.6 14h.01"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>',
  moon: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2Z"/>',
  car: '<path d="M3 16v-3.6l2.2-1L7.4 7h8l3 4.2 2.6 1V16h-2M8.6 16h6.2M3 16h1.4M7 11.2h10.6"/><circle cx="6.5" cy="16.4" r="2"/><circle cx="17" cy="16.4" r="2"/>',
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

/** Khoảng giá từ một triệu trở lên viết gọn cho vừa thẻ, số đầy đủ nằm ở từng dòng bên trong */
const brief = ([lo, hi]) => (lo !== hi && hi >= 1e6 ? `${short([lo, hi])} triệu` : range([lo, hi]));
const srcHtml = (key, name = SRC[key][0]) => `<a href="${esc(SRC[key][1])}" target="_blank" rel="noreferrer">${esc(name)}</a>`;

/* ---------- Lựa chọn của khách: nằm trên thanh địa chỉ để gửi link, và nhớ trên máy cho lần sau ---------- */
let state = freshState(), resumed = false, editing = false, plan = null;

function readChoices() {
  const q = new URLSearchParams(location.search);
  resumed = !hasChoices(q) && !!tripStore.get();
  state = fromQuery(resumed ? new URLSearchParams(tripStore.get()) : q);
}
function keepChoices() {
  history.replaceState(null, "", `?${toQuery(state, new URLSearchParams(location.search))}`);
  tripStore.set(String(toQuery(state)));
}

/* ---------- Vẽ trang ---------- */
const priceTag = (id) => { const x = priceOf(state, id); return x.free ? (id === "ca-phe-tung" ? "Trả tiền nước" : "Miễn phí") : x.adult ? `${vnd(x.adult)}đ` : "Chưa rõ giá"; };
const option = (name, value, body, cls = "") => `<label class="tc-opt ${cls}"><input type="radio" name="${name}" value="${value}"${String(state[name]) === String(value) ? " checked" : ""}><span class="tc-opt__box">${body}</span></label>`;
const moneyBox = (key, id, label = "") => `<span class="tc-money"><input id="${id}" data-money="${key}" inputmode="numeric" placeholder="chưa có"${label ? ` aria-label="${esc(label)}"` : ""}> đ</span>`;
const stepper = (key, name, sub) => `
  <div class="tc-step" role="group" aria-label="${name}">
    <span><strong>${name}</strong><small>${sub}</small></span>
    <button type="button" data-step="${key}" data-by="-1" aria-label="Bớt một ${name.toLowerCase()}">−</button>
    <output id="tc-${key}">${state[key]}</output>
    <button type="button" data-step="${key}" data-by="1" aria-label="Thêm một ${name.toLowerCase()}">+</button>
  </div>`;

const ONLY_VI = {
  en: "This page is available in Vietnamese only.", zh: "本页仅提供越南语版本。",
  ko: "이 페이지는 베트남어로만 제공됩니다.", ja: "このページはベトナム語のみです。",
};
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

function pageHtml(lang) {
  const rule = (s) => [`Nhận phòng ${clock(s.inAt)}`, `Trả phòng ${clock(s.outAt)}`];
  return `
  <article lang="vi">
    <section class="page-head tc-head on-dark">
      ${imgHtml(hero("tuyenlam"), "", { cls: "tc-head__pic", eager: true })}
      <div class="wrap">
        <h1 class="page-title">Đà Lạt <span>2 ngày 1 đêm</span> <span>hết bao nhiêu</span></h1>
        <p class="tc-head__sub">Chọn ngày, người đi, chỗ ngủ và nơi muốn ghé. Tiền và lịch đi tự tính lại theo bạn.</p>
        ${ONLY_VI[lang] ? `<p class="tc-head__sub" lang="${lang}">${esc(ONLY_VI[lang])}</p>` : ""}
      </div>
    </section>
    <div class="wrap tc">
      <form class="tc-main no-print" id="tc-form" autocomplete="off">
        ${resumed ? '<p class="tc-again" id="tc-again">Trang đang giữ các lựa chọn lần trước của bạn. <button type="button" class="link-btn" data-reset>Làm lại từ đầu</button></p>' : ""}
        <section>
          <h2 class="font-display">Đi ngày nào, mấy người</h2>
          <div class="tc-date"><label for="tc-ngay"><strong>Ngày đi</strong><small id="tc-ngay-note"></small></label><input type="date" id="tc-ngay" name="ngay" min="${today()}" value="${state.ngay}"></div>
          <fieldset><legend class="sr-only">Ngày thường, cuối tuần hay lễ Tết</legend>
            <div class="tc-row tc-row--3 tc-row--when">${Object.entries(WHEN).map(([k, w]) => option("g", k, `<strong>${w.name}</strong><small>${w.line}</small>`)).join("")}</div>
          </fieldset>
          <div class="tc-steps">${stepper("n", "Người lớn", "từ 8 tuổi")}${stepper("k", "Trẻ em", "cỡ 7 tuổi trở xuống")}</div>
          <p class="tc-tip tc-hide" data-when="be">Nơi bán vé đo chiều cao bé chứ không hỏi tuổi. Bé dưới 1m phần lớn được miễn vé, giá trẻ em tính tới 1m2 hoặc 1m4 tùy nơi: ${srcHtml("tre")}.</p>
        </section>

        <section>
          <h2 class="font-display">Đi bằng gì</h2>
          <fieldset><legend class="sr-only">Cách tới Đà Lạt</legend>
            <div class="tc-row tc-row--5">${Object.entries(MODES).map(([k, a]) => option("x", k, `${pic({ dem: "moon", sang: "sun", rieng: "car", bay: "plane", san: "pin" }[k], 26)}<strong>${a.name}</strong><small>${a.line}</small>`)).join("")}</div>
          </fieldset>
          <div class="tc-times">
            <label class="tc-hide" data-when="xa"><span>Đi từ</span><select name="tu"><option value="hcm">TP.HCM</option><option value="khac">Nơi khác</option></select></label>
            <label><span id="tc-den-name"></span><select name="den"></select></label>
            <label><span id="tc-di-name"></span><select name="di"></select></label>
          </div>
          <div class="tc-hide" data-when="ve"><div class="tc-fill">
            <p><strong>Giá vé một người</strong><small id="tc-fare"></small></p>
            <label class="tc-fare">Đi ${moneyBox("vd", "tc-vd")}</label>
            <label class="tc-fare">Về ${moneyBox("ve", "tc-ve")}</label>
            <p class="tc-odd" id="tc-odd-ve" role="status"></p>
          </div></div>
          <fieldset class="tc-hide" data-when="pho"><legend>Đi lại trong phố</legend>
            <div class="tc-row tc-row--3 tc-row--slim">${Object.entries(RIDES).map(([k, r]) => option("d", k, `${pic({ may: "bike", oto: "car", khong: "key" }[k], 22)}<strong>${r.name}</strong><small data-ride="${k}"></small>`)).join("")}</div>
            <div class="tc-row tc-row--3 tc-row--slim tc-hide" data-when="oto">${Object.keys(CARS).map((k) => option("c", k, `<strong>Xe ${k} chỗ</strong><small data-car="${k}"></small>`, "tc-opt--plain")).join("")}</div>
          </fieldset>
        </section>

        <section>
          <h2 class="font-display">Ngủ ở đâu</h2>
          <fieldset><legend class="sr-only">Chỗ ngủ</legend>
            <div class="tc-row tc-row--2">
              ${Object.entries(STAYS).map(([k, s]) => option("o", k, `
                <span class="tc-stay"><strong>${s.name}</strong><b data-room="${k}"></b></span>
                <small>${s.where}</small><small data-rooms="${k}"></small>
                <span class="tc-tags">${s.early === null ? `<i>Giờ nhận phòng: gọi ${s.ask}</i>` : [...rule(s), s.bag].map((x) => `<i>${x}</i>`).join("")}</span>`, "tc-opt--stay")).join("")}
              ${option("o", "khac", `<span class="tc-stay"><strong>Chỗ khác</strong></span><small>Homestay, nhà người quen, khách sạn bạn đã ngắm</small>`, "tc-opt--stay")}
            </div>
          </fieldset>
          <div class="tc-hide" data-when="khac"><div class="tc-fill">
            <p><label for="tc-gp"><strong>Tiền phòng một đêm, cả nhóm</strong></label></p>
            ${moneyBox("gp", "tc-gp")}
            <p class="tc-odd" id="tc-odd-gp" role="status"></p>
          </div></div>
          <fieldset class="tc-hide" data-when="som"><legend>Tới sớm, phòng chưa mở thì</legend>
            <div class="tc-row tc-row--2 tc-row--slim">
              ${option("s", "gui", `${pic("bag", 22)}<strong>Gửi đồ, đi chơi luôn</strong><small>Không tốn thêm</small>`)}
              ${option("s", "som", `${pic("bed", 22)}<strong>Vào phòng sớm ngủ bù</strong><small id="tc-early"></small>`)}
            </div>
            <p class="tc-tip">Khách sạn thường nhận phòng từ 13:00 hoặc 14:00. Vào trước 6 giờ sáng là tính nguyên một đêm, nên đừng lấy chuyến tới lúc 3 giờ. Xem quy định của ${srcHtml("laritaRule", "LaRita")} và ${srcHtml("minhchien", "Minh Chiến")}.</p>
          </fieldset>
        </section>

        <section>
          <h2 class="font-display">Muốn ghé những đâu <span class="tc-count" id="tc-count"></span></h2>
          <fieldset><legend class="sr-only">Đi nhanh hay chậm</legend>
            <div class="tc-row tc-row--3 tc-row--when">${Object.entries(PACES).map(([k, x]) => option("nd", k, `<strong>${x.name}</strong><small>${x.line}</small>`)).join("")}</div>
          </fieldset>
          <p class="tc-tip">Bấm ${pic("star", 15)} ở nơi nhất định phải ghé, trang sẽ xếp nơi đó trước.</p>
          <div class="tc-places" id="tc-places">
            ${Object.keys(PLACES).map((id, i) => `
            <div class="tc-cell"${i >= FIRST_SHOWN && !state.p.includes(id) ? " data-more" : ""}>
              <label class="tc-place"><input type="checkbox" name="p" value="${id}"${state.p.includes(id) ? " checked" : ""}>
                <span class="tc-place__box">${imgHtml(thumb(id), "", { style: "width:100%;height:100%;" })}<span class="tc-place__tick" aria-hidden="true">✓</span>
                <span class="tc-place__text"><strong>${esc(nameOf(id))}</strong><small data-price="${id}"></small></span></span></label>
              ${PLACES[id].night ? "" : `<button type="button" class="tc-star" data-star="${id}" aria-label="Nhất định ghé ${esc(nameOf(id))}" title="Nhất định ghé">${pic("star", 19)}</button>`}
            </div>`).join("")}
          </div>
          <button type="button" class="btn btn-sm tc-more" id="tc-more">Xem thêm nơi khác</button>
          <div class="tc-extras">${Object.entries(EXTRAS).map(([k, x]) => `<label class="tc-hide tc-extra" data-when="${k}"><input type="checkbox" name="t" value="${k}"${state.t.includes(k) ? " checked" : ""}> <span><strong>${x.name}</strong> ${vnd(x.adult)}đ một người, ${x.note}</span></label>`).join("")}</div>
        </section>
      </form>

      <aside class="tc-bill" id="tong-tien">
        <div class="tc-bill__top on-dark">
          <p id="tc-who"></p>
          <p class="tc-bill__sum font-display"><span class="tc-min" id="tc-min"></span><b id="tc-sum"></b> triệu</p>
          <p id="tc-each"></p>
          <p id="tc-state"></p>
        </div>
        <div id="tc-lines"></div>
        <div class="tc-blank"><strong>Chưa cộng</strong><small>Biết giá thì điền tiền của cả nhóm, trang cộng luôn.</small><ul id="tc-blank"></ul></div>
        <div class="tc-budget"><label for="tc-ns"><strong>Cả nhóm định chi</strong></label>${moneyBox("ns", "tc-ns")}<p id="tc-ns-say" role="status"></p></div>
        <p class="tc-bill__note">Giá tham khảo, xem ngày ${CHECKED}. <span id="tc-note"></span></p>
      </aside>

      <section class="tc-plan">
        <h2 class="font-display">Hai ngày của bạn</h2>
        <p class="tc-tip" id="tc-loose"></p>
        <div class="tc-tools no-print">
          <button type="button" class="btn btn-sm" id="tc-edit" aria-pressed="false">Đổi thứ tự</button>
          <button type="button" class="btn btn-sm" id="tc-share">Gửi cho bạn đi cùng</button>
          <button type="button" class="btn btn-sm" id="tc-print">${icon("print", 15)} In, lưu PDF</button>
          <button type="button" class="btn btn-sm" data-reset>Làm lại từ đầu</button>
          <span id="tc-said" role="status"></span>
        </div>
        <div id="tc-mine"></div>
        <div id="tc-left"></div>
        <div class="tc-days" id="tc-days"></div>
        <div class="mini-map tc-map no-print" id="tc-map" role="region" aria-label="Bản đồ các nơi đã chọn"></div>
        <p class="tc-links no-print"><a class="btn" href="./chuyen-di.html?r=da-lat">Xem các lịch trình Đà Lạt khác</a> <a class="btn" href="./vung-dat.html?r=da-lat">Trang Đà Lạt</a></p>
      </section>
    </div>
    ${creditsBlockHtml()}
  </article>`;
}

const openLines = new Set();
const $ = (id) => document.getElementById(id);
const set = (id, html) => { const el = $(id); if (el) el.innerHTML = html; };

/* ---------- Bảng tiền ---------- */
const LINE_ICON = { way: () => (state.x === "bay" ? "plane" : "bus"), bed: () => "bed", ride: () => (state.d === "may" ? "bike" : "car"), ticket: () => "ticket", eat: () => "eat" };
const lineSum = (g) => (g.own ? `${range(g.sum)}<small>bạn nhập</small>` : brief(g.sum));
const lineHtml = (g) => `
  <details class="tc-line${g.own ? " is-own" : ""}" data-line="${g.key}"${openLines.has(g.key) ? " open" : ""}>
    <summary>${pic(LINE_ICON[g.key]())}<span>${g.name}</span><b>${lineSum(g)}</b></summary>
    <ul>${g.rows.map((r) => `<li><span>${esc(r.name)}<small>${esc(r.how)}${r.src ? `<br>${srcHtml(r.src)}, ${CHECKED}` : ""}</small></span><b>${range(r.sum)}</b></li>`).join("")}</ul>
    <div class="tc-own no-print"><label for="tc-own-${g.key}">Bạn trả khác? Nhập cả mục</label>${moneyBox(`sua.${g.key}`, `tc-own-${g.key}`)}<p class="tc-odd" role="status">${esc(oddMoney(state, g.was, g.own))}</p></div>
  </details>`;

/** Vẽ lại các dòng tiền. Dòng khách đang gõ thì chỉ đổi số, để không mất con trỏ. */
function drawBill(b) {
  const box = $("tc-lines"), busy = document.activeElement;
  const keys = b.groups.map((g) => g.key);
  [...box.children].forEach((el) => { if (!keys.includes(el.dataset.line)) el.remove(); });
  let next = box.firstElementChild;
  b.groups.forEach((g) => {
    let el = box.querySelector(`[data-line="${g.key}"]`);
    if (el && el.contains(busy) && busy.matches("input")) {
      el.classList.toggle("is-own", !!g.own);
      el.querySelector("summary b").innerHTML = lineSum(g);
      el.querySelector(".tc-odd").textContent = oddMoney(state, g.was, g.own);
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

  const list = $("tc-blank"), sig = JSON.stringify(b.blanks.map((x) => [x.key, x.field, x.text]));
  if (list.dataset.sig !== sig) {
    list.dataset.sig = sig;
    list.innerHTML = b.blanks.map((x) => (x.field
      ? `<li><a href="#tc-${x.field}" data-jump="tc-${x.field}">${esc(x.text)}</a><span>nhập ở trên</span></li>`
      : `<li><label for="tc-them-${x.key}">${esc(x.text)}</label>${moneyBox(`them.${x.key}`, `tc-them-${x.key}`)}</li>`)).join("");
  }
  fillMoney();
  const [lo, hi] = b.sum, ns = state.ns, more = b.missing ? `, chưa kể ${b.missing} khoản chưa cộng` : "";
  set("tc-ns-say", !ns ? "" : ns >= hi ? `Còn dư ${short([ns - hi, ns - lo])} triệu${more}.` : ns < lo ? `Vượt ${short([lo - ns, hi - ns])} triệu${more}.` : `Vừa đủ nếu chi mức thấp, mức cao thì vượt ${short([hi - ns, hi - ns])} triệu${more}.`);
}
const moneyAt = (key) => { const [a, b] = key.split("."); return b ? state[a][b] || 0 : state[a]; };
function fillMoney() {
  document.querySelectorAll("[data-money]").forEach((el) => { if (el !== document.activeElement) el.value = moneyAt(el.dataset.money) ? vnd(moneyAt(el.dataset.money)) : ""; });
}

/* ---------- Lịch hai ngày ---------- */
function rowHtml(e, n, last) {
  if (!e.id) return `<li class="tc-do">${pic(e.k, 20)}<p><strong>${esc(e.text)}</strong>${e.note ? `<small>${esc(e.note)}</small>` : ""}</p></li>`;
  const arrow = (by, say, off) => `<button type="button" data-move="${e.id}" data-by="${by}" aria-label="Dời ${esc(nameOf(e.id))} ${say}"${off ? " disabled" : ""}>${by < 0 ? "↑" : "↓"}</button>`;
  return `<li class="tc-go"><a href="./dia-danh.html?id=${e.id}">${imgHtml(thumb(e.id), "", { style: "width:100%;height:100%;" })}<b>${n}</b></a>
    <p><strong><a href="./dia-danh.html?id=${e.id}">${esc(nameOf(e.id))}</a>${e.must ? ` <span class="tc-must" title="Nhất định ghé">${pic("star", 14)}</span>` : ""}</strong><small>${esc(e.note)}</small></p>
    ${editing && e.move ? `<span class="tc-move">${arrow(-1, "lên trước", e.id === last[0])}${arrow(1, "ra sau", e.id === last[1])}</span>` : ""}</li>`;
}

const LOAD = { play: "chơi", go: "đi lại", wait: "xếp hàng", meal: "ăn trưa", free: "dư" };
/** Thanh chia thời gian của một buổi */
function loadHtml(load, over) {
  const parts = Object.keys(LOAD).filter((k) => load[k] >= (k === "free" ? 15 : 10));
  return `<div class="tc-load"><div aria-hidden="true">${parts.map((k) => `<i class="is-${k}" style="flex-grow:${load[k]}"></i>`).join("")}</div>
    <p>${parts.map((k) => `<span class="is-${k}" data-min="${load[k]}">${LOAD[k]} ${lasts(load[k])}</span>`).join(" ")}${over || load.free >= 15 ? "" : "<span>khá sít giờ</span>"}</p>
    ${over ? `<p class="tc-over">Quá giờ chừng ${lasts(over)}, dời hoặc bỏ bớt một nơi.</p>` : ""}</div>`;
}
const LOOSE = {
  thuong: "Giờ chỉ là cỡ chừng. Đi lại đã tính lúc lấy xe, gửi xe.",
  cuoi: "Giờ chỉ là cỡ chừng, đã cộng thêm kẹt xe và xếp hàng cuối tuần. Phần cộng thêm là ước tính của Dạo Việt.",
  le: "Ngày lễ khó nói trước. Lịch đã nới nhiều cho kẹt xe và xếp hàng, theo ước tính của Dạo Việt, mà vẫn có thể trễ hơn.",
};
const NOTE = {
  thuong: "", cuoi: "Cuối tuần phòng có thể cao hơn.",
  le: "Ngày lễ mới có giá riêng của xe máy, Thác Prenn và Thung lũng Tình Yêu, nên thực tế sẽ cao hơn tổng này.",
};

function drawPlan() {
  const { days, left, mine, lists } = plan, order = lists.flat(), ends = [lists[0][0], lists.at(-1).at(-1)];
  set("tc-days", days.map((d, di) => {
    let i = 0;
    const ids = d.flatMap((part) => part.rows).filter((e) => e.id && !(e.id === "truclam" && paired(state.p))).map((e) => e.id);
    return `<section class="tc-day" style="--day:${DAY_COLORS[di]};"><h3 class="font-display">Ngày ${di + 1}${state.ngay ? ` <small>${dateName(state, di)}</small>` : ""}</h3>
      ${ids.length ? `<a class="tc-gmap no-print" href="${esc(googleMapsDirUrl(ids.map(placeById)))}" target="_blank" rel="noreferrer">${pic("pin", 15)} Chỉ đường Google Maps</a>` : ""}
      ${d.map((part) => `<div class="tc-part"><h4>${part.name}${part.when ? ` <small>${part.when}</small>` : ""}</h4>${part.load ? loadHtml(part.load, part.over) : ""}<ol>${part.rows.map((e) => rowHtml(e, e.id ? ++i : 0, ends)).join("")}</ol></div>`).join("")}</section>`;
  }).join(""));
  hydrateImages($("tc-days"));
  $("tc-edit").setAttribute("aria-pressed", String(editing));
  $("tc-edit").textContent = editing ? "Xong" : "Đổi thứ tự";
  $("tc-edit").hidden = order.length < 2 && !editing;
  set("tc-mine", mine ? '<p class="tc-mine">Lịch đang theo thứ tự bạn xếp. <button type="button" class="link-btn" data-auto>Để trang xếp lại</button></p>' : editing ? '<p class="tc-mine">Bấm mũi tên để dời một nơi lên hoặc xuống, hết buổi này thì sang buổi kế.</p>' : "");
  drawLeft(left);
  drawMap(days);
}

/* Nơi không kịp: hiện tên ngay, lý do và cách gỡ tính sau từng nơi một để trang không khựng */
let turn = 0;
const fixes = new Map();
function drawLeft(left) {
  const my = ++turn, ids = left.filter((id) => !(id === "truclam" && left.includes("cap-treo-da-lat")));
  fixes.clear();
  if (!ids.length) return set("tc-left", "");
  const item = (id) => `<li data-left="${id}"><p><strong>${esc(id === "cap-treo-da-lat" && left.includes("truclam") ? `${nameOf(id)}, ${nameOf("truclam")}` : nameOf(id))}</strong><small>Hai ngày đã kín giờ.</small></p>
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
  const ids = days.map((d) => d.flatMap((part) => part.rows).filter((e) => e.id).map((e) => e.id));
  if (JSON.stringify(ids) === drawn) return;
  drawn = JSON.stringify(ids);
  layer.clearLayers();
  ids.forEach((list, di) => {
    if (list.length > 1) L.polyline(list.map(at), { color: DAY_COLORS[di], weight: 3, opacity: .8, dashArray: "6 7" }).addTo(layer);
    list.forEach((id, i) => L.marker(at(id), {
      title: nameOf(id), alt: nameOf(id), riseOnHover: true,
      icon: L.divIcon({ className: "", html: `<div class="route-pin" style="background:${DAY_COLORS[di]};">${i + 1}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
    }).bindPopup(`<strong>Ngày ${di + 1}</strong><br><a href="./dia-danh.html?id=${id}">${esc(nameOf(id))}</a>`).addTo(layer));
  });
  const all = ids.flat().map(at);
  if (all.length > 1) fitPins(map, all, 14); else map.setView(all[0] || BASE, 13, { animate: false });
}

/** money: khách chỉ gõ số tiền, lịch giữ nguyên */
function update({ money = false } = {}) {
  if (!money || !plan) {
    plan = schedule(state);
    if (state.xep && !plan.mine) state.xep = "";
  }
  const n = people(state), b = bill(state, plan), s = stayOf(state);
  const far = state.x !== "san", fare = far && state.x !== "rieng";
  const show = { be: state.k > 0, xa: far && state.x !== "bay", ve: fare, pho: state.x !== "rieng", oto: state.x !== "rieng" && state.d === "oto", som: plan.early && far, khac: state.o === "khac", ...Object.fromEntries(Object.entries(EXTRAS).map(([k, x]) => [k, state.p.includes(x.at)])) };
  document.querySelectorAll("[data-when]").forEach((el) => { el.hidden = !show[el.dataset.when]; });
  if (!money) drawForm(n, s);

  set("tc-who", `${n} người · ${state.ngay ? dateName(state) : state.g === "le" ? "lễ Tết" : WHEN[state.g].name.toLowerCase()} · ${MODES[state.x].name.toLowerCase().replace("đà lạt", "Đà Lạt")} · ${esc(s.name)}`);
  // Ngày lễ còn nhiều khoản chưa có giá riêng nên tổng chỉ là mức thấp nhất
  const least = state.g === "le" ? "ít nhất " : "", each = `${short(b.sum.map((v) => v / n))} triệu một người`;
  set("tc-sum", short(b.sum));
  set("tc-min", least);
  set("tc-each", each);
  set("tc-state", b.missing ? `Tạm tính, còn ${b.missing} khoản chưa cộng` : "Tạm tính, các khoản đã có số");
  set("tc-bar-sum", `<span class="tc-min">${least}</span><i>${short(b.sum)} triệu</i>`);
  set("tc-bar-each", each);
  set("tc-odd-ve", esc(oddMoney(state, "vd", state.vd) || oddMoney(state, "ve", state.ve)));
  set("tc-odd-gp", esc(oddMoney(state, "gp", state.gp)));
  drawBill(b);
  if (!money) drawPlan();
}

/** Các con số đi theo lựa chọn nằm trong phần chọn */
function drawForm(n, s) {
  for (const key of ["n", "k"]) set(`tc-${key}`, state[key]);
  document.querySelectorAll("[data-step]").forEach((el) => { const v = state[el.dataset.step] + Number(el.dataset.by); el.disabled = el.dataset.step === "n" ? v < 1 || v > 12 : v < 0 || v > 8; });
  const holiday = state.ngay && kindOf(state.ngay).why;
  set("tc-ngay-note", state.ngay ? `${dateName(state)} và ${dateName(state, 1)}${holiday ? `, dịp ${holiday}` : ""}` : "Chưa chốt thì chọn loại ngày ở dưới");
  Object.keys(STAYS).forEach((k) => {
    const r = roomOf(state, k);
    document.querySelector(`[data-room="${k}"]`).textContent = `${vnd(r.cost)}đ`;
    document.querySelector(`[data-rooms="${k}"]`).textContent = `${r.text} cho ${n} người, một đêm`;
  });
  const car = CARS[4], perDay = (c) => { const count = carsFor(state, c), day = CARS[c].day; return `Cần ${count} xe, ${day ? `${brief(day.map((v) => v * count))} một ngày` : "chưa có giá chắc chắn"}`; };
  document.querySelector('[data-ride="may"]').textContent = `${range(rideDay(state, RIDES.may))} một ngày, ${RIDES.may.need}`;
  document.querySelector('[data-ride="oto"]').textContent = `${range(car.day)} một ngày, xe 4 chỗ`;
  document.querySelector('[data-ride="khong"]').textContent = RIDES.khong.line;
  document.querySelectorAll("[data-car]").forEach((el) => { el.textContent = perDay(el.dataset.car); });
  document.querySelectorAll("[data-price]").forEach((el) => { el.textContent = priceTag(el.dataset.price); });
  document.querySelectorAll("[data-star]").forEach((el) => { el.hidden = !state.p.includes(el.dataset.star); el.setAttribute("aria-pressed", String(state.m.includes(el.dataset.star))); });

  const { auto } = hours(state), here = state.x === "san";
  set("tc-den-name", here ? "Bắt đầu" : "Tới Đà Lạt");
  set("tc-di-name", here ? "Kết thúc" : "Rời Đà Lạt");
  [["den", ARRIVE, state.x === "dem" ? WHEN[state.g].bus : about(auto[0])], ["di", LEAVE, about(auto[1])]].forEach(([key, all, say]) => {
    const el = document.querySelector(`select[name="${key}"]`);
    el.innerHTML = `<option value="0">Cỡ ${say}</option>${all.filter((v) => v !== auto[key === "den" ? 0 : 1]).map((v) => `<option value="${v}">Cỡ ${about(v)}</option>`).join("")}`;
    el.value = String(state[key]);
    if (el.selectedIndex < 0) el.value = "0";
  });
  document.querySelector('select[name="tu"]').value = state.tu;
  const hcm = state.tu === "hcm" && state.x !== "bay";
  $("tc-vd").placeholder = hcm ? vnd(320000) : "chưa có";
  set("tc-fare", state.x === "bay" ? "Vé máy bay mỗi ngày một giá, xem ở hãng rồi nhập vào." : hcm ? `Vé đi lấy theo ${srcHtml("futa", "Phương Trang")}. Vé về mỗi trang ghi một giá, xem đúng ngày bạn về rồi nhập vào.` : "Xem ở nhà xe chỗ bạn rồi nhập vào.");
  set("tc-early", s.early ? `Thêm ${vnd(roomOf(state).cost * s.early)}đ, còn phòng mới được` : "Khách sạn không ghi giá, phải hỏi");
  set("tc-count", state.p.length ? `đã chọn ${state.p.length}` : "chưa chọn nơi nào");
  set("tc-note", NOTE[state.g]);
  set("tc-loose", LOOSE[state.g]);
}

/** Đưa các ô chọn về đúng trạng thái, dùng khi trang tự đổi lựa chọn giúp khách */
function syncForm(form) {
  form.querySelectorAll('input[type="radio"]').forEach((el) => { el.checked = el.value === String(state[el.name]); });
  form.querySelectorAll('input[type="checkbox"]').forEach((el) => { el.checked = state[el.name].includes(el.value); });
  form.elements.ngay.value = state.ngay;
}

function wire(root) {
  const form = root.querySelector("#tc-form");
  const changed = (opts) => { update(opts); keepChoices(); $("tc-again")?.remove(); };
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", ({ target: el }) => {
    if (el.name === "ngay") {
      state.ngay = el.value;
      if (el.value) state.g = kindOf(el.value).g;
      syncForm(form);
    } else if (el.type === "radio" || el.tagName === "SELECT") {
      state[el.name] = /^\d+$/.test(el.value) ? Number(el.value) : el.value;
      if (el.name === "x") { state.den = 0; state.di = 0; }
    } else if (el.type === "checkbox") {
      const list = state[el.name].filter((id) => id !== el.value);
      state[el.name] = el.checked ? [...list, el.value] : list;
      state.m = state.m.filter((id) => state.p.includes(id));
    } else return;
    changed();
  });
  root.addEventListener("input", ({ target: el }) => {
    if (!el.dataset.money) return;
    const v = Math.min(MONEY_MAX, Number(el.value.replace(/\D/g, "").slice(0, 10))), [a, b] = el.dataset.money.split(".");
    if (b) state[a][b] = v; else state[a] = v;
    el.value = v ? vnd(v) : "";
    changed({ money: true });
  });
  const say = (text) => { set("tc-said", esc(text)); clearTimeout(say.t); say.t = setTimeout(() => set("tc-said", ""), 6000); };
  root.addEventListener("click", (e) => {
    const hit = (sel) => e.target.closest(sel), step = hit("[data-step]"), drop = hit("[data-drop]"), fix = hit("[data-fix]"), star = hit("[data-star]"), move = hit("[data-move]"), jump = hit("[data-jump]");
    if (step) { state[step.dataset.step] += Number(step.dataset.by); changed(); }
    if (star) { const id = star.dataset.star; state.m = state.m.includes(id) ? state.m.filter((x) => x !== id) : [...state.m, id]; changed(); }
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
    if (jump) { e.preventDefault(); const el = $(jump.dataset.jump); el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); }
    if (hit("#tc-print")) window.print();
    if (hit("#tc-share")) {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) navigator.share({ title: document.title, url: location.href }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(() => say("Đã chép link, dán vào tin nhắn là gửi được."), () => say("Chưa chép được, bạn chép link trên thanh địa chỉ nhé."));
      else say("Bạn chép link trên thanh địa chỉ rồi gửi nhé.");
    }
    if (hit("[data-reset]")) {
      state = freshState(); editing = false; openLines.clear();
      syncForm(form); changed(); say("Đã đưa về lựa chọn ban đầu.");
    }
    if (hit("#tc-more")) {
      root.querySelectorAll("[data-more]").forEach((el, i) => { el.removeAttribute("data-more"); if (!i) el.querySelector("input").focus({ preventScroll: true }); });
      hit("#tc-more").remove();
    }
  });
  // Thanh tổng tiền trên điện thoại nằm ngoài <main> để dính được vào đáy màn hình
  $("tc-bar")?.remove();
  const bar = document.createElement("a");
  Object.assign(bar, { id: "tc-bar", className: "tc-bar no-print", href: "#tong-tien", lang: "vi" });
  bar.innerHTML = '<span><b id="tc-bar-sum"></b><small id="tc-bar-each"></small></span><em>Xem từng khoản</em>';
  document.body.append(bar);
  new IntersectionObserver(([x]) => bar.classList.toggle("is-off", x.isIntersecting)).observe(root.querySelector("#tong-tien"));
}

// Bản in mở sẵn mọi dòng tiền, in xong thì gập lại như cũ
let folded = [];
window.addEventListener("beforeprint", () => { folded = [...document.querySelectorAll(".tc details:not([open])")]; folded.forEach((el) => { el.open = true; }); });
window.addEventListener("afterprint", () => { folded.forEach((el) => { el.open = false; }); folded = []; });

function render() {
  const root = $("article-root");
  if (map) { map.remove(); map = null; drawn = ""; }
  const page = document.createElement("div");
  page.innerHTML = pageHtml(langStore.get());
  root.replaceChildren(page);
  document.title = "Đà Lạt 2 ngày 1 đêm hết bao nhiêu — Dạo Việt";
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
