#!/usr/bin/env node
// Dạo Việt — Bộ kiểm thử thuật toán lập lịch trình, tính chi phí, xác thực và hồ sơ booking.
// Chạy độc lập bằng Node 20+: node scripts/test-booking-planner.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Giả lập tối thiểu các biến môi trường trình duyệt cho ES modules thuần
const storage = new Map();
globalThis.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
  removeItem: (k) => storage.delete(k),
  clear: () => storage.clear(),
};
globalThis.location = { href: "http://127.0.0.1:4189/da-lat-2-ngay-1-dem.html", search: "", pathname: "/da-lat-2-ngay-1-dem.html" };
globalThis.window = { addEventListener: () => {} };
globalThis.document = { documentElement: {} };
globalThis.getComputedStyle = () => ({ getPropertyValue: () => "#f4efe6" });
globalThis.fetch = async (url) => {
  const clean = String(url).replace(/^\.\//, "").replace(/^\//, "").split("?")[0];
  const full = path.join(REPO, clean);
  const text = fs.readFileSync(full, "utf8");
  return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
};

const { loadCoreData } = await import(pathToFileURL(path.join(REPO, "js/app/data.js")).href);
await loadCoreData();

const gia = await import(pathToFileURL(path.join(REPO, "js/app/gia-da-lat.js")).href);
const tc = await import(pathToFileURL(path.join(REPO, "js/app/tinh-chuyen.js")).href);
const hs = await import(pathToFileURL(path.join(REPO, "js/app/ho-so-booking.js")).href);

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`PASS: ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL: ${name}\n  ${err?.message || err}`);
  }
}

/* ---------- 1. Trạng thái mặc định & khớp tổng ---------- */
test("1. Default 2N1Đ trip produces consistent bill, per-person, and schedule", () => {
  const st = tc.freshState();
  assert.equal(tc.tripDays(st), 2);
  assert.equal(tc.tripNights(st), 1);
  const plan = tc.schedule(st);
  assert.equal(plan.invalid, false);
  const b = tc.bill(st, plan);
  assert.equal(b.invalid, false);
  assert.equal(plan.days.length, 2);
  assert.equal(plan.left.length, 0);
  const recomputedLo = b.groups.reduce((s, g) => s + g.sum[0], 0);
  const recomputedHi = b.groups.reduce((s, g) => s + g.sum[1], 0);
  assert.deepEqual(b.sum, [recomputedLo, recomputedHi]);
  assert.equal(b.perPerson[0], Math.round(b.sum[0] / tc.people(st)));
});

/* ---------- 2. [Review #1] Giới hạn khoảng ngày (không tự cắt ngầm) ---------- */
test("2. Date range 2027-01-01 to 2027-01-10 rejects instead of silently clamping to 4 nights", () => {
  const st = tc.fromQuery(new URLSearchParams("ngay=2027-01-01&ngayve=2027-01-10"));
  assert.equal(tc.tripNights(st), 9, "tripNights must report real 9 nights instead of silently clamping to 4");
  const check = tc.validateTrip(st);
  assert.equal(check.ok, false);
  assert.ok(check.errors.some((e) => e.code === "date_max"));
  const fix = check.errors.find((e) => e.code === "date_max").fix;
  assert.equal(fix.change.ngayve, "2027-01-05");

  const plan = tc.schedule(st);
  assert.equal(plan.invalid, true);
  assert.equal(plan.days.length, 0);
  const b = tc.bill(st, plan);
  assert.equal(b.invalid, true);
  const dossier = hs.buildBookingDossier(st, plan, b);
  assert.equal(dossier.status, "invalid_trip_inputs");
  assert.equal(dossier.itinerary.length, 0);

  // Áp dụng nút sửa 1 chạm -> 5 ngày 4 đêm hợp lệ
  Object.assign(st, fix.change);
  assert.equal(tc.validateTrip(st).ok, true);
  assert.equal(tc.tripDays(st), 5);
  assert.equal(tc.tripNights(st), 4);
  const validPlan = tc.schedule(st);
  assert.equal(validPlan.invalid, false);
  assert.equal(validPlan.days.length, 5);
});

test("3. Reversed date range (end before start) fails validation cleanly", () => {
  const st = tc.fromQuery(new URLSearchParams("ngay=2027-01-10&ngayve=2027-01-05"));
  const check = tc.validateTrip(st);
  assert.equal(check.ok, false);
  assert.ok(check.errors.some((e) => e.code === "date_order"));
  assert.equal(tc.schedule(st).invalid, true);
});

/* ---------- 3. [Review #2] Xác thực giờ chuyến đi trong ngày ---------- */
test("4. Same-day trip arriving 18:00 and leaving 10:00 fails validation and creates no schedule", () => {
  const st = tc.freshState();
  st.ngay = "2027-03-10";
  st.ngayve = "2027-03-10";
  st.x = "rieng";
  st.den = 18 * 60;
  st.di = 10 * 60;
  const check = tc.validateTrip(st);
  assert.equal(check.ok, false);
  assert.ok(check.errors.some((e) => e.code === "time_order"));
  const plan = tc.schedule(st);
  assert.equal(plan.invalid, true);
  assert.equal(plan.days.length, 0);
  assert.equal(tc.bill(st, plan).invalid, true);
});

/* ---------- 4. [Review #3] Phân biệt giờ đáp, giờ tới trung tâm, giờ bay về & đệm sân bay ---------- */
test("5. Flight mode distinguishes landing, city arrival, city departure, and return flight with buffers", () => {
  const st = tc.freshState();
  st.x = "bay";
  st.tu = "hn";
  st.den = 10 * 60; // đáp 10:00
  st.di = 14 * 60;  // bay về 14:00 -> rời phố ~11:45 (trước bữa trưa!)
  const hrs = tc.hours(st);
  assert.equal(hrs.arrive, 10 * 60);
  assert.equal(hrs.cityArrive, 10 * 60 + 90, "City arrival should add 90 min baggage + 28km transfer buffer");
  assert.equal(hrs.leave, 14 * 60);
  assert.equal(hrs.cityLeave, 14 * 60 - 135, "City leave should subtract 135 min airport transfer + check-in buffer");

  const plan = tc.schedule(st);
  assert.equal(plan.invalid, false);
  // Ngày 2 rời phố lúc 11:45 -> KHÔNG được xếp bữa trưa hay buổi chiều chồng lên giờ ra sân bay
  const day2 = plan.days[1];
  assert.ok(!plan.meals.has("trua2"), "Flight at 14:00 (leave city 11:45) must not schedule lunch overlapping airport departure");
  assert.ok(!day2.some((p) => p.name === "Buổi chiều"), "Flight at 14:00 must not schedule afternoon sightseeing");
  assert.ok(day2.some((p) => p.rows.some((r) => String(r.text || "").includes("Liên Khương"))), "Must show airport transfer step");

  // Chuyến đi trong ngày đáp 12:00, bay về 14:00 -> quá ngắn sau khi trừ đệm sân bay
  const stShort = tc.freshState();
  stShort.ngay = "2027-03-10";
  stShort.ngayve = "2027-03-10";
  stShort.x = "bay";
  stShort.den = 12 * 60;
  stShort.di = 14 * 60;
  const shortCheck = tc.validateTrip(stShort);
  assert.equal(shortCheck.ok, false);
  assert.ok(shortCheck.errors.some((e) => e.code === "time_too_short"));
});

