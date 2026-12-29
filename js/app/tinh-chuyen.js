// Dạo Việt — Phần tính của trang tự chọn chuyến đi: đọc lựa chọn từ link, cộng tiền, chia hai ngày thành buổi, giải thích nơi không kịp.
// Chỉ tính toán, không đụng tới trang. Giá nằm ở gia-da-lat.js, cách xếp nơi vào buổi nằm ở xep-ngay.js.
import { placeById, placeName } from "./data.js";
import { arrange, legRange } from "./xep-ngay.js";
import { AIRPORT, BASE, BUS, CARS, EXTRAS, FOODS, HOLIDAYS, PACES, PARKING, PLACES, RIDES, STAYS, WHEN } from "./gia-da-lat.js";

const H = (h, m = 0) => h * 60 + m;
export const MODES = {
  dem: { name: "Xe đêm", line: "Ngủ trên xe, sáng sớm tới nơi" },
  sang: { name: "Xe sáng", line: "Chiều tới, vào phòng luôn" },
  rieng: { name: "Xe nhà", line: "Sáng đi, trưa hôm sau về" },
  bay: { name: "Máy bay", line: "Đáp Liên Khương, cách phố 28 km" },
  san: { name: "Đang ở Đà Lạt", line: "Chỉ tính hai ngày đi chơi" },
};
/** Giờ tới, giờ rời Đà Lạt khách chọn được (phút) */
export const ARRIVE = [H(6), H(8), H(10), H(12), H(14), H(16), H(18)];
export const LEAVE = [H(10), H(12, 45), H(14), H(16), H(18), H(21)];

export const DEFAULTS = {
  g: "cuoi", ngay: "", n: 2, k: 0, x: "dem", tu: "hcm", den: 0, di: 0, vd: 0, ve: 0, d: "may", c: 4, o: "larita", s: "gui", gp: 0, nd: "vua",
  p: ["xuanhuong", "lamvien", "nhathotho", "cap-treo-da-lat", "truclam", "chodem", "langbiang", "linhphuoc"], m: [], t: ["radar"], xep: "", them: {}, sua: {}, ns: 0,
};
export const freshState = () => structuredClone(DEFAULTS);

/* ---------- Link: chỉ ghi những gì khác mặc định, để link gửi bạn bè không dài ---------- */
const clamp = (v, lo, hi, or) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : or);
export const MONEY_MAX = 1e8;
const EXTRA_KEYS = ["xang", "trua", "som", "xe", "taxi", "veno", "cafe", "phong"], GROUP_KEYS = ["way", "bed", "ride", "ticket", "eat"];

export function fromQuery(q) {
  const st = freshState();
  const num = (key, lo, hi) => { if (q.has(key)) st[key] = clamp(parseInt(q.get(key), 10), lo, hi, st[key]); };
  const one = (key, all) => { const hit = all.find((v) => String(v) === q.get(key)); if (hit !== undefined) st[key] = hit; };
  const many = (key, ok) => { if (q.has(key)) st[key] = q.get(key).split(".").filter((id, i, all) => ok(id) && all.indexOf(id) === i); };
  const money = (key, all) => { (q.get(key) || "").split(".").forEach((x) => { const [k, v] = x.split(":"); if (all.includes(k) && Number(v) > 0) st[key][k] = clamp(Number(v), 0, MONEY_MAX, 0); }); };
  num("n", 1, 12); num("k", 0, 8);
  ["vd", "ve", "gp", "ns"].forEach((key) => num(key, 0, MONEY_MAX));
  one("g", Object.keys(WHEN)); one("x", Object.keys(MODES)); one("tu", ["hcm", "khac"]); one("o", [...Object.keys(STAYS), "khac"]); one("s", ["gui", "som"]);
  one("d", Object.keys(RIDES)); one("c", Object.keys(CARS).map(Number)); one("nd", Object.keys(PACES)); one("den", ARRIVE); one("di", LEAVE);
  many("p", (id) => PLACES[id]); many("t", (id) => EXTRAS[id]); many("m", (id) => st.p.includes(id));
  money("them", EXTRA_KEYS); money("sua", GROUP_KEYS);
  if (/^\d{4}-\d\d-\d\d$/.test(q.get("ngay")) && !Number.isNaN(Date.parse(q.get("ngay")))) st.ngay = q.get("ngay");
  if (/^[01]:[a-z0-9._-]*$/.test(q.get("xep"))) st.xep = q.get("xep");
  return st;
}
const flat = (v) => (Array.isArray(v) ? v.join(".") : typeof v === "object" ? Object.entries(v).filter(([, n]) => n).map(([k, n]) => `${k}:${n}`).join(".") : String(v));
export function toQuery(st, q = new URLSearchParams()) {
  for (const key of Object.keys(DEFAULTS)) {
    if (key === "g" || flat(st[key]) !== flat(DEFAULTS[key])) q.set(key, flat(st[key])); else q.delete(key);
  }
  return q;
}
export const hasChoices = (q) => Object.keys(DEFAULTS).some((key) => q.has(key));

