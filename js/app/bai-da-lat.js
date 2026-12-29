// Dạo Việt — Trang "Đà Lạt 2 ngày 1 đêm hết bao nhiêu" (chỉ có tiếng Việt): khách chọn người đi, chỗ ngủ, nơi ghé; tiền và giờ tự tính lại.
// Giá nằm trong gia-da-lat.js, cách xếp giờ nằm trong xep-ngay.js.
import { esc, hero, loadCoreData, placeById, placeName, regionById, thumb } from "./data.js";
import { creditsBlockHtml, hydrateImages, icon, imgHtml, initShell, setTheme, showLoadError, wireCreditsBlock } from "./shell.js";
import { langStore } from "./store.js";
import { addBaseMap, fitPins } from "./basemap.js";
import { arrange } from "./xep-ngay.js";
import { BASE, BUS, CHECKED, EXTRAS, FOODS, PARKING, PLACES, RIDES, SRC, STAYS } from "./gia-da-lat.js";

const PICKED = ["xuanhuong", "lamvien", "nhathotho", "cap-treo-da-lat", "truclam", "chodem", "langbiang", "linhphuoc"];
const ARRIVE = {
  dem: { name: "Xe đêm", line: "Ngủ trên xe, sáng sớm tới nơi" },
  sang: { name: "Xe sáng", line: "Đầu giờ chiều tới, vào phòng luôn" },
  rieng: { name: "Xe nhà", line: "Sáng đi, chiều hôm sau về" },
};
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
  ticket: '<path d="M4 7h16v3.4a1.8 1.8 0 0 0 0 3.4V17H4v-3.2a1.8 1.8 0 0 0 0-3.4ZM14 7v10"/>',
  cup: '<path d="M5 9h11v5a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4ZM16 10.4h1.6a2 2 0 0 1 0 4.4H16M8 6V4.6M12 6V4.6"/>',
};
const pic = (k, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[k]}</svg>`;

const vnd = (n) => n.toLocaleString("vi-VN");
const range = ([lo, hi]) => (lo === hi ? `${vnd(lo)}đ` : `${vnd(lo)}–${vnd(hi)}đ`);
const million = (n) => (Math.round(n / 1e5) / 10).toLocaleString("vi-VN");
const short = ([lo, hi]) => (million(lo) === million(hi) ? million(lo) : `${million(lo)}–${million(hi)}`);
/** Khoảng giá từ một triệu trở lên viết gọn cho vừa thẻ, số đầy đủ nằm ở từng dòng bên trong */
const brief = ([lo, hi]) => (lo !== hi && hi >= 1e6 ? `${short([lo, hi])} triệu` : range([lo, hi]));
const pair = (x) => (Array.isArray(x) ? x : [x, x]);
const times = (x, n) => pair(x).map((v) => v * n);
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
const clock = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
const lasts = (min) => [min >= 60 && `${Math.floor(min / 60)} giờ`, min % 60 && `${min % 60} phút`].filter(Boolean).join(" ");
const srcHtml = (key, name = SRC[key][0]) => `<a href="${esc(SRC[key][1])}" target="_blank" rel="noreferrer">${esc(name)}</a>`;
const nameOf = (id) => placeName(placeById(id), "vi");

/* ---------- Lựa chọn của khách, giữ trên thanh địa chỉ để gửi link cho bạn đi cùng ---------- */
const clamp = (v, lo, hi, or) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : or);
const state = { n: 2, k: 0, x: "dem", o: "larita", s: "gui", d: "may", p: [...PICKED], t: ["radar"], ve: 0, gp: 0 };

function readUrl() {
  const q = new URLSearchParams(location.search);
  const num = (key, lo, hi) => { if (q.has(key)) state[key] = clamp(parseInt(q.get(key), 10), lo, hi, state[key]); };
  const one = (key, all) => { if (all.includes(q.get(key))) state[key] = q.get(key); };
  num("n", 1, 12); num("k", 0, 8); num("ve", 0, 5e6); num("gp", 0, 5e7);
  one("x", Object.keys(ARRIVE)); one("o", [...Object.keys(STAYS), "khac"]); one("s", ["gui", "som"]); one("d", Object.keys(RIDES));
  if (q.has("p")) state.p = q.get("p").split(".").filter((id, i, all) => PLACES[id] && all.indexOf(id) === i);
  if (q.has("t")) state.t = q.get("t").split(".").filter((id) => EXTRAS[id]);
}
function writeUrl() {
  const q = new URLSearchParams(location.search);
  for (const key of ["n", "k", "x", "o", "s", "d", "ve", "gp"]) q.set(key, state[key]);
  q.set("p", state.p.join("."));
  q.set("t", state.t.join("."));
  history.replaceState(null, "", `?${q}`);
}

/* ---------- Tiền ---------- */
const people = () => state.n + state.k;

/** Ghép phòng sao cho đủ chỗ mà rẻ nhất. */
function pickRooms(rooms, n) {
  const best = [{ cost: 0, list: [] }];
  for (let i = 1; i <= n; i++) {
    best[i] = rooms.map((r) => { const b = best[Math.max(0, i - r[1])]; return { cost: b.cost + r[2], list: [...b.list, r] }; })
      .reduce((a, b) => (b.cost < a.cost ? b : a));
  }
  const count = new Map();
  best[n].list.forEach((r) => count.set(r[0], (count.get(r[0]) || 0) + 1));
  return { cost: best[n].cost, text: [...count].map(([name, c]) => `${c} ${name}`).join(" + ") };
}
const roomOf = (id) => (id === "khac" ? { cost: state.gp, text: "giá bạn nhập" } : pickRooms(STAYS[id].rooms, people()));
const stay = () => STAYS[state.o] || { name: "Chỗ bạn tự chọn", inAt: 840, outAt: 720, early: null };

/** Tiền vé một nơi: [tổng, cách tính] */
function ticket(x) {
  const kid = x.kid ?? x.adult;
  const say = (p) => (pair(p)[1] ? range(pair(p)) : "miễn phí");
  const how = [`${say(x.adult)} × ${state.n}${state.k ? " người lớn" : " người"}`];
  if (state.k) how.push(`${say(kid)} × ${state.k} trẻ em${x.kid === null ? " (chưa rõ giá trẻ em, tính như người lớn)" : ""}`);
  return [plus(times(x.adult, state.n), times(kid, state.k)), how.join(", ")];
}

/** left: những nơi không đủ giờ đi, không cộng vé */
function bill(left) {
  const n = people();
  const going = state.p.filter((id) => !left.includes(id));
  const groups = [], blanks = [];
  const group = (key, name, rows) => rows.length && groups.push({ key, name, rows, sum: rows.reduce((a, r) => plus(a, r.sum), [0, 0]) });

  const way = [];
  if (state.x !== "rieng") {
    way.push({ name: "Xe khách TP.HCM đi Đà Lạt", how: `${range(pair(BUS.price))} × ${n} người`, sum: times(BUS.price, n), src: BUS.src });
    if (state.ve) way.push({ name: "Xe khách chiều về", how: `${range(pair(state.ve))} × ${n} người, giá bạn nhập`, sum: times(state.ve, n) });
    else blanks.push(`<a href="#ve-ve">Vé xe chiều về</a>: khoản lớn nhất còn thiếu`);
  } else blanks.push("Tiền xăng, phí đường bộ");
  group("bus", "Xe khách", way);

  const room = roomOf(state.o), s = stay();
  const sleep = [];
  if (room.cost) {
    sleep.push({ name: s.name, how: `${room.text}, 1 đêm`, sum: pair(room.cost), src: s.src });
    if (state.x === "dem" && state.s === "som") {
      if (s.early) sleep.push({ name: "Vào phòng sớm từ 6 giờ sáng", how: `thêm ${s.early * 100}% tiền phòng`, sum: pair(room.cost * s.early), src: s.rule });
      else blanks.push("Phụ thu vào phòng sớm: khách sạn không ghi trên trang");
    }
  } else blanks.push("Tiền phòng: nhập giá ở mục Ngủ ở đâu");
  group("bed", "Chỗ ngủ", sleep);

  const ride = RIDES[state.d], cars = Math.ceil(n / ride.seats);
  const ownCar = state.x === "rieng";
  if (!ownCar) group(state.d === "may" ? "bike" : "car", "Xe trong phố", [{ name: ride.name, how: `${range(ride.day)} × ${cars} ${ride.unit} × 2 ngày`, sum: times(ride.day, cars * 2), src: ride.src }]);
  if (!ownCar && state.d === "may") blanks.push("Tiền xăng xe máy");

  const seen = [];
  going.forEach((id) => {
    const x = PLACES[id];
    if (x.adult) { const [sum, how] = ticket(x); seen.push({ name: nameOf(id), how: x.how ? `${how}, ${x.how}` : how, sum, src: x.src }); }
    else if (!x.free) blanks.push(`Vé ${esc(nameOf(id))}: chưa có giá chắc chắn`);
  });
  state.t.filter((id) => going.includes(EXTRAS[id].at)).forEach((id) => { const x = EXTRAS[id], [sum, how] = ticket(x); seen.push({ name: x.name, how: `${how}, ${x.note}`, sum, src: x.src }); });
  group("ticket", "Vé tham quan", seen);

  const eat = FOODS.filter((f) => f.when.includes(state.x) && (!f.at || state.p.includes(f.at))).map((f) => {
    const q = Math.ceil(n / (f.per || 1));
    return { name: f.name, how: `${f.meal}, ${range(f.price)} × ${q}${f.unit ? ` ${f.unit}` : ""}`, sum: times(f.price, q), src: f.src };
  });
  if (!ownCar && state.d === "may" && state.p.includes("chodem")) eat.push({ name: "Gửi xe máy ở chợ đêm", how: `${range(PARKING.price)} × ${cars}`, sum: times(PARKING.price, cars), src: PARKING.src });
  group("eat", "Ăn uống", eat);
  if (state.x !== "dem") blanks.push("Bữa trưa dọc đường ngày đi");
  blanks.push("Cà phê, quà mang về");
  return { groups, blanks, sum: groups.reduce((a, g) => plus(a, g.sum), [0, 0]) };
}

/* ---------- Giờ giấc ---------- */
const at = (id) => { const p = placeById(id); return [p.lat, p.lng]; };

function schedule() {
  const s = stay(), h = (a, b = 0) => a * 60 + b;
  const picked = state.p.filter((id) => !PLACES[id].night);
  // Có cả cáp treo lẫn thiền viện thì ngồi cáp sang, thăm thiền viện rồi quay lại đồi Robin
  const cable = picked.includes("cap-treo-da-lat") && picked.includes("truclam");
  const units = picked.filter((id) => !(cable && id === "truclam")).map((id) => (cable && id === "cap-treo-da-lat"
    ? { id, at: at(id), min: 110, open: PLACES[id].open, steps: [[id, 0, 30], ["truclam", 30, 90]] }
    : { id, at: at(id), min: placeById(id).d || 60, open: PLACES[id].open, early: PLACES[id].early }));
  const night = state.x === "dem", early = night && state.s === "som";
  const slots = night
    ? [early ? { from: h(9, 45), to: h(12), tired: false } : { from: h(7, 30), to: s.inAt - 80, tired: true }, { from: early ? h(13, 30) : s.inAt + 75, to: h(17, 45) }]
    : [{ from: Math.max(s.inAt, h(13, 30)) + 60, to: h(17, 45) }];
  slots.push({ from: h(8), to: h(12) });
  if (state.x !== "rieng") slots.push({ from: h(13, 15), to: h(17, 15) });
  const plan = arrange(units, slots, BASE);

  const own = state.x === "rieng", bike = !own && state.d === "may";
  const visits = (i) => (plan.slots[i].length ? plan.slots[i].flatMap(({ unit, from, to, leg }) => (unit.steps
    ? unit.steps.map(([id, a, b]) => ({ t: from + a, id, note: a ? `sang bằng cáp treo, ghé ${lasts(b - a)}` : `đi ${leg} phút, vé khứ hồi` }))
    : [{ t: from, id: unit.id, note: `đi ${leg} phút, ghé ${lasts(to - from)}` }])) : [{ t: slots[i].from, k: "cup", text: "Để trống", note: "Ngồi cà phê hoặc chọn thêm một nơi" }]);
  const d1 = [], d2 = [];
  if (night) {
    d1.push({ t: h(6), k: "bus", text: "Xuống xe ở bến Đà Lạt", note: "Lấy chuyến rời TP.HCM lúc 22 đến 24 giờ thì tới nơi cỡ 5 đến 7 giờ" });
    if (early) d1.push({ t: h(6, 30), k: "key", text: "Vào phòng sớm, ngủ bù", note: s.early ? `Báo lễ tân trước, thêm ${s.early * 100}% tiền phòng` : "Gọi hỏi trước có phòng trống không, phụ thu bao nhiêu" },
      { t: h(9), k: "eat", text: "Bánh mì xíu mại", note: bike ? "Ăn xong nhận xe máy" : "" });
    else d1.push({ t: h(6, 20), k: "eat", text: "Bánh mì xíu mại", note: "Quán sáng mở sớm, ngồi cho ấm người" },
      { t: h(7), k: "bag", text: bike ? "Gửi đồ, nhận xe máy" : "Gửi đồ ở khách sạn", note: s.bag || "Phòng chưa có đâu, hỏi trước lễ tân có giữ đồ không" });
    d1.push(...visits(0), { t: early ? h(12, 15) : s.inAt - 75, k: "eat", text: "Bánh ướt lòng gà", note: "Ăn trưa" });
    if (!early) d1.push({ t: s.inAt, k: "key", text: "Nhận phòng, tắm rửa, ngủ một giấc", note: `Phòng nhận khách từ ${clock(s.inAt)}` });
    d1.push(...visits(1));
  } else {
    const t0 = Math.max(s.inAt, h(13, 30));
    d1.push({ t: h(6), k: own ? "car" : "bus", text: "Rời TP.HCM", note: "Đường chừng 7 tiếng, ăn trưa dọc đường" },
      { t: t0, k: "key", text: bike ? "Nhận phòng, nhận xe máy" : "Nhận phòng, nghỉ chân", note: `Phòng nhận khách từ ${clock(s.inAt)}` }, ...visits(0));
  }
  d1.push({ t: h(18, 15), k: "eat", text: "Lẩu gà lá é", note: "Ăn tối" });
  if (state.p.includes("chodem")) d1.push({ t: h(19, 40), id: "chodem", note: "bánh tráng nướng, sữa đậu nành nóng" });
  d1.push({ t: state.p.includes("chodem") ? h(21, 15) : h(20), k: "moon", text: "Về phòng ngủ" });

  const from2 = night ? 2 : 1;
  d2.push({ t: h(7), k: "eat", text: "Bánh căn", note: "Ăn sáng" },
    { t: h(7, 40), k: "bag", text: "Trả phòng, gửi lại đồ", note: `Hạn trả phòng ${clock(s.outAt)}, đi chơi về mới trả là trễ` },
    ...visits(from2), { t: h(12, 15), k: "eat", text: "Nem nướng", note: "Ăn trưa" });
  if (own) d2.push({ t: h(13, 30), k: "car", text: "Lấy đồ, lên đường về", note: "Qua đèo lúc trời còn sáng" });
  else d2.push(...visits(from2 + 1), { t: h(17, 30), k: "bag", text: bike ? "Lấy đồ, trả xe máy" : "Lấy đồ" },
    { t: h(18, 15), k: "eat", text: "Bún hoặc cơm trong chợ", note: "Ăn tối" },
    { t: h(21, 30), k: "bus", text: "Lên xe đêm về", note: "Sáng sớm tới TP.HCM" });
  return { days: [d1, d2], left: plan.left.flatMap((u) => (u.steps ? u.steps.map(([id]) => id) : [u.id])) };
}

/* ---------- Vẽ trang ---------- */
const priceTag = (id) => { const x = PLACES[id]; return x.free ? (id === "ca-phe-tung" ? "Trả tiền nước" : "Miễn phí") : x.adult ? `${vnd(x.adult)}đ` : "Chưa rõ giá"; };
const option = (name, value, on, body, cls = "") => `<label class="tc-opt ${cls}"><input type="radio" name="${name}" value="${value}"${on ? " checked" : ""}><span class="tc-opt__box">${body}</span></label>`;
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

function pageHtml(lang) {
  const rule = (s) => [`Nhận phòng ${clock(s.inAt)}`, `Trả phòng ${clock(s.outAt)}`];
  return `
  <article lang="vi">
    <section class="page-head tc-head on-dark">
      ${imgHtml(hero("tuyenlam"), "", { cls: "tc-head__pic", eager: true })}
      <div class="wrap">
        <h1 class="page-title">Đà Lạt <span>2 ngày 1 đêm</span> <span>hết bao nhiêu</span></h1>
        <p class="tc-head__sub">Chọn người đi, chỗ ngủ và nơi muốn ghé. Tiền và giờ giấc tự tính lại theo bạn.</p>
        ${ONLY_VI[lang] ? `<p class="tc-head__sub" lang="${lang}">${esc(ONLY_VI[lang])}</p>` : ""}
      </div>
    </section>
    <div class="wrap tc">
      <form class="tc-main" id="tc-form" autocomplete="off">
        <section>
          <h2 class="font-display">Mấy người, đi xe gì</h2>
          <div class="tc-steps">${stepper("n", "Người lớn", "từ 1m2 trở lên")}${stepper("k", "Trẻ em", "dưới 1m2")}</div>
          <fieldset><legend class="sr-only">Cách đi từ TP.HCM</legend>
            <div class="tc-row tc-row--3">${Object.entries(ARRIVE).map(([k, a]) => option("x", k, state.x === k, `${pic({ dem: "moon", sang: "sun", rieng: "car" }[k], 26)}<strong>${a.name}</strong><small>${a.line}</small>`)).join("")}</div>
          </fieldset>
          <div class="tc-hide" data-when="bus">
            <div class="tc-fill" id="ve-ve">
              <p><label for="tc-ve"><strong>Vé xe chiều về, một người</strong></label><small>Mỗi trang bán vé ghi một giá nên chưa điền sẵn. Xem đúng ngày bạn về ở <a href="${SRC.futa[1]}" target="_blank" rel="noreferrer">Phương Trang</a> rồi nhập vào đây.</small></p>
              <span class="tc-money"><input id="tc-ve" name="ve" inputmode="numeric" value="${state.ve ? vnd(state.ve) : ""}" placeholder="chưa có"> đ</span>
            </div>
          </div>
          <fieldset class="tc-hide" data-when="bus"><legend>Đi lại trong phố</legend>
            <div class="tc-row tc-row--2 tc-row--slim">${Object.entries(RIDES).map(([k, r]) => option("d", k, state.d === k, `${pic(k === "may" ? "bike" : "car", 22)}<strong>${r.name}</strong><small>${range(r.day)} một ngày${r.need ? `, ${r.need}` : ""}</small>`)).join("")}</div>
          </fieldset>
        </section>

        <section>
          <h2 class="font-display">Ngủ ở đâu</h2>
          <fieldset><legend class="sr-only">Chỗ ngủ</legend>
            <div class="tc-row tc-row--2">
              ${Object.entries(STAYS).map(([k, s]) => option("o", k, state.o === k, `
                <span class="tc-stay"><strong>${s.name}</strong><b data-room="${k}"></b></span>
                <small>${s.where}</small><small data-rooms="${k}"></small>
                <span class="tc-tags">${s.early === null ? `<i>Giờ nhận phòng: gọi ${s.ask}</i>` : [...rule(s), s.bag].map((x) => `<i>${x}</i>`).join("")}</span>`, "tc-opt--stay")).join("")}
              ${option("o", "khac", state.o === "khac", `<span class="tc-stay"><strong>Chỗ khác</strong></span><small>Homestay, nhà người quen, khách sạn bạn đã ngắm</small>`, "tc-opt--stay")}
            </div>
          </fieldset>
          <div class="tc-hide" data-when="khac"><div class="tc-fill">
            <p><label for="tc-gp"><strong>Tiền phòng một đêm, cả nhóm</strong></label></p>
            <span class="tc-money"><input id="tc-gp" name="gp" inputmode="numeric" value="${state.gp ? vnd(state.gp) : ""}" placeholder="chưa có"> đ</span>
          </div></div>
          <fieldset class="tc-hide" data-when="dem"><legend>Tới nơi 6 giờ sáng, phòng chưa mở thì</legend>
            <div class="tc-row tc-row--2 tc-row--slim">
              ${option("s", "gui", state.s === "gui", `${pic("bag", 22)}<strong>Gửi đồ, đi chơi luôn</strong><small>Không tốn thêm</small>`)}
              ${option("s", "som", state.s === "som", `${pic("bed", 22)}<strong>Vào phòng sớm ngủ bù</strong><small id="tc-early"></small>`)}
            </div>
            <p class="tc-tip">Khách sạn thường nhận phòng từ 13:00 hoặc 14:00. Vào trước 6 giờ sáng là tính nguyên một đêm, nên đừng lấy chuyến tới lúc 3 giờ. Xem quy định của ${srcHtml("laritaRule", "LaRita")} và ${srcHtml("minhchien", "Minh Chiến")}.</p>
          </fieldset>
        </section>

        <section>
          <h2 class="font-display">Muốn ghé những đâu <span class="tc-count" id="tc-count"></span></h2>
          <div class="tc-places" id="tc-places">
            ${Object.keys(PLACES).map((id, i) => `
            <label class="tc-place"${i >= FIRST_SHOWN && !state.p.includes(id) ? " data-more" : ""}><input type="checkbox" name="p" value="${id}"${state.p.includes(id) ? " checked" : ""}>
              <span class="tc-place__box">${imgHtml(thumb(id), "", { style: "width:100%;height:100%;" })}<span class="tc-place__tick" aria-hidden="true">✓</span>
              <span class="tc-place__text"><strong>${esc(nameOf(id))}</strong><small>${priceTag(id)}</small></span></span></label>`).join("")}
          </div>
          <button type="button" class="btn btn-sm tc-more" id="tc-more">Xem thêm nơi khác</button>
          <div class="tc-extras">${Object.entries(EXTRAS).map(([k, x]) => `<label class="tc-hide tc-extra" data-when="${k}"><input type="checkbox" name="t" value="${k}"${state.t.includes(k) ? " checked" : ""}> <span><strong>${x.name}</strong> ${vnd(x.adult)}đ một người, ${x.note}</span></label>`).join("")}</div>
        </section>
      </form>

      <aside class="tc-bill" id="tong-tien">
        <div class="tc-bill__top on-dark">
          <p id="tc-who"></p>
          <p class="tc-bill__sum font-display"><b id="tc-sum"></b> triệu</p>
          <p id="tc-each"></p>
        </div>
        <div id="tc-lines"></div>
        <div class="tc-blank"><strong>Chưa cộng</strong><ul id="tc-blank"></ul></div>
        <p class="tc-bill__note">Giá xem ngày ${CHECKED}. Cuối tuần, lễ Tết sẽ cao hơn.</p>
      </aside>

      <section class="tc-plan">
        <h2 class="font-display">Hai ngày của bạn</h2>
        <div id="tc-left"></div>
        <div class="tc-days" id="tc-days"></div>
        <div class="mini-map tc-map no-print" id="tc-map" role="region" aria-label="Bản đồ các nơi đã chọn"></div>
        <p class="tc-links"><a class="btn" href="./chuyen-di.html?r=da-lat">Xem các lịch trình Đà Lạt khác</a> <a class="btn" href="./vung-dat.html?r=da-lat">Trang Đà Lạt</a></p>
      </section>
    </div>
    ${creditsBlockHtml()}
  </article>`;
}

const openLines = new Set();
const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

function rowHtml(e, n) {
  if (!e.id) return `<li class="tc-do"><time>${clock(e.t)}</time>${pic(e.k, 20)}<p><strong>${esc(e.text)}</strong>${e.note ? `<small>${esc(e.note)}</small>` : ""}</p></li>`;
  return `<li class="tc-go"><time>${clock(e.t)}</time><a href="./dia-danh.html?id=${e.id}">${imgHtml(thumb(e.id), "", { style: "width:100%;height:100%;" })}<b>${n}</b></a>
    <p><strong><a href="./dia-danh.html?id=${e.id}">${esc(nameOf(e.id))}</a></strong><small>${esc(e.note)}</small></p></li>`;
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
  const ids = days.map((d) => d.filter((e) => e.id).map((e) => e.id));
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

function update() {
  const { days, left } = schedule();
  const n = people(), b = bill(left), s = stay();
  const show = { bus: state.x !== "rieng", dem: state.x === "dem", khac: state.o === "khac", ...Object.fromEntries(Object.entries(EXTRAS).map(([k, x]) => [k, state.p.includes(x.at)])) };
  document.querySelectorAll("[data-when]").forEach((el) => { el.hidden = !show[el.dataset.when]; });
  for (const key of ["n", "k"]) set(`tc-${key}`, state[key]);
  document.querySelectorAll("[data-step]").forEach((el) => { const v = state[el.dataset.step] + Number(el.dataset.by); el.disabled = el.dataset.step === "n" ? v < 1 || v > 12 : v < 0 || v > 8; });
  Object.keys(STAYS).forEach((k) => {
    const r = roomOf(k);
    document.querySelector(`[data-room="${k}"]`).textContent = `${vnd(r.cost)}đ`;
    document.querySelector(`[data-rooms="${k}"]`).textContent = `${r.text} cho ${n} người, một đêm`;
  });
  set("tc-early", s.early ? `Thêm ${vnd(roomOf(state.o).cost * s.early)}đ, còn phòng mới được` : "Khách sạn không ghi giá, phải hỏi");
  set("tc-count", state.p.length ? `đã chọn ${state.p.length}` : "chưa chọn nơi nào");

  set("tc-who", `${n} người · ${ARRIVE[state.x].name.toLowerCase()} · ${esc(s.name)}`);
  set("tc-sum", short(b.sum));
  const each = `${short(b.sum.map((v) => v / n))} triệu một người`;
  set("tc-each", each);
  set("tc-bar-sum", `${short(b.sum)} triệu`);
  set("tc-bar-each", each);
  set("tc-lines", b.groups.map((g) => `
    <details class="tc-line" data-line="${g.name}"${openLines.has(g.name) ? " open" : ""}>
      <summary>${pic(g.key)}<span>${g.name}</span><b>${brief(g.sum)}</b></summary>
      <ul>${g.rows.map((r) => `<li><span>${esc(r.name)}<small>${esc(r.how)}${r.src ? `<br>${srcHtml(r.src)}, ${CHECKED}` : ""}</small></span><b>${range(r.sum)}</b></li>`).join("")}</ul>
    </details>`).join(""));
  document.querySelectorAll(".tc-line").forEach((el) => el.addEventListener("toggle", () => openLines[el.open ? "add" : "delete"](el.dataset.line)));
  set("tc-blank", b.blanks.map((x) => `<li>${x}</li>`).join(""));

  set("tc-left", left.length ? `<p class="tc-left"><strong>Không đủ giờ, chưa tính vé:</strong> ${left.map((id) => `<button type="button" class="chip" data-drop="${id}" aria-label="Bỏ ${esc(nameOf(id))}">${esc(nameOf(id))} ${icon("close", 13)}</button>`).join(" ")}</p>` : "");
  set("tc-days", days.map((d, di) => {
    let i = 0;
    return `<section class="tc-day" style="--day:${DAY_COLORS[di]};"><h3 class="font-display">Ngày ${di + 1}</h3><ol>${d.map((e) => rowHtml(e, e.id ? ++i : 0)).join("")}</ol></section>`;
  }).join(""));
  hydrateImages(document.getElementById("tc-days"));
  drawMap(days);
}

function wire(root) {
  const form = root.querySelector("#tc-form");
  const changed = () => { writeUrl(); update(); };
  form.addEventListener("submit", (e) => e.preventDefault());
  form.addEventListener("change", ({ target: el }) => {
    if (el.type === "radio") state[el.name] = el.value;
    else if (el.type === "checkbox") {
      const list = state[el.name].filter((id) => id !== el.value);
      state[el.name] = el.checked ? [...list, el.value] : list;
    } else return;
    changed();
  });
  form.addEventListener("input", ({ target: el }) => {
    if (el.name !== "ve" && el.name !== "gp") return;
    state[el.name] = clamp(Number(el.value.replace(/\D/g, "")), 0, el.name === "ve" ? 5e6 : 5e7, 0);
    el.value = state[el.name] ? vnd(state[el.name]) : "";
    changed();
  });
  root.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]"), drop = e.target.closest("[data-drop]");
    if (step) { state[step.dataset.step] += Number(step.dataset.by); changed(); }
    if (drop) {
      state.p = state.p.filter((id) => id !== drop.dataset.drop);
      form.querySelector(`[name="p"][value="${drop.dataset.drop}"]`).checked = false;
      changed();
      (root.querySelector("[data-drop]") || root.querySelector("#tc-days a"))?.focus({ preventScroll: true });
    }
    if (e.target.closest("#tc-more")) {
      root.querySelectorAll("[data-more]").forEach((el, i) => { el.removeAttribute("data-more"); if (!i) el.querySelector("input").focus({ preventScroll: true }); });
      e.target.closest("#tc-more").remove();
    }
  });
  // Thanh tổng tiền trên điện thoại nằm ngoài <main> để dính được vào đáy màn hình
  document.getElementById("tc-bar")?.remove();
  const bar = document.createElement("a");
  Object.assign(bar, { id: "tc-bar", className: "tc-bar no-print", href: "#tong-tien", lang: "vi" });
  bar.innerHTML = '<span><b id="tc-bar-sum"></b><small id="tc-bar-each"></small></span><em>Xem từng khoản</em>';
  document.body.append(bar);
  new IntersectionObserver(([x]) => bar.classList.toggle("is-off", x.isIntersecting)).observe(root.querySelector("#tong-tien"));
}

function render() {
  const root = document.getElementById("article-root");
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

readUrl();
loadCoreData().then(() => {
  setTheme(regionById("da-lat").theme);
  initShell({ active: "article", onLangChange: render });
  render();
}).catch((err) => showLoadError("article-root", "article", err));