/* ---------- 5. [Review #4] Kiểm tra sức chứa phòng & sức chứa tự nhập ---------- */
test("6. roomOf() warns when 6 guests choose 1 homestay room (cap 2) and supports custom room capacity (osuc)", () => {
  const st = tc.freshState();
  st.n = 6;
  st.o = "homestay";
  st.oph = 1; // 1 phòng × 2 khách = 2 < 6!
  const r1 = tc.roomOf(st);
  assert.equal(r1.capacity, 2);
  assert.equal(r1.underCapacity, true);
  assert.equal(r1.minRooms, 3);

  const plan = tc.schedule(st);
  const b1 = tc.bill(st, plan);
  const capWarn = b1.warnings.find((w) => w.kind === "stay_capacity");
  assert.ok(capWarn, "Must emit stay_capacity warning when 6 guests select 1 room of capacity 2");
  assert.equal(capWarn.fixRooms, 3);

  // Khách nhập sức chứa thực tế của căn phòng/villa là 6 người -> hết cảnh báo
  st.osuc = 6;
  const r2 = tc.roomOf(st);
  assert.equal(r2.capacity, 6);
  assert.equal(r2.underCapacity, false);
  const b2 = tc.bill(st, plan);
  assert.ok(!b2.warnings.some((w) => w.kind === "stay_capacity"));
});

/* ---------- 6. [Review #5] Số hành khách ô tô trừ ghế tài xế & đoàn > 15 người ---------- */
test("7. CARS separates totalSeats vs passengers (4->4, 7->6, 16->15) and groups >15 recommend multiple vehicles", () => {
  assert.equal(gia.CARS[4].totalSeats, 5);
  assert.equal(gia.CARS[4].passengers, 4);
  assert.equal(gia.CARS[7].totalSeats, 7);
  assert.equal(gia.CARS[7].passengers, 6);
  assert.equal(gia.CARS[16].totalSeats, 16);
  assert.equal(gia.CARS[16].passengers, 15);

  // 4 người vừa 1 xe 4 chỗ, 5 người mới cần xe 7 chỗ
  assert.deepEqual(tc.recommendedCar(4), { size: 4, count: 1, maxPerCar: 4, needMultiple: false });
  const st4 = tc.fromQuery(new URLSearchParams("g=cuoi&n=4&d=oto&c=4"));
  const ride4 = tc.bill(st4, tc.schedule(st4)).groups.find((g) => g.key === "ride");
  assert.deepEqual(ride4.sum, [1800000, 2200000]);
  assert.deepEqual(tc.recommendedCar(5), { size: 7, count: 1, maxPerCar: 6, needMultiple: false });
  assert.deepEqual(tc.recommendedCar(7), { size: 16, count: 1, maxPerCar: 15, needMultiple: false });

  // Đoàn 17 người (n=12, k=5) -> PHẢI gợi ý 2 xe 16 chỗ, KHÔNG gợi ý 1 xe
  const rec17 = tc.recommendedCar(17);
  assert.equal(rec17.size, 16);
  assert.equal(rec17.count, 2);
  assert.equal(rec17.needMultiple, true);

  const st17 = tc.freshState();
  st17.n = 12;
  st17.k = 5;
  st17.d = "oto";
  st17.c = 16;
  const b17 = tc.bill(st17, tc.schedule(st17));
  const ride17 = b17.groups.find((g) => g.key === "ride");
  assert.match(ride17.rows[0].how, /× 2 xe \(tối đa 15 khách\/xe\) × 2 ngày/);
  assert.deepEqual(ride17.sum, [6000000, 6800000]);
  assert.ok(!b17.blanks.some((x) => x.key === "xe"), "Xe 16 chỗ đã có giá thì không nằm ở khoản chưa cộng");
  assert.ok(b17.warnings.some((w) => w.kind === "car_multi"), "Should emit car_multi note for >15 guests");
});

/* ---------- 7. [Review #6] Khử trùng lặp ID trong tham số xep trên URL ---------- */
test("8. URL parameter xep deduplicates repeated place IDs (p=xuanhuong&xep=0:xuanhuong.xuanhuong___)", () => {
  const st = tc.fromQuery(new URLSearchParams("p=xuanhuong&xep=0:xuanhuong.xuanhuong___"));
  assert.equal(st.xep, "0:xuanhuong___");
  const plan = tc.schedule(st);
  const allPlaced = plan.days.flat().flatMap((part) => part.rows.filter((r) => r.id).map((r) => r.id));
  assert.deepEqual(allPlaced, ["xuanhuong"], `Expected strictly 1 xuanhuong, got ${JSON.stringify(allPlaced)}`);

  // Phòng vệ trực tiếp nếu ai đó gán state.xep trùng lặp trong bộ nhớ rồi gọi schedule()
  st.xep = "0:xuanhuong.xuanhuong_xuanhuong__";
  const plan2 = tc.schedule(st);
  const allPlaced2 = plan2.days.flat().flatMap((part) => part.rows.filter((r) => r.id).map((r) => r.id));
  assert.deepEqual(allPlaced2, ["xuanhuong"]);
});

/* ---------- 8. [Review #7] Tách ghi chú riêng tư yc khỏi liên kết chia sẻ công khai ---------- */
test("9. Private note yc is never serialized to public URL query or parsed from URL", () => {
  const st = tc.freshState();
  st.yc = "SĐT 0901234567 - cần phòng tầng 1";
  const q = tc.toQuery(st);
  assert.equal(q.has("yc"), false, "toQuery() must never include private yc parameter");
  assert.ok(!String(q).includes("0901234567"));

  // Kể cả khi URL cũ có ?yc=..., fromQuery() phải bỏ qua không đọc vào state
  const fromMalicious = tc.fromQuery(new URLSearchParams("n=3&yc=secret-phone-number"));
  assert.equal(fromMalicious.yc, "");

  // Nhưng bản nháp cục bộ vẫn giữ privateNotes riêng biệt với shareQuery
  const dossier = hs.buildBookingDossier(st, tc.schedule(st), tc.bill(st, tc.schedule(st)));
  assert.ok(!dossier.shareQuery.includes("yc="));
  assert.equal(dossier.privateNotes, st.yc);
  const saved = hs.saveDraft("Nháp riêng tư", dossier);
  assert.equal(saved.item.privateNotes, st.yc);
  assert.ok(!saved.item.query.includes("yc="));
  hs.deleteDraft(saved.item.id);
});

/* ---------- 9. [Review #8] Nguồn thực tế (official vs secondary) & ước tính khoảng cách ---------- */
test("10. Provenance distinguishes official provider sources vs secondary articles and discloses Haversine estimates", () => {
  assert.equal(gia.SRC.futa[2], "official");
  assert.equal(gia.SRC.larita[2], "official");
  assert.equal(gia.SRC.cap[2], "official");
  assert.equal(gia.SRC.mon[2], "secondary");
  assert.equal(gia.SRC.tlty[2], "secondary");

  const st = { ...tc.freshState(), ngay: "2027-03-08", ngayve: "2027-03-09" };
  const plan = tc.schedule(st);
  const b = tc.bill(st, plan);
  assert.ok(b.officialRows > 0 && b.secondaryRows > 0);
  const dossier = hs.buildBookingDossier(st, plan, b);
  assert.ok(dossier.meta.dataDisclaimers.some((t) => t.includes("chim bay")));
  assert.ok(dossier.meta.dataDisclaimers.some((t) => t.includes("2027")));
  const txt = hs.dossierToText(dossier);
  assert.ok(txt.includes("chim bay"));
});