/* ---------- Ngày đi ---------- */
const DAY = 864e5, WEEK = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
/** Tên ngày thứ i của chuyến: "Thứ Bảy 2/1" */
export function dateName(st, i = 0) {
  if (!st.ngay) return "";
  const d = new Date(Date.parse(st.ngay) + i * DAY);
  return `${WEEK[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}
/** Chuyến hai ngày đi từ ngày này rơi vào loại ngày nào: có dính ngày lễ thì tính lễ, dính thứ Bảy hay Chủ Nhật thì tính cuối tuần */
export function kindOf(ngay) {
  const days = [0, 1].map((i) => new Date(Date.parse(ngay) + i * DAY));
  const holiday = HOLIDAYS.find(([a, b]) => days.some((d) => { const iso = d.toISOString().slice(0, 10); return iso >= a && iso <= b; }));
  if (holiday) return { g: "le", why: holiday[2] };
  return { g: days.some((d) => d.getUTCDay() % 6 === 0) ? "cuoi" : "thuong", why: "" };
}

/* ---------- Số và chữ ---------- */
export const vnd = (n) => n.toLocaleString("vi-VN");
export const range = ([lo, hi]) => (lo === hi ? `${vnd(lo)}đ` : `${vnd(lo)}–${vnd(hi)}đ`);
const million = (n) => (Math.round(n / 1e5) / 10).toLocaleString("vi-VN");
export const short = ([lo, hi]) => (million(lo) === million(hi) ? million(lo) : `${million(lo)}–${million(hi)}`);
const pair = (x) => (Array.isArray(x) ? x : [x, x]);
const times = (x, n) => pair(x).map((v) => v * n);
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const clock = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
/** Giờ trong ngày nói cỡ chừng, tròn nửa tiếng: "7 giờ rưỡi" */
export const about = (min) => { const r = Math.round(min / 30) * 30; return `${Math.floor(r / 60)} giờ${r % 60 ? " rưỡi" : ""}`; };
/** Độ dài cỡ chừng, tròn 15 phút: "1 giờ rưỡi", "45 phút" */
export const lasts = (min) => {
  const r = Math.max(15, Math.round(min / 15) * 15), h = Math.floor(r / 60), m = r % 60;
  return h ? `${h} giờ${m === 30 ? " rưỡi" : m ? ` ${m} phút` : ""}` : `${m} phút`;
};
/** Khoảng thời gian: "30–45 phút", "1,5–2 giờ" */
const span = ([lo, hi]) => (lo === hi ? (lo >= 60 ? lasts(lo) : `${lo} phút`) : lo >= 60 && lo % 30 === 0 && hi % 30 === 0 ? `${(lo / 60).toLocaleString("vi-VN")}–${(hi / 60).toLocaleString("vi-VN")} giờ` : `${lo}–${hi} phút`);
export const nameOf = (id) => placeName(placeById(id), "vi");

/* ---------- Tiền ---------- */
export const people = (st) => st.n + st.k;
export const stayOf = (st) => STAYS[st.o] || { name: "Chỗ bạn tự chọn", inAt: 840, outAt: 720, early: null };
const byBus = (st) => st.x === "dem" || st.x === "sang";
const rents = (st) => st.x !== "rieng" && st.d !== "khong";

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
export const roomOf = (st, id = st.o) => (id === "khac" ? { cost: st.gp, text: "giá bạn nhập" } : pickRooms(STAYS[id].rooms, people(st)));

/** Giá và tiền xe theo ngày đi: ngày lễ có giá riêng thì lấy giá đó */
export const priceOf = (st, id) => ({ ...PLACES[id], ...(st.g === "le" ? PLACES[id].le : null) });
export const rideDay = (st, r) => (st.g === "le" && r.le ? r.day.map((v, i) => Math.round(v * r.le[i])) : r.day);
export const carsFor = (st, size) => Math.ceil(people(st) / CARS[size].seats);

/** Tiền vé một nơi: [tổng, cách tính] */
function ticket(st, x) {
  const kid = x.kid ?? x.adult;
  const say = (p) => (pair(p)[1] ? range(pair(p)) : "miễn phí");
  const how = [`${say(x.adult)} × ${st.n}${st.k ? " người lớn" : " người"}`];
  if (st.k) how.push(`${say(kid)} × ${st.k} trẻ em${x.kid === null ? " (chưa rõ giá trẻ em, tính như người lớn)" : ""}`);
  return [plus(times(x.adult, st.n), times(kid, st.k)), how.join(", ")];
}

/** Cộng tiền theo lịch đã xếp. blanks: khoản chưa có giá, có key thì khách tự nhập được số tiền cả nhóm; sum đã gồm phần khách nhập. */
export function bill(st, plan) {
  const n = people(st), groups = [], blanks = [];
  const group = (key, name, rows) => {
    if (!rows.length) return;
    const sum = rows.reduce((a, r) => plus(a, r.sum), [0, 0]), own = st.sua[key] || 0;
    groups.push({ key, name, rows, was: sum, own, sum: own ? [own, own] : sum });
  };
  const blank = (key, text) => blanks.push({ key, text, own: st.them[key] || 0 });
  const going = st.p.filter((id) => !plan.left.includes(id));

  const way = [];
  if (byBus(st) || st.x === "bay") {
    const what = st.x === "bay" ? "Vé máy bay" : "Vé xe khách";
    const fare = (name, own, known, field) => {
      if (own) way.push({ name, how: `${vnd(own)}đ × ${n} người, giá bạn nhập`, sum: times(own, n) });
      else if (known) way.push({ name, how: `${vnd(known.price)}đ × ${n} người`, sum: times(known.price, n), src: known.src });
      else blanks.push({ text: name, field });
    };
    fare(`${what} chiều đi`, st.vd, byBus(st) && st.tu === "hcm" && BUS, "vd");
    fare(`${what} chiều về`, st.ve, null, "ve");
    if (st.x === "bay") way.push({ name: "Xe buýt sân bay", how: `${vnd(AIRPORT.price)}đ × ${n} người × 2 lượt`, sum: times(AIRPORT.price, n * 2), src: AIRPORT.src });
  }
  if (st.x === "rieng") blank("xang", "Xăng, phí đường bộ");
  group("way", st.x === "bay" ? "Máy bay" : "Xe khách", way);

  const room = roomOf(st), s = stayOf(st), sleep = [];
  if (room.cost) {
    sleep.push({ name: s.name, how: `${room.text}, 1 đêm`, sum: pair(room.cost), src: s.src });
    if (plan.nap && s.early) sleep.push({ name: "Vào phòng sớm từ 6 giờ sáng", how: `thêm ${s.early * 100}% tiền phòng`, sum: pair(room.cost * s.early), src: s.rule });
  } else blanks.push({ text: "Tiền phòng", field: "gp" });
  group("bed", "Chỗ ngủ", sleep);
  if (plan.nap && !s.early) blank("som", "Phụ thu vào phòng sớm");

  const bike = rents(st) && st.d === "may", bikes = Math.ceil(n / RIDES.may.seats);
  if (bike) {
    const r = RIDES.may, day = rideDay(st, r);
    group("ride", "Xe trong phố", [{ name: r.name, how: `${range(day)} × ${bikes} ${r.unit} × 2 ngày${st.g === "le" ? ", đã cộng 30–50% ngày lễ" : ""}`, sum: times(day, bikes * 2), src: r.src }]);
    blank("xang", "Xăng xe máy");
  } else if (rents(st)) {
    const car = CARS[st.c], count = carsFor(st, st.c);
    if (car.day) group("ride", "Xe trong phố", [{ name: `Ô tô ${st.c} chỗ có tài xế`, how: `${range(car.day)} × ${count} xe × 2 ngày`, sum: times(car.day, count * 2), src: car.src }]);
    else blank("xe", `Thuê ${count} xe ${st.c} chỗ, hai ngày`);
  } else if (st.x !== "rieng") blank("taxi", "Taxi trong phố");

  const seen = [], unknown = [];
  going.forEach((id) => {
    const x = priceOf(st, id), notes = [x.how, st.g === "le" && x.le && "giá ngày lễ"].filter(Boolean);
    if (x.adult) { const [sum, how] = ticket(st, x); seen.push({ name: nameOf(id), how: [how, ...notes].join(", "), sum, src: x.src }); }
    else if (!x.free) unknown.push(nameOf(id));
  });
  st.t.filter((id) => going.includes(EXTRAS[id].at)).forEach((id) => { const x = EXTRAS[id], [sum, how] = ticket(st, x); seen.push({ name: x.name, how: `${how}, ${x.note}`, sum, src: x.src }); });
  group("ticket", "Vé tham quan", seen);
  if (unknown.length) blank("veno", `Vé ${unknown.join(", ")}`);

  const eat = FOODS.filter((f) => plan.meals.has(f.part)).map((f) => {
    const q = Math.ceil(n / (f.per || 1));
    return { name: f.name, how: `${f.meal}, ${range(f.price)} × ${q}${f.unit ? ` ${f.unit}` : ""}`, sum: times(f.price, q), src: f.src };
  });
  if (bike && st.p.includes("chodem")) eat.push({ name: "Gửi xe máy ở chợ đêm", how: `${range(PARKING.price)} × ${bikes}`, sum: times(PARKING.price, bikes), src: PARKING.src });
  group("eat", "Ăn uống", eat);
  if (plan.lunchOnRoad) blank("trua", "Ăn trưa dọc đường");
  blank("cafe", "Cà phê, quà mang về");
  blank("phong", "Dự phòng phát sinh");

  const sum = groups.reduce((a, g) => plus(a, g.sum), pair(blanks.reduce((a, b) => a + (b.own || 0), 0)));
  return { groups, blanks, sum, missing: blanks.filter((b) => !b.own && b.key !== "phong").length };
}

/** Số khách nhập có gì lạ không: trả về câu nhắc, không cấm nhập. what: vd, ve, gp, hoặc khoảng tiền trang đã tính để so. */
export function oddMoney(st, what, v) {
  if (!v) return "";
  if (v < 1000) return "Số này tính bằng đồng, hình như thiếu số 0.";
  if (Array.isArray(what)) return v < what[0] * .3 ? `Thấp hơn nhiều so với mức trang tính, ${range(what)}.` : v > what[1] * 3 ? `Cao hơn nhiều so với mức trang tính, ${range(what)}.` : "";
  if (what === "gp") return v < 50000 * people(st) ? "Tính ra dưới 50.000đ một người, xem lại có thiếu số 0 không." : "";
  if (what !== "vd" && what !== "ve") return "";
  const [lo, hi] = BUS.usual;
  if (byBus(st) && st.tu === "hcm") return v < lo * .7 || v > hi * 1.6 ? `Vé TP.HCM – Đà Lạt thường từ ${range(BUS.usual)} một lượt. Xem lại số vừa nhập.` : "";
  return v < 50000 ? "Thấp bất thường, xem lại có thiếu số 0 không." : "";
}

/* ---------- Giờ giấc ---------- */
export const at = (id) => { const p = placeById(id); return [p.lat, p.lng]; };
const middle = ([lo, hi]) => Math.ceil((lo + hi) / 10) * 5;

/** Giờ tới và rời Đà Lạt: khách chọn thì theo khách, không thì lấy cỡ chừng theo cách đi và ngày đi */
export function hours(st) {
  const day = WHEN[st.g].day;
  const [arrive, leave] = { dem: [H(6), H(21)], sang: [day, H(21)], rieng: [day, H(12, 45)], bay: [H(10), H(16)], san: [H(7, 30), H(21)] }[st.x];
  return { arrive: st.den || arrive, leave: st.di || leave, auto: [arrive, leave] };
}

/** Ở chơi mấy phút theo nhịp đi, khoảng hiện ra cho khách, và xếp hàng nhiều nhất mấy phút */
function visit(st, id) {
  const extra = Object.entries(EXTRAS).find(([k, x]) => x.at === id && st.t.includes(k))?.[1];
  const { go, wait } = { ...PLACES[id], ...(extra && { go: extra.go, wait: extra.wait }) }, mid = middle(go);
  const [play, show] = { cham: [go[1], [mid, go[1]]], vua: [mid, go], nhieu: [go[0], [go[0], mid]] }[st.nd];
  return { play, show, wait: wait?.[Object.keys(WHEN).indexOf(st.g)] || 0 };
}

const RIDE = 25; // phút ngồi cáp treo sang Trúc Lâm rồi về
/** Có cả cáp treo lẫn thiền viện thì gộp làm một: ngồi cáp sang, thăm thiền viện rồi quay lại đồi Robin */
export const paired = (p) => p.includes("cap-treo-da-lat") && p.includes("truclam");

/** Chia hai ngày thành từng buổi. Giờ chỉ là cỡ chừng: đường đi tính theo mức chậm, chơi tính theo nhịp khách chọn, cộng thêm xếp hàng. */
export function schedule(st, tries) {
  const s = stayOf(st), day = WHEN[st.g], late = st.g === "le", { arrive, leave } = hours(st);
  const here = st.x === "san", own = st.x === "rieng", fly = st.x === "bay", bus = byBus(st), hcm = st.tu === "hcm";
  const early = arrive < H(8, 30), nap = early && !here && st.s === "som", lunch = arrive < H(12, 30), bike = rents(st) && st.d === "may";
  const picked = st.p.filter((id) => !PLACES[id].night), cable = paired(picked);
  const units = picked.filter((id) => !(cable && id === "truclam")).map((id) => {
    const v = visit(st, id), both = cable && id === "cap-treo-da-lat", play = both ? visit(st, "truclam").play + RIDE : v.play;
    return { id, both, ...v, play, at: at(id), min: play + v.wait, open: (st.g === "cuoi" && PLACES[id].weekend) || PLACES[id].open, early: PLACES[id].early, must: st.m.includes(id) || (both && st.m.includes("truclam")) };
  });

  // Các buổi đi chơi được, theo giờ tới, giờ nhận phòng và giờ rời Đà Lạt
  const first = [];
  if (arrive < H(11)) {
    const from = nap ? Math.max(H(9, 45), arrive + 225) : late && st.x === "dem" && !st.den ? H(9) : arrive + (here ? 30 : early ? 90 : 60);
    const to = nap ? H(12) : here ? H(11, 45) : s.inAt - 80;
    if (to - from >= 60) first.push({ name: "Buổi sáng", from, to, tired: early && !here && !nap });
  }
  const rested = here || nap ? Math.max(H(13, 30), arrive) : lunch ? Math.max(s.inAt, arrive + 60) + 75 : Math.max(s.inAt, arrive) + 60;
  const noon = rested + (lunch ? day.late : 0);
  first.push({ name: lunch ? "Buổi chiều" : "Cuối chiều", from: noon, to: Math.max(noon, H(17, 45)) });
  const am = { name: "Buổi sáng", from: H(7, 30), to: Math.min(H(12, 15), leave - 30) };
  const pm = { name: "Buổi chiều", from: H(13, 15) + day.late, to: Math.min(late ? H(16, 45) : H(17, 15), leave - 60) };
  const second = pm.to - pm.from >= 60 ? [am, pm] : [am], whole = { name: "Đi cả ngày", from: am.from, to: pm.to, meal: 75 };

  const legOf = (a, b) => legRange(a, b, day.jam)[1], rest = PACES[st.nd].rest;
  const fit = (more, start) => arrange(units, [...first, ...more].map((x) => ({ ...x, to: Math.max(x.from, x.to - rest - (x.meal ? 30 : 0)) })), BASE, legOf, { start, tries }); // đi cả ngày thì chừa sẵn nửa tiếng
  // Khách tự đổi thứ tự thì giữ đúng như vậy, trừ khi số buổi đã khác
  const [flag, text = ""] = st.xep.split(":"), lists = text.split("_").map((x) => x.split(".").map((id) => units.find((u) => u.id === id)).filter(Boolean));
  const mine = !!st.xep && (flag === "0" || second.length > 1) && lists.length === first.length + (flag === "1" ? 1 : second.length);
  let long = mine && flag === "1", plan;
  if (mine) plan = fit(long ? [whole] : second, lists);
  else {
    plan = fit(second);
    // Nơi tốn quá nửa ngày thì thử đi luôn cả ngày 2, ăn trưa dọc đường
    const full = second.length > 1 && plan.left.length ? fit([whole]) : null, weigh = (x) => x.left.reduce((n, u) => n + (u.must ? 5 : 1), 0);
    if (full && weigh(full) < weigh(plan)) { plan = full; long = true; }
  }
  const slots = [...first, ...(long ? [whole] : second)];

  /** Một buổi đi chơi: các nơi ghé và thời gian chia vào đâu */
  const outing = (i) => {
    const { name, from, to, meal = 0 } = slots[i], { rows, back, over, shut } = plan.slots[i];
    const part = { name, slot: i, when: to - from >= 60 ? `${about(from)} đến ${about(to)}` : "" };
    if (!rows.length) return { ...part, rows: [{ k: "cup", text: "Để trống", note: to - from < 90 ? "Còn ít giờ, dạo quanh chỗ ở thôi" : "Ngồi cà phê hoặc chọn thêm một nơi" }] };
    let pos = BASE;
    const total = { go: back, wait: 0, play: 0, meal };
    const out = rows.flatMap(({ unit: u, leg }) => {
      const way = `đi ${span(legRange(pos, u.at, day.jam))}`, queue = u.wait >= 10 ? `, xếp hàng có khi ${u.wait} phút` : "", closed = shut.includes(u.id) ? ". Tới lúc này đã đóng cửa" : "";
      pos = u.at;
      total.go += leg; total.wait += u.wait; total.play += u.play;
      if (!u.both) return [{ id: u.id, move: true, must: u.must, note: `${way}, ghé ${span(u.show)}${queue}${closed}` }];
      return [{ id: u.id, move: true, must: u.must, note: `${way}, ngồi cáp 12 phút${queue}${u.wait >= 20 ? ". Nên đặt vé trước một ngày" : ""}${closed}` },
        { id: "truclam", note: `ghé ${span(visit(st, "truclam").show)} rồi ngồi cáp về` }];
    });
    return { ...part, rows: out, over: over > 10 ? over : 0, load: { ...total, free: Math.max(0, to - from - total.go - total.wait - total.play - meal) } };
  };

  const arrival = here ? [] : bus ? [{ k: "bus", text: "Xuống xe ở bến Đà Lạt", note: st.x === "dem" && hcm ? `Đi chuyến rời TP.HCM lúc 22 đến 24 giờ${late ? ", ngày lễ có thể trễ vài tiếng" : ""}` : "" }]
    : fly ? [{ k: "plane", text: "Đáp Liên Khương, về phố", note: "Taxi 30 đến 40 phút, xe buýt sân bay chừng 1 giờ" }] : [{ k: "car", text: "Tới Đà Lạt", note: "" }];
  const inNote = `Phòng nhận khách từ ${clock(s.inAt)}`, bags = { k: "bag", text: bike ? "Gửi đồ, nhận xe máy" : "Gửi đồ ở khách sạn", note: s.bag || "Phòng chưa có đâu, hỏi trước lễ tân có giữ đồ không" };
  const breakfast = { k: "eat", text: "Bánh mì xíu mại", note: nap && bike ? "Ăn xong nhận xe máy" : here && bike ? "Rồi đi nhận xe máy" : nap || here ? "" : "Ngồi cho ấm người" };
  const settle = here ? (bike ? [{ k: "bike", text: "Nhận xe máy", note: "" }] : []) : [...arrival, bags];
  const came = here ? "" : `tới nơi cỡ ${st.x === "dem" && !st.den ? day.bus : about(arrive)}`;
  const d1 = [], d2 = [];
  if (early) d1.push({ name: "Sáng sớm", when: came, rows: [...arrival, ...(nap ? [{ k: "key", text: "Vào phòng sớm, ngủ bù", note: s.early ? `Báo lễ tân trước, thêm ${s.early * 100}% tiền phòng` : "Gọi hỏi trước có phòng trống không, phụ thu bao nhiêu" }, breakfast] : here ? [breakfast] : [breakfast, bags])] });
  else if (lunch || here) d1.push({ name: arrive < H(11) ? "Sáng" : lunch ? "Trưa" : "Chiều", when: came, rows: settle });
  else {
    if (hcm && (own || bus)) d1.push({ name: "Sáng", when: st.den ? "" : "đi từ 6 giờ", rows: [{ k: own ? "car" : "bus", text: "Rời TP.HCM", note: late ? "Ngày thường chừng 7 tiếng, ngày lễ lâu hơn" : "Đường chừng 7 tiếng, ăn trưa dọc đường" }] });
    d1.push({ name: arrive >= H(17) ? "Chiều tối" : "Chiều", when: came, rows: [...(hcm && (own || bus) ? [] : arrival), { k: "key", text: bike ? "Nhận phòng, nhận xe máy" : "Nhận phòng, nghỉ chân", note: inNote }] });
  }
  if (first.length > 1) d1.push(outing(0));
  if (lunch) d1.push({ name: arrive >= H(11) ? "Ăn trưa" : "Trưa", rows: [{ k: "eat", text: "Bánh ướt lòng gà", note: late ? "Giờ trưa quán đông, có khi phải chờ bàn" : "" },
    ...(nap ? [] : here ? [{ k: "bed", text: "Về nghỉ trưa", note: "" }] : [{ k: "key", text: "Nhận phòng, tắm rửa, ngủ một giấc", note: inNote }])] });
  if (arrive < H(17) || plan.slots[first.length - 1].rows.length) d1.push(outing(first.length - 1));
  d1.push({ name: "Tối", rows: [{ k: "eat", text: "Lẩu gà lá é", note: "" }, ...(st.p.includes("chodem") ? [{ id: "chodem", note: `ghé ${span(PLACES.chodem.go)}${st.g === "thuong" ? "" : ", 19 đến 22 giờ đông nhất, khó gửi xe"}` }] : [])] });

  const pack = here ? (bike ? [{ k: "bike", text: "Trả xe máy", note: "" }] : []) : [{ k: "bag", text: bike ? "Lấy đồ, trả xe máy" : "Lấy đồ", note: "" }];
  const night = leave >= H(19);
  const home = here ? [] : own ? [{ k: "car", text: "Lên đường về", note: st.g === "thuong" ? "Qua đèo lúc trời còn sáng" : "Cuối kỳ nghỉ đèo hay kẹt, về sớm được thì đỡ" }]
    : fly ? [{ k: "plane", text: "Ra sân bay Liên Khương", note: "Taxi 30 đến 40 phút, xe buýt chừng 1 giờ, cộng thêm giờ làm thủ tục" }]
    : [{ k: "bus", text: night ? "Lên xe đêm về" : "Lên xe về", note: !hcm ? "" : late ? `${night ? "Chọn chuyến 21 đến 23 giờ. " : ""}Có thể về trễ, đừng hẹn việc ngay sau đó` : night ? "Chọn chuyến 21 đến 23 giờ, sáng sớm tới TP.HCM" : "Đường chừng 7 tiếng" }];
  const gone = here ? "" : `rời Đà Lạt cỡ ${st.x !== "rieng" && night && !st.di ? "21 đến 23 giờ" : about(leave)}`;
  d2.push({ name: "Sáng sớm", rows: [{ k: "eat", text: "Bánh căn", note: "" }, ...(here ? [] : [{ k: "bag", text: "Trả phòng, gửi lại đồ", note: `Hạn trả phòng ${clock(s.outAt)}, đi chơi về mới trả là trễ` }])] }, outing(first.length));
  const noonMeal = { k: "eat", text: "Nem nướng", note: long ? "Đi luôn qua trưa, ghé ăn lúc nào tiện đường" : "" };
  if (leave < H(12)) d2.push({ name: "Trước trưa", when: gone, rows: [...pack, ...home] });
  else if (leave <= H(14)) d2.push({ name: "Trưa", when: gone, rows: [noonMeal, ...pack, ...home] });
  else {
    d2.push({ name: "Trưa", rows: [noonMeal] });
    if (!long && second.length > 1) d2.push(outing(first.length + 1));
    d2.push(night ? { name: "Tối", when: gone, rows: [...pack, { k: "eat", text: "Bún hoặc cơm trong chợ", note: "" }, ...home] } : { name: "Cuối chiều", when: gone, rows: [...pack, ...home] });
  }

  const meals = new Set(["toi1", "sang2", ...(early ? ["sang1"] : []), ...(lunch ? ["trua1"] : []), ...(st.p.includes("chodem") ? ["cho"] : []), ...(leave >= H(12) ? ["trua2"] : []), ...(night ? ["toi2"] : [])]);
  return {
    days: [d1.filter((x) => x.rows.length), d2], left: plan.left.flatMap((u) => (u.both ? [u.id, "truclam"] : [u.id])), meals, nap, early, lunchOnRoad: !lunch && !here,
    long, mine, lists: plan.slots.map((x) => x.rows.map((r) => r.unit.id)),
  };
}

/** Dời một nơi lên hoặc xuống một bậc, hết buổi thì sang buổi kế. Trả về chuỗi để ghi vào xep, hoặc null khi đã ở đầu hay cuối. */
export function moved(plan, id, by) {
  const lists = plan.lists.map((x) => [...x]), s = lists.findIndex((x) => x.includes(id)), i = lists[s].indexOf(id), to = i + by;
  if (to >= 0 && to < lists[s].length) [lists[s][i], lists[s][to]] = [lists[s][to], lists[s][i]];
  else if (!lists[s + by]) return null;
  else { lists[s].splice(i, 1); lists[s + by][by < 0 ? "push" : "unshift"](id); }
  return `${plan.long ? 1 : 0}:${lists.map((x) => x.join(".")).join("_")}`;
}

/** Vì sao một nơi không vào được lịch, và đổi gì thì kịp: { why, fix: { text, change } } */
export function explain(st, plan, id) {
  const with2 = paired(st.p) && (id === "cap-treo-da-lat" || id === "truclam"), m = [...new Set([...st.m, id])];
  const better = (change) => { const r = schedule({ ...st, m, ...change }, 24); return !r.left.includes(id) && r.left.every((x) => plan.left.includes(x)); };
  const alone = !schedule({ ...st, p: with2 ? ["cap-treo-da-lat", "truclam"] : [id], m: [], xep: "" }, 6).left.length;
  const seen = plan.lists.flat().filter((x) => !st.m.includes(x));
  const swap = alone && [...seen].sort((a, b) => visit(st, b).play - visit(st, a).play).slice(0, 5).map((x) => [x, { p: st.p.filter((y) => y !== x) }]).find(([, change]) => better(change));
  const u = visit(st, id), need = (with2 ? visit(st, "truclam").play + RIDE : u.play) + u.wait + 2 * legRange(BASE, at(id), WHEN[st.g].jam)[1];
  const open = (st.g === "cuoi" && PLACES[id].weekend) || PLACES[id].open;
  const why = alone ? "Hai ngày đã kín giờ." : `Mở cửa ${clock(open[0][0])} đến ${clock(open.at(-1)[1])}, cả đi lẫn ghé mất chừng ${lasts(need)}. Không buổi nào đủ.`;
  const other = [st.nd !== "nhieu" && ["Ghé nhanh hơn thì kịp", { nd: "nhieu" }], (st.x === "sang" || st.x === "rieng") && !st.den && ["Đi xe đêm thì kịp", { x: "dem" }], st.g !== "thuong" && !st.ngay && ["Đi ngày thường thì kịp", { g: "thuong" }]].filter(Boolean);
  const hit = swap ? [`Bỏ ${nameOf(swap[0])} thì kịp`, swap[1]] : other.find(([, change]) => better({ ...change, xep: "" }));
  if (hit) return { why, fix: { text: hit[0], change: { m, ...(swap ? {} : { xep: "" }), ...hit[1] } } };
  // Không có cách đổi nào trọn vẹn thì cho khách ưu tiên nơi này, nơi khác sẽ bị đẩy ra
  return { why, fix: alone && !st.m.includes(id) ? { text: "Xếp nơi này trước", change: { m, xep: "" } } : null };
}