/* ---------- 10. Chính sách giá trẻ em theo từng dịch vụ ---------- */
test("11. Child ticket policy follows each attraction's own height and age rule", () => {
  const st = tc.freshState();
  st.n = 2;
  st.k = 3;
  st.be = [
    { h: "u100", a: "u2" },
    { h: "h100_120", a: "a6_11" },
    { h: "h132_140", a: "a6_11" },
  ];
  const [capSum, capHow] = tc.ticket(st, tc.priceOf(st, "cap-treo-da-lat"));
  assert.deepEqual(capSum, [2 * 150000 + 2 * 120000, 2 * 150000 + 2 * 120000]);
  assert.deepEqual(tc.ticket(st, tc.priceOf(st, "datanla"))[0], [2 * 80000 + 2 * 50000, 2 * 80000 + 2 * 50000]);
  assert.deepEqual(tc.ticket(st, tc.priceOf(st, "langbiang"))[0], [2 * 50000 + 2 * 25000, 2 * 50000 + 2 * 25000]);
  // Dinh III: nguồn chỉ ghi giá trẻ em dưới 1m2, không ghi miễn vé
  assert.deepEqual(tc.ticket(st, tc.priceOf(st, "dinh"))[0], [3 * 60000 + 2 * 40000, 3 * 60000 + 2 * 40000]);
  assert.ok(capHow.includes("dưới 1m"));

  const [tltySum] = tc.ticket(st, tc.priceOf(st, "thunglungtinhyeu"));
  assert.deepEqual(tltySum, [2 * 250000 + 2 * 125000, 2 * 250000 + 2 * 150000]);

  const [gaSum] = tc.ticket(st, tc.priceOf(st, "ga"));
  assert.deepEqual(gaSum, [3 * 50000, 3 * 50000]);
  const kid = (h, a) => tc.ticket({ ...st, k: 1, be: [{ h, a }] }, tc.priceOf(st, "ga"));
  assert.deepEqual(kid("h120_132", "a6_11")[0], [100000, 100000]);
  assert.match(kid("h120_132", "a6_11")[1], /dưới 6 tuổi hoặc dưới 1m32/);
  assert.deepEqual(kid("h132_140", "a2_5")[0], [100000, 100000]);
  assert.match(kid("h132_140", "a6_11")[1], /trẻ từ 1m32/);
  // Link cũ còn mức "1m2 – dưới 1m4" vẫn mở được, lấy nửa cao hơn
  assert.equal(tc.fromQuery(new URLSearchParams("k=1&be=h120_140:a6_11")).be[0].h, "h132_140");
});

/* ---------- Khoản lớn chưa có giá phải nói ngay cạnh tổng ---------- */
test("21. Bill names the big items still missing; weekday cable car stops at 11:45 for lunch", () => {
  const lacks = (q, cfg = gia.DALAT_CONFIG) => { const st = tc.fromQuery(new URLSearchParams(q)); return tc.bill(st, tc.schedule(st, cfg), cfg).lacks; };
  assert.deepEqual(lacks("g=cuoi"), ["vé xe khách chiều về"]);
  assert.deepEqual(lacks("g=cuoi&n=10&o=villa"), ["tiền phòng", "vé xe khách chiều về"]);
  assert.deepEqual(lacks("g=cuoi&n=10&o=villa&gp=3000000&ve=300000"), []);
  assert.deepEqual(lacks("g=cuoi&n=5&d=oto&c=7&o=homestay&ve=300000"), ["tiền phòng"]);
  // Vùng nào chưa có giá xe thì vẫn phải nhắc
  const noCar = { ...gia.DALAT_CONFIG, cars: { ...gia.CARS, 7: { ...gia.CARS[7], day: null } } };
  assert.deepEqual(lacks("g=cuoi&n=5&d=oto&c=7&o=homestay&ve=300000", noCar), ["tiền phòng", "thuê ô tô"]);
  assert.deepEqual(lacks("g=cuoi&n=5&d=oto&c=7&them=xe:2400000&ve=300000"), []);
  assert.deepEqual(lacks("g=cuoi&x=bay&vd=900000"), ["vé máy bay chiều về"]);
  assert.deepEqual(lacks("g=cuoi&tu=dn"), ["vé xe khách"]);
  assert.deepEqual(gia.PLACES["cap-treo-da-lat"].open[0], [7 * 60 + 30, 11 * 60 + 45]);
});

test("Cu Lan Village keeps its place in a shared plan and shows the child fare assumption", () => {
  const id = "lang-cu-lan";
  const st = tc.fromQuery(new URLSearchParams(`p=${id}&n=2&k=1&g=cuoi`));
  assert.deepEqual(tc.fromQuery(tc.toQuery(st)).p, [id]);
  const [amount, note] = tc.ticket(st, tc.priceOf(st, id));
  assert.deepEqual(amount, [600000, 600000]);
  assert.match(note, /chưa xác minh giá trẻ em/);
  assert.equal(gia.SRC[gia.PLACES[id].src][2], "official");
  assert.deepEqual(gia.PLACES[id].open, [[450, 1020]]);
  assert.deepEqual(gia.PLACES[id].weekend, [[450, 1050]]);
  assert.deepEqual(gia.PLACES[id].holidayOpen, [[450, 1050]]);
  assert.ok(tc.schedule(st).lists.flat().includes(id));
});

test("Puppy Farm keeps the day ticket and both height boundaries in shared plans", () => {
  const id = "puppy-farm";
  const st = tc.fromQuery(new URLSearchParams(`p=${id}&n=2&k=1`));
  assert.deepEqual(tc.fromQuery(tc.toQuery(st)).p, [id]);
  const price = tc.priceOf(st, id);
  const family = (...heights) => tc.ticket({ ...st, k: heights.length, be: heights.map(h => ({ h, a: "a6_11" })) }, price);
  assert.deepEqual(family()[0], [240000, 240000]);
  assert.deepEqual(family("u100")[0], [240000, 310000]);
  assert.deepEqual(family("h100_120")[0], [310000, 310000]);
  assert.deepEqual(family("h120_132")[0], [310000, 360000]);
  assert.deepEqual(family("h132_140")[0], [360000, 360000]);
  assert.deepEqual(family("u100", "u100", "h120_132")[0], [310000, 500000]);
  assert.match(family("u100")[1], /90–130 cm/);
  assert.deepEqual(gia.PLACES[id].open, [[450, 1050]]);
  assert.equal(gia.SRC[price.src][2], "secondary");
  assert.ok(tc.schedule(st).lists.flat().includes(id));
  assert.ok(!gia.PLACES["lang-hoa-van-thanh"]);
});

/* ---------- 11. Xuất phát ngoài TP.HCM & lưu trú không bịa giá ---------- */
test("12. Non-TP.HCM origins never auto-add HCM bus fare; homestay/villa/resort never fabricate prices", () => {
  for (const tu of ["hn", "dn", "nt", "ct", "khac"]) {
    const st = tc.freshState();
    st.x = "dem";
    st.tu = tu;
    if (tu === "khac") st.tuten = "Quy Nhơn";
    const plan = tc.schedule(st);
    const b = tc.bill(st, plan);
    const way = b.groups.find((g) => g.key === "way");
    assert.deepEqual(way.sum, [0, 0]);
    assert.deepEqual(way.rows.map((r) => [r.id, r.none]), [["way-vd", true], ["way-ve", true]]);
    const allText = plan.days.flat().flatMap((p) => p.rows.map((r) => `${r.text || ""} ${r.note || ""}`)).join(" ");
    assert.ok(!allText.includes("TP.HCM"));
  }
  for (const o of ["homestay", "villa", "resort", "khac"]) {
    const st = tc.freshState();
    st.o = o;
    st.gp = 0;
    const b = tc.bill(st, tc.schedule(st));
    assert.equal(b.groups.find((g) => g.key === "bed"), undefined);
    assert.ok(b.blanks.some((x) => x.field === "gp"));
  }
});

/* ---------- 12. Gom cụm hướng tuyến & giữ điểm bắt buộc ---------- */
test("13. Corridor anti-backtracking groups east/south routes and preserves starred must-visits", () => {
  const stC = tc.freshState();
  stC.x = "dem";
  stC.g = "thuong";
  stC.nd = "nhieu";
  stC.p = ["caudat", "linhphuoc", "datanla", "tuyenlam", "xuanhuong", "chodem"];
  const pC = tc.schedule(stC);
  const slotOf = (id) => {
    for (let d = 0; d < pC.days.length; d++) {
      for (let s = 0; s < pC.days[d].length; s++) {
        if (pC.days[d][s].rows.some((r) => r.id === id)) return `${d}-${s}`;
      }
    }
    return null;
  };
  assert.equal(slotOf("caudat"), slotOf("linhphuoc"));
  assert.equal(slotOf("datanla"), slotOf("tuyenlam"));

  const stM = tc.freshState();
  stM.p = Object.keys(gia.PLACES);
  stM.m = ["caudat", "langbiang", "linhphuoc"];
  const pM = tc.schedule(stM);
  const placed = pM.days.flat().flatMap((part) => part.rows.filter((r) => r.id).map((r) => r.id));
  for (const id of stM.m) assert.ok(placed.includes(id), `Must-visit ${id} must remain scheduled`);
  assert.ok(tc.explain(stM, pM, pM.left[0]).why.length > 0);
});

/* ---------- 13. Ma trận kiểm thử toàn diện 2.160 tổ hợp ---------- */
test("14. Exhaustive 2,160-combo matrix: valid combos have zero NaN/undefined/HH:MM leaks/lost places; invalid combos reject cleanly", () => {
  let validCount = 0, invalidCount = 0;
  const paces = Object.keys(gia.PACES);
  const modes = Object.keys(tc.MODES);
  const daysKinds = ["thuong", "cuoi", "le"];
  const daySpans = [
    ["", ""],
    ["2027-04-10", "2027-04-10"],
    ["2027-04-10", "2027-04-12"],
  ];
  for (const x of modes) {
    for (const g of daysKinds) {
      for (const nd of paces) {
        for (const [ngay, ngayve] of daySpans) {
          for (const den of [0, tc.ARRIVE[0], tc.ARRIVE[3], tc.ARRIVE[6]]) {
            for (const di of [0, tc.LEAVE[0], tc.LEAVE[2], tc.LEAVE[5]]) {
              const st = tc.freshState();
              st.x = x; st.g = g; st.nd = nd; st.ngay = ngay; st.ngayve = ngayve; st.den = den; st.di = di;
              const plan = tc.schedule(st);
              const b = tc.bill(st, plan);
              if (plan.invalid) {
                invalidCount++;
                assert.equal(b.invalid, true);
                assert.ok(plan.errors.length > 0);
                continue;
              }
              validCount++;
              assert.ok(Number.isFinite(b.sum[0]) && Number.isFinite(b.sum[1]));
              const placed = plan.days.flat().flatMap((part) => part.rows.filter((r) => r.id).map((r) => r.id));
              assert.equal(new Set([...placed, ...plan.left]).size, st.p.length, `Lost/dup for ${x}/${g}/${nd}/${ngay}/${den}/${di}`);
              for (const part of plan.days.flat()) {
                assert.equal(part.over || 0, 0);
                for (const r of part.rows) {
                  const txt = `${r.text || ""} ${r.note || ""}`;
                  assert.ok(!/undefined|NaN/.test(txt), `Bad text: ${txt}`);
                  if (/\b\d{1,2}:\d{2}\b/.test(txt)) {
                    assert.ok(/giữ đồ từ|nhận khách từ|trả phòng|nhận phòng|đóng cửa/.test(txt), `Unexpected HH:MM: ${txt}`);
                  }
                }
              }
              for (const gr of b.groups) {
                for (const r of gr.rows) {
                  const isUser = String(r.how || "").includes("bạn nhập");
                  const hasValidSrc = Boolean(r.src && gia.SRC[r.src] && gia.SRC[r.src][1].startsWith("https://"));
                  assert.ok(isUser || hasValidSrc || (r.none && r.sum[1] === 0), `Missing source: ${JSON.stringify(r)}`);
                }
              }
            }
          }
        }
      }
    }
  }
  console.log(`  Checked ${validCount + invalidCount} combinations (${validCount} valid, ${invalidCount} properly rejected as invalid).`);
});

/* ---------- 14. [Final Review #1] Chống lỗi prototype (p=constructor, p=__proto__, t=toString...) ---------- */
test("15. Prototype keys in URL (p=constructor, p=__proto__, t=toString, o=valueOf) never crash or leak into state", () => {
  for (const qs of [
    "p=constructor",
    "p=__proto__",
    "p=constructor.__proto__.toString.xuanhuong&t=constructor.valueOf&m=__proto__&o=constructor&g=toString&x=valueOf&xep=0:constructor.__proto__._",
  ]) {
    const st = tc.fromQuery(new URLSearchParams(qs));
    assert.ok(!st.p.includes("constructor") && !st.p.includes("__proto__") && !st.p.includes("toString"));
    assert.ok(!st.t.includes("constructor") && !st.t.includes("valueOf"));
    assert.ok(!st.m.includes("__proto__"));
    const plan = tc.schedule(st);
    const b = tc.bill(st, plan);
    const d = hs.buildBookingDossier(st, plan, b);
    assert.equal(plan.invalid, false);
    assert.equal(b.invalid, false);
    assert.equal(d.status, "missing_dates");
  }
  // Defense-in-depth nếu gọi trực tiếp với ID prototype
  const direct = tc.freshState();
  direct.p = ["constructor", "__proto__", "xuanhuong"];
  direct.t = ["toString"];
  const p2 = tc.schedule(direct);
  const b2 = tc.bill(direct, p2);
  assert.equal(p2.invalid, false);
  assert.equal(b2.invalid, false);
});

/* ---------- 15. [Final Review #2] Xác thực ngày lịch thực tế (loại 31/02, 29/02 năm không nhuận, 31/04) ---------- */
test("16. Real calendar validation rejects 2027-02-31, 2027-02-29, 2027-04-31 and accepts leap day 2028-02-29", () => {
  assert.equal(tc.isValidIsoDate("2027-02-31"), false);
  assert.equal(tc.isValidIsoDate("2027-02-29"), false);
  assert.equal(tc.isValidIsoDate("2027-04-31"), false);
  assert.equal(tc.isValidIsoDate("2027-13-01"), false);
  assert.equal(tc.isValidIsoDate("2028-02-29"), true);
  assert.equal(tc.isValidIsoDate("2027-03-10"), true);

  // URL có ngày không tồn tại -> không chấp nhận vào state
  const fromBad = tc.fromQuery(new URLSearchParams("ngay=2027-02-31&ngayve=2027-04-31"));
  assert.equal(fromBad.ngay, "");
  assert.equal(fromBad.ngayve, "");

  // Gán trực tiếp ngày không tồn tại -> validateTrip() chặn ngay với code date_invalid
  const directBad = tc.freshState();
  directBad.ngay = "2027-02-31";
  const check = tc.validateTrip(directBad);
  assert.equal(check.ok, false);
  assert.ok(check.errors.some((e) => e.code === "date_invalid"));
  assert.equal(tc.schedule(directBad).invalid, true);
});

/* ---------- 16. [Final Review #3] Chỉ nhập ngày kết thúc mà thiếu ngày khởi hành ---------- */
test("17. End date without start date fails validation clearly and suggests start date (2N1Đ)", () => {
  const st = tc.fromQuery(new URLSearchParams("ngayve=2027-03-12"));
  assert.equal(st.ngay, "");
  assert.equal(st.ngayve, "2027-03-12");
  const check = tc.validateTrip(st);
  assert.equal(check.ok, false);
  const err = check.errors.find((e) => e.code === "date_missing_start");
  assert.ok(err, "Must report date_missing_start when only ngayve is set");
  assert.equal(err.fix.change.ngay, "2027-03-11");
  assert.equal(tc.schedule(st).invalid, true);

  Object.assign(st, err.fix.change);
  assert.equal(tc.validateTrip(st).ok, true);
  assert.equal(tc.tripDays(st), 2);
  assert.equal(tc.tripNights(st), 1);
});

/* ---------- 17. [Final Review #4] Đồng bộ loại ngày theo lịch thực tế & phân biệt ghi đè thủ công ---------- */
test("18. Day type auto-syncs with actual dates in URL/draft/dossier and explicitly distinguishes manual override (gm=1)", () => {
  // 2027-01-01 là Tết Dương lịch -> kể cả URL truyền g=thuong mà không có gm=1 thì tự đồng bộ về lễ
  const stAuto = tc.fromQuery(new URLSearchParams("ngay=2027-01-01&ngayve=2027-01-02&g=thuong"));
  assert.equal(stAuto.g, "le");
  assert.equal(stAuto.gm, 0);
  const dtAuto = tc.effectiveDayType(stAuto);
  assert.equal(dtAuto.mode, "auto_from_dates");
  assert.equal(dtAuto.isOverride, false);
  const dAuto = hs.buildBookingDossier(stAuto, tc.schedule(stAuto), tc.bill(stAuto, tc.schedule(stAuto)));
  assert.equal(dAuto.trip.dayType, "le");
  assert.equal(dAuto.trip.dayTypeMode, "auto_from_dates");
  assert.equal(dAuto.trip.dayTypeManualOverride, false);

  // Khi khách chủ động ghi đè thủ công (gm=1) -> giữ g=thuong nhưng ghi rõ là manual_override và autoDayType="le"
  const stMan = tc.fromQuery(new URLSearchParams("ngay=2027-01-01&ngayve=2027-01-02&g=thuong&gm=1"));
  assert.equal(stMan.g, "thuong");
  assert.equal(stMan.gm, 1);
  const dtMan = tc.effectiveDayType(stMan);
  assert.equal(dtMan.mode, "manual_override");
  assert.equal(dtMan.isOverride, true);
  assert.equal(dtMan.autoG, "le");
  const qMan = tc.toQuery(stMan);
  assert.equal(qMan.get("g"), "thuong");
  assert.equal(qMan.get("gm"), "1");
  const dMan = hs.buildBookingDossier(stMan, tc.schedule(stMan), tc.bill(stMan, tc.schedule(stMan)));
  assert.equal(dMan.trip.dayType, "thuong");
  assert.equal(dMan.trip.dayTypeManualOverride, true);
  assert.equal(dMan.trip.autoDayType, "le");
  assert.ok(hs.dossierToText(dMan).includes("chọn thủ công"));
});

/* ---------- 18. [Final Review #5] Đồng bộ giới hạn 20 phòng giữa thuật toán, nút sửa nhanh và URL ---------- */
test("19. Room-count limit (MAX_ROOMS=20) stays synchronized for 20 guests across roomOf, URL round-trip, and dossier", () => {
  assert.equal(tc.MAX_ROOMS, 20);
  const st = tc.freshState();
  st.n = 12;
  st.k = 8; // 20 guests (max)
  st.o = "homestay";
  st.osuc = 1; // 1 guest/room -> needs 20 rooms
  st.oph = 1;
  const rShort = tc.roomOf(st);
  assert.equal(rShort.underCapacity, true);
  assert.equal(rShort.minRooms, 20);

  // Áp dụng nút sửa nhanh lên 20 phòng -> mở lại từ URL PHẢI giữ nguyên 20 phòng (không bị cắt còn 10)
  st.oph = rShort.minRooms;
  const q = tc.toQuery(st);
  assert.equal(q.get("oph"), "20");
  const restored = tc.fromQuery(q);
  assert.equal(restored.oph, 20);
  const rRestored = tc.roomOf(restored);
  assert.equal(rRestored.roomsCount, 20);
  assert.equal(rRestored.capacity, 20);
  assert.equal(rRestored.underCapacity, false);
});

/* ---------- 19. [Mục 7] Tách hồ sơ chuyến đi thành 3 phần riêng với trạng thái độc lập "Dự kiến" ---------- */
test("20. Booking dossier splits accommodation, transport, and tickets with independent 'Dự kiến' status", () => {
  const st = { ...tc.freshState(), ngay: "2027-03-08", ngayve: "2027-03-09" };
  const plan = tc.schedule(st);
  const b = tc.bill(st, plan);
  const d = hs.buildBookingDossier(st, plan, b);

  assert.equal(d.accommodation.status, "planned");
  assert.equal(d.accommodation.statusLabel, "Dự kiến");
  assert.equal(d.transport.status, "planned");
  assert.equal(d.transport.statusLabel, "Dự kiến");
  assert.equal(d.tickets.status, "planned");
  assert.equal(d.tickets.statusLabel, "Dự kiến");
  assert.equal(d.tickets.scheduledCount, d.places.scheduled.length);

  assert.deepEqual(
    d.serviceParts.map((p) => [p.key, p.status, p.statusLabel]),
    [
      ["accommodation", "planned", "Dự kiến"],
      ["transport", "planned", "Dự kiến"],
      ["tickets", "planned", "Dự kiến"],
    ],
  );

  // Tách 3 mục riêng trong bản văn bản xuất ra
  const txt = hs.dossierToText(d);
  assert.ok(txt.includes("3. LƯU TRÚ [Trạng thái: Dự kiến]"));
  assert.ok(txt.includes("4. XE & DI CHUYỂN [Trạng thái: Dự kiến]"));
  assert.ok(txt.includes("5. VÉ THAM QUAN [Trạng thái: Dự kiến]"));

  // Chuyến đi trong ngày (0 đêm) vẫn giữ trạng thái "Dự kiến" riêng cho từng phần
  const stDay = tc.freshState();
  stDay.ngay = "2027-04-10";
  stDay.ngayve = "2027-04-10";
  const pDay = tc.schedule(stDay);
  const dDay = hs.buildBookingDossier(stDay, pDay, tc.bill(stDay, pDay));
  assert.equal(dDay.accommodation.needed, false);
  assert.equal(dDay.accommodation.statusLabel, "Dự kiến");
  assert.equal(dDay.transport.statusLabel, "Dự kiến");
  assert.equal(dDay.tickets.statusLabel, "Dự kiến");
  assert.ok(d.transport.costRange[1] > 0, "Dossier transport.costRange must reflect actual way+ride bill");
  assert.ok(d.tickets.costRange[1] > 0, "Dossier tickets.costRange must reflect actual ticket bill");
});

/* ---------- 21. Kiểm tra missingRoom khớp với lacks ---------- */
test("22. bill().missingRoom flags overnight trips without room price and clears once gp is entered or on day trips", () => {
  for (const stay of ["homestay", "villa", "resort", "khac"]) {
    const st = tc.freshState();
    st.o = stay;
    st.gp = 0;
    const b = tc.bill(st, tc.schedule(st));
    assert.equal(b.missingRoom, true, `${stay} with gp=0 must flag missingRoom`);
    assert.ok(b.lacks.includes("tiền phòng"));
    st.gp = 1200000;
    const bPaid = tc.bill(st, tc.schedule(st));
    assert.equal(bPaid.missingRoom, false, `${stay} with gp>0 must clear missingRoom`);
    assert.ok(!bPaid.lacks.includes("tiền phòng"));
  }
  const stDefault = tc.freshState(); // larita has verified room price
  assert.equal(tc.bill(stDefault, tc.schedule(stDefault)).missingRoom, false);
  const stDay = tc.freshState();
  stDay.ngay = "2027-04-10";
  stDay.ngayve = "2027-04-10";
  stDay.o = "homestay";
  assert.equal(tc.bill(stDay, tc.schedule(stDay)).missingRoom, false, "0-night day trip never misses room");
});

/* ---------- 22. [Mục 1] Chuyến 3–5 ngày: gom nơi gần nhau cùng buổi & gợi ý 2–3 nơi ở buổi trống ---------- */
test("23. 3-to-5-day trips group nearby spots (Lam Vien & Xuan Huong) in the same session and suggest 2-3 places for empty slots", () => {
  for (const [ngay, ngayve, wantDays] of [
    ["2027-03-08", "2027-03-10", 3],
    ["2027-03-08", "2027-03-11", 4],
    ["2027-03-08", "2027-03-12", 5],
  ]) {
    const st = tc.freshState();
    st.ngay = ngay;
    st.ngayve = ngayve;
    const plan = tc.schedule(st);
    assert.equal(plan.invalid, false);
    assert.equal(plan.days.length, wantDays);

    const slotOf = (id) => plan.lists.findIndex((arr) => arr.includes(id));
    assert.ok(slotOf("xuanhuong") >= 0 && slotOf("lamvien") >= 0);
    assert.equal(slotOf("xuanhuong"), slotOf("lamvien"), `${wantDays}-day trip must group xuanhuong & lamvien in the same session`);

    const emptyParts = plan.days.flat().filter((part) => part.empty);
    assert.ok(emptyParts.length > 0, `${wantDays}-day trip with default 8 places should have empty sessions`);
    for (const ep of emptyParts) {
      assert.ok(ep.suggestions.length >= 2 && ep.suggestions.length <= 3, `Empty slot should suggest 2–3 places, got ${ep.suggestions.length}`);
      for (const sg of ep.suggestions) {
        assert.ok(!st.p.includes(sg.id), `Suggestion ${sg.id} must not already be picked`);
        assert.ok(!gia.PLACES[sg.id].night, `Daytime suggestion ${sg.id} must not be night-only`);
      }
    }
  }
});

/* ---------- 23. [Mục 2] Không giữ mô tả không nguồn ở homestay, villa, resort ---------- */
test("24. Category stays (homestay, villa, resort) contain no unsourced descriptions", () => {
  for (const key of ["homestay", "villa", "resort"]) {
    assert.equal(gia.STAYS[key].where, "");
    assert.equal(gia.STAYS[key].bag, "");
    assert.equal(gia.STAYS[key].kidPolicy, "");
    assert.equal(gia.STAYS[key].priceNote, "");
  }
});

/* ---------- 24. [Mục 3] Sửa từng dòng tiền (st.dong), đồng bộ tổng & URL, chặn khóa prototype ---------- */
test("25. Per-row price override (st.dong) updates row/group/total sums, round-trips via URL, and blocks prototype keys", () => {
  const st = tc.freshState();
  const plan = tc.schedule(st);
  const baseBill = tc.bill(st, plan);
  const eatBefore = baseBill.groups.find((g) => g.key === "eat");
  const row0 = eatBefore.rows[0];
  assert.ok(row0.id, "Every bill row must have a stable id");

  st.dong[row0.id] = 150000;
  const editedBill = tc.bill(st, plan);
  const eatAfter = editedBill.groups.find((g) => g.key === "eat");
  const editedRow = eatAfter.rows.find((r) => r.id === row0.id);
  assert.deepEqual(editedRow.sum, [150000, 150000]);
  assert.equal(editedRow.own, 150000);
  assert.ok(editedRow.how.includes("bạn nhập"));
  assert.equal(editedRow.src, undefined);

  const recomputedLo = editedBill.groups.reduce((s, g) => s + g.sum[0], 0);
  const recomputedHi = editedBill.groups.reduce((s, g) => s + g.sum[1], 0);
  assert.deepEqual(editedBill.sum, [recomputedLo, recomputedHi]);

  // Round-trip URL & chống prototype key
  const q = tc.toQuery(st);
  assert.equal(q.get("dong"), `${row0.id}:150000`);
  const restored = tc.fromQuery(new URLSearchParams(`dong=${row0.id}:150000.constructor:999999.__proto__:888888`));
  assert.equal(restored.dong[row0.id], 150000);
  assert.equal(tc.hasOwn(restored.dong, "constructor"), false);
  assert.equal(tc.hasOwn(restored.dong, "__proto__"), false);
});

/* ---------- 25. Thêm nhanh, chuyển buổi, bỏ: chỉ nơi đó đổi, các nơi khác đứng yên ---------- */
const editCases = [];
for (const [ngay, ngayve] of [["2027-03-08", "2027-03-09"], ["2027-03-08", "2027-03-10"], ["2027-03-06", "2027-03-09"], ["2027-03-08", "2027-03-12"]]) {
  for (const x of Object.keys(tc.MODES)) for (const nd of Object.keys(gia.PACES)) for (const preset of ["", ...Object.keys(gia.PRESETS)]) {
    const st = { ...tc.freshState(), ngay, ngayve, x, nd };
    st.g = tc.effectiveDayType(st).g;
    if (preset) st.p = tc.suggestPlaces(st, preset);
    editCases.push(st);
  }
}
const without = (lists, id) => lists.map((x) => x.filter((y) => y !== id));

test("26. A quick suggestion lands in the half-day that was tapped, keeps every other place where it was, and does not overrun", () => {
  let tapped = 0;
  for (const st of editCases.filter((_, i) => i % 3 !== 1)) {
    const plan = tc.schedule(st);
    for (const part of plan.days.flat()) for (const sg of part.suggestions || []) {
      const next = { ...st, ...tc.putInto(st, plan, sg.id, part.slot) }, after = tc.schedule(next);
      const say = `${st.ngayve}/${st.x}/${st.nd}/${sg.id} -> ${part.slot}`;
      assert.ok(after.mine, say);
      assert.deepEqual(after.lists[part.slot], [sg.id], say);
      assert.equal(after.slotInfo[part.slot].over > 10, false, say);
      assert.equal(after.slotInfo[part.slot].shut, 0, say);
      plan.lists.forEach((list, i) => list.forEach((id) => assert.ok(after.lists[i].includes(id), `${say}: ${id} moved`)));
      tapped++;
    }
  }
  assert.ok(tapped > 300, `only ${tapped}`);
  console.log(`  Tapped ${tapped} suggestions.`);
});

test("27. The half-day picker: every offered half-day really fits, nothing else changes half-day, and removing one place leaves the rest alone", () => {
  const seen = { here: 0, ok: 0, swap: 0, full: 0 };
  for (const st of editCases.filter((_, i) => i % 3 === 0)) {
    const plan = tc.schedule(st), ids = plan.lists.flat();
    ids.forEach((id, k) => {
      const from = plan.lists.findIndex((x) => x.includes(id)), picks = tc.slotChoices(plan, id);
      assert.equal(picks.filter((x) => x.state === "here").length, 1);
      picks.forEach((pick) => {
        const { slot, state, other, xep } = pick;
        seen[state]++;
        assert.equal(!!xep, state === "ok" || state === "swap");
        if (!xep || (slot + k) % 2) return;
        const after = tc.schedule({ ...st, xep }), say = `${st.ngayve}/${st.x}/${st.nd}/${id} -> ${slot} (${state})`;
        const want = plan.lists.map((x, i) => [...x.filter((y) => y !== id && y !== other), ...(i === slot ? [id] : []), ...(i === from && other ? [other] : [])].sort());
        assert.deepEqual(after.lists.map((x) => [...x].sort()), want, say);
        for (const i of other ? [slot, from] : [slot]) {
          assert.ok(after.slotInfo[i].over <= 10 && !after.slotInfo[i].shut, `${say}: over ${after.slotInfo[i].over}, shut ${after.slotInfo[i].shut}`);
          assert.ok(!plan.slotInfo[i].tight || i === from, say);
        }
      });
      const cut = tc.dropped(st, plan, id), after = tc.schedule({ ...st, ...cut });
      assert.ok(!cut.p.includes(id) && !after.lists.flat().includes(id));
      without(plan.lists, id).forEach((list, i) => assert.deepEqual(after.lists[i].filter((x) => list.includes(x)), list));
    });
  }
  console.log(`  Half-day picker: ${JSON.stringify(seen)}`);
  assert.ok(seen.ok > 300 && seen.swap > 100 && seen.full > 0, JSON.stringify(seen));
  // Bỏ cáp treo thì thiền viện Trúc Lâm vẫn ở buổi đó
  const st = { ...tc.freshState(), ngay: "2027-03-08", ngayve: "2027-03-09" }, plan = tc.schedule(st);
  const slot = plan.lists.findIndex((x) => x.includes("cap-treo-da-lat"));
  assert.ok(tc.schedule({ ...st, ...tc.dropped(st, plan, "cap-treo-da-lat") }).lists[slot].includes("truclam"));
});

/* ---------- 26. Hai vé riêng, ngày lên xe, bắt buộc đủ hai ngày ---------- */
test("28. Outbound and return tickets are always two rows with their own day; a missing price stays blank, never guessed", () => {
  const make = (q) => { const st = tc.fromQuery(new URLSearchParams(q)), plan = tc.schedule(st); return { st, plan, b: tc.bill(st, plan) }; };
  const rows = ({ b }) => b.groups.find((g) => g.key === "way").rows.filter((r) => /^way-v/.test(r.id));
  const day = "ngay=2027-03-08&ngayve=2027-03-10";
  const bus = make(day);
  assert.deepEqual(rows(bus).map((r) => [r.id, r.sum[0], !!r.none]), [["way-vd", 640000, false], ["way-ve", 0, true]]);
  // Xe đêm tới sáng Thứ Hai 8/3 thì phải lên xe từ tối Chủ Nhật 7/3
  assert.match(rows(bus)[0].how, /tối Chủ Nhật 7\/3/);
  assert.match(rows(bus)[1].how, /tối Thứ Tư 10\/3/);
  assert.match(rows(make(`${day}&x=sang&di=720`))[0].how, /sáng Thứ Hai 8\/3/);
  assert.equal(tc.travelDays(tc.fromQuery(new URLSearchParams("ngay=2027-01-01&ngayve=2027-01-02"))).go.iso, "2026-12-31");
  // Nhập giá về thì hết thiếu; nhập cả mục cũng vậy
  assert.ok(!make(`${day}&ve=300000`).b.blanks.some((x) => x.field === "ve"));
  assert.ok(!make(`${day}&sua=way:1200000`).b.lacks.length);
  assert.deepEqual(rows(make(`${day}&x=bay`)).map((r) => !!r.none), [true, true]);
  // Sửa dòng "chưa có giá" qua link cũng không lén cộng tiền
  assert.equal(rows(make(`${day}&dong=way-ve:999000`))[1].sum[1], 0);
  const d = hs.buildBookingDossier(bus.st, bus.plan, bus.b);
  assert.deepEqual(d.transport.legs.map((x) => [x.direction, x.date, x.totalRange]), [["outbound", "2027-03-07", [640000, 640000]], ["return", "2027-03-10", null]]);
  assert.match(hs.dossierToText(d), /Vé xe khách chiều về: tối Thứ Tư 10\/3, chưa có giá/);
});

test("29. The trip file needs both dates; early arrival is a reminder, not a cost or a choice", () => {
  const file = (q) => { const st = tc.fromQuery(new URLSearchParams(q)), plan = tc.schedule(st); return hs.buildBookingDossier(st, plan, tc.bill(st, plan)); };
  assert.deepEqual(file("").missingDates, ["ngày tới", "ngày rời"]);
  assert.equal(file("ngay=2027-03-08").status, "missing_dates");
  assert.match(hs.dossierToText(file("ngay=2027-03-08")), /Chưa chọn ngày rời/);
  assert.equal(file("ngay=2027-03-08&ngayve=2027-03-09").status, "local_draft_ready");
  // Link cũ có "vào phòng sớm" và giờ xe đêm tới: mở được, tính như gửi đồ miễn phí
  const old = tc.fromQuery(new URLSearchParams("s=som&den=600&ngay=2027-03-08&ngayve=2027-03-09")), now = tc.fromQuery(new URLSearchParams("ngay=2027-03-08&ngayve=2027-03-09"));
  assert.deepEqual(tc.bill(old, tc.schedule(old)).sum, tc.bill(now, tc.schedule(now)).sum);
  assert.equal(tc.toQuery(old, new URLSearchParams("s=som")).has("s"), false);
  assert.equal(tc.fromQuery(new URLSearchParams("x=bay&den=600")).den, 600);
  assert.deepEqual(tc.schedule(now).days[0][0].heed, { early: true, late: "buổi sáng" });
  assert.equal(tc.schedule(tc.fromQuery(new URLSearchParams("x=san"))).days[0][0].heed, undefined);
});

/* ---------- Rà lỗi 31/12/2026: đường xa, tới khuya, xe máy, giá nhập tay ---------- */
const tripOf = (o) => { const st = { ...tc.freshState(), ngay: "2027-03-08", ngayve: "2027-03-09", ...o }; tc.syncKids(st); const plan = tc.schedule(st); return { st, plan, b: tc.bill(st, plan) }; };
const rowsOf = (b) => b.groups.flatMap((g) => g.rows);
const textOf = (parts) => parts.map((p) => `[${p.name}|${p.when || ""}] ${p.rows.map((r) => `${r.id ? tc.nameOf(r.id) : r.text} (${r.note || ""})`).join(" + ")}`).join(" / ");

test("30. Morning coach and own car arrive and leave according to the length of the road from each origin", () => {
  const at = (o) => tc.hours({ ...tc.freshState(), ngay: "2027-03-08", ngayve: "2027-03-09", ...o });
  assert.deepEqual([at({ x: "sang" }).arrive, at({ x: "rieng" }).leave], [13 * 60 + 30, 12 * 60 + 45], "TP.HCM giữ nguyên mốc cũ");
  for (const x of ["sang", "rieng"]) {
    for (const [tu, o] of Object.entries(gia.ORIGINS)) {
      if (!o.roadHours) continue;
      const road = at({ x, tu }).arrive - 6 * 60;
      assert.ok(road >= o.roadHours * 60 && road <= o.roadHours * 60 * 1.2, `${tu}: ngày thường tới sau ${road} phút`);
    }
  }
  for (const tu of Object.keys(gia.ORIGINS)) for (const [g, ngay] of [["thuong", "2027-03-08"], ["cuoi", "2027-03-13"], ["le", "2027-04-30"]]) for (const x of ["sang", "rieng"]) {
    const { arrive } = at({ x, tu, g, ngay, ngayve: ngay });
    assert.ok(arrive >= 9 * 60 && arrive <= 23 * 60 + 30, `${tu} ${g} ${x}: tới lúc ${arrive} phút`);
  }
  assert.ok(at({ x: "sang", tu: "nt" }).arrive < at({ x: "sang", tu: "hcm" }).arrive && at({ x: "sang", tu: "hcm" }).arrive < at({ x: "sang", tu: "dn" }).arrive);
  for (const [tu, o] of Object.entries(gia.ORIGINS)) {
    const { leave } = at({ x: "rieng", tu });
    assert.ok(leave >= 7 * 60 && leave <= 15 * 60, `${tu}: xe nhà rời lúc ${leave}`);
    if (o.roadHours) assert.ok(leave + o.roadHours * 60 <= 20 * 60 + 15, `${tu}: về tới nhà quá khuya`);
  }
});

test("31. Arriving late at night: dinner on the road, no bike that evening, night market moves to the second evening or is left out with a reason", () => {
  const far = tripOf({ x: "sang", tu: "dn", ngayve: "2027-03-10" });
  assert.ok(!far.plan.meals.has("toi1") && far.plan.dinnerOnRoad && far.plan.rideDays === 2);
  assert.doesNotMatch(textOf(far.plan.days[0]), /Chợ đêm|Lẩu gà|xe máy/);
  assert.match(textOf(far.plan.days[1]), /Nhận xe máy.*Chợ đêm/s);
  assert.ok(far.b.blanks.some((x) => x.text === "Ăn trưa, ăn tối dọc đường"));
  assert.match(rowsOf(far.b).find((r) => r.id === "ride-may").how, /× 2 ngày/);
  const own = tripOf({ x: "rieng", tu: "dn" });
  assert.ok(own.plan.left.includes("chodem") && !own.plan.meals.has("cho"));
  assert.match(tc.explain(own.st, own.plan, "chodem").why, /tới nơi đã khuya/);
  assert.doesNotMatch(textOf(own.plan.days[1]), /sân bay/);
});

test("32. Every bike has an adult rider and carries at most two children under 12; beyond that the page offers a car", () => {
  for (let n = 1; n <= tc.MAX_ADULTS; n++) {
    for (let k = 0; k <= tc.MAX_CHILDREN; k++) {
      const { st, b } = tripOf({ n, k }), bikes = tc.bikesFor(st), warn = b.warnings.find((w) => w.kind === "bike_short");
      assert.ok(bikes >= 1 && bikes <= n, `${n} lớn ${k} trẻ: ${bikes} xe`);
      assert.equal(Boolean(warn), n + k > bikes * 3, `${n} lớn ${k} trẻ`);
      assert.match(rowsOf(b).find((r) => r.id === "ride-may").how, new RegExp(`× ${bikes} xe máy ×`));
      if (warn) assert.equal(warn.fixCar, tc.recommendedCar(n + k).size);
    }
  }
  const { st, plan, b } = tripOf({ n: 1, k: 3 }), d = hs.buildBookingDossier(st, plan, b);
  assert.deepEqual([d.transport.vehicleCount, d.transport.underCapacity], [1, true]);
});

test("33. Same-day trip starting at noon eats first; night market parking follows the market, not the number of nights", () => {
  const { plan } = tripOf({ x: "san", ngayve: "2027-03-08", den: 720 });
  const names = plan.days[0].map((p) => p.name);
  assert.ok(names.indexOf("Trưa") < names.indexOf("Buổi chiều"), names.join(", "));
  const day = tripOf({ ngayve: "2027-03-08" });
  assert.ok(day.plan.meals.has("cho") && rowsOf(day.b).some((r) => r.id === "f-guicho"));
  const early = tripOf({ x: "san", ngayve: "2027-03-08", di: 960 });
  assert.ok(early.plan.left.includes("chodem") && !rowsOf(early.b).some((r) => r.id === "f-guicho"));
});

test("34. Weekend opening hours only apply when the whole trip falls on that kind of day", () => {
  const openAt = (o) => { const { st, plan } = tripOf({ p: ["cap-treo-da-lat"], ...o }); return [st, plan]; };
  const why = (o) => { const { st, plan } = tripOf({ x: "san", p: ["lang-cu-lan"], den: 1080, di: 1260, ...o }); return tc.explain(st, plan, "lang-cu-lan").why; };
  assert.match(why({ ngay: "2027-03-13", ngayve: "2027-03-13" }), /7:30 đến 17:30/);
  assert.match(why({ ngay: "2027-03-12", ngayve: "2027-03-12" }), /7:30 đến 17:00/);
  assert.match(why({ ngay: "2027-03-12", ngayve: "2027-03-13", den: 1080, di: 600 }), /7:30 đến 17:00/);
  assert.equal(openAt({})[1].invalid, false);
});

test("35. Transport hints: far roads point to a flight, a short road points to the morning coach, and the change really clears the hint", () => {
  const hint = (o) => tc.wayHint({ ...tc.freshState(), ...o });
  assert.equal(hint({}), null);
  assert.equal(hint({ tu: "nt" }).x, "sang");
  for (const x of ["dem", "sang", "rieng"]) for (const tu of ["hn", "dn"]) { assert.equal(hint({ x, tu }).x, "bay"); assert.equal(hint({ x: "bay", tu }), null); }
  assert.equal(hint({ x: "san", tu: "hn" }), null);
  const hn = tripOf({ tu: "hn" });
  assert.equal(tc.travelDays(hn.st).go, null);
  assert.equal(hs.buildBookingDossier(hn.st, hn.plan, hn.b).transport.legs[0].date, null);
  assert.doesNotMatch(hs.dossierToText(hs.buildBookingDossier(hn.st, hn.plan, hn.b)), /undefined|null/);
  const san = tripOf({ x: "san" });
  assert.doesNotMatch(hs.dossierToText(hs.buildBookingDossier(san.st, san.plan, san.b)), /TP\.HCM/);
});

test("36. Own car names the uncounted fuel next to the total; a whole-group price is not called odd while one leg is still unknown", () => {
  assert.deepEqual(tripOf({ x: "rieng" }).b.lacks, ["xăng, phí đường bộ"]);
  assert.deepEqual(tripOf({ x: "rieng", them: { xang: 900000 } }).b.lacks, []);
  const odd = (o) => tripOf(o).b.warnings.filter((w) => w.kind === "odd_price").length;
  assert.equal(odd({ sua: { way: 2400000 } }), 0);
  assert.equal(odd({ tu: "nt", sua: { way: 900000 } }), 0);
  assert.equal(odd({ sua: { way: 900 } }), 1);
  assert.equal(odd({ ve: 320000, sua: { way: 9000000 } }), 1);
});

test("37. 1,200 mixed trips: places appear once, days run in order, sums match rows, market and meals agree with the schedule", () => {
  let seed = 7;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); }, pick = (a) => a[rnd(a.length)];
  const RANK = { "Sáng sớm": 0, "Bắt đầu": 1, Sáng: 1, "Buổi sáng": 2, "Đi cả ngày": 2, "Buổi đi chơi": 2, "Trước trưa": 3, "Ăn trưa": 3, Trưa: 3, Chiều: 5, "Buổi chiều": 5, "Cuối chiều": 5, "Chiều tối": 6, Tối: 7 };
  const ids = Object.keys(gia.PLACES);
  let good = 0;
  for (let i = 0; i < 1200; i++) {
    const x = pick(Object.keys(tc.MODES)), nights = rnd(5), start = pick(["2027-03-08", "2027-03-12", "2027-04-30", "2027-05-15", "2027-09-01"]);
    const o = { n: 1 + rnd(12), k: rnd(9), x, tu: pick(Object.keys(gia.ORIGINS)), d: pick(["may", "oto", "khong"]), c: pick([4, 7, 16]), nd: pick(["cham", "vua", "nhieu"]), o: pick([...Object.keys(gia.STAYS), "khac"]),
      ngay: start, ngayve: new Date(Date.parse(start) + nights * 864e5).toISOString().slice(0, 10), p: ids.filter(() => rnd(3) === 0), den: x === "bay" || x === "san" ? pick([0, ...tc.ARRIVE]) : 0, di: pick([0, 0, ...tc.LEAVE]) };
    const { st, plan, b } = tripOf(o), tag = JSON.stringify(o);
    if (plan.invalid) { assert.ok(plan.errors.length, tag); continue; }
    good++;
    const shown = plan.days.flat().flatMap((p) => p.rows.filter((r) => r.id).map((r) => r.id));
    assert.deepEqual([...shown, ...plan.left].sort(), [...st.p].sort(), tag);
    plan.days.forEach((d) => d.reduce((last, p) => { assert.ok(p.name in RANK, `${p.name} ${tag}`); assert.ok(RANK[p.name] >= last, `${d.map((y) => y.name).join(", ")} ${tag}`); return RANK[p.name]; }, 0));
    b.groups.forEach((g) => assert.deepEqual(g.sum, g.rows.reduce((a, r) => [a[0] + r.sum[0], a[1] + r.sum[1]], [0, 0]), tag));
    assert.deepEqual(b.sum, b.groups.reduce((a, g) => [a[0] + g.sum[0], a[1] + g.sum[1]], [0, 0]), tag);
    assert.equal(plan.meals.has("cho"), shown.includes("chodem"), tag);
    const meals = plan.days.flat().flatMap((p) => p.rows).filter((r) => r.k === "eat").length, paid = rowsOf(b).filter((r) => /^f-(sang|trua|toi)/.test(r.id)).length;
    assert.equal(meals, paid, `số bữa trong lịch ${meals}, trong bảng tiền ${paid}: ${tag}`);
    assert.doesNotMatch(plan.days.map(textOf).join(), /undefined|NaN|null/, tag);
  }
  assert.ok(good > 700, `chỉ ${good} chuyến hợp lệ`);
  console.log(`  Mixed trips checked: ${good} valid.`);
});

console.log(`\nBOOKING PLANNER TEST RESULT: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
