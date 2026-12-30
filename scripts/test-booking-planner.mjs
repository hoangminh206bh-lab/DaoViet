#!/usr/bin/env node
// Dạo Việt — Bộ kiểm thử thuật toán lập lịch trình, tính chi phí, xác thực và hồ sơ booking.
// Chạy độc lập bằng Node 20+: node scripts/test-booking-planner.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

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

const { loadCoreData } = await import(path.join(REPO, "js/app/data.js"));
await loadCoreData();

const gia = await import(path.join(REPO, "js/app/gia-da-lat.js"));
const tc = await import(path.join(REPO, "js/app/tinh-chuyen.js"));
const hs = await import(path.join(REPO, "js/app/ho-so-booking.js"));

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
test("7. CARS separates totalSeats vs passengers (4->3, 7->6, 16->15) and groups >15 recommend multiple vehicles", () => {
  assert.equal(gia.CARS[4].totalSeats, 4);
  assert.equal(gia.CARS[4].passengers, 3);
  assert.equal(gia.CARS[7].totalSeats, 7);
  assert.equal(gia.CARS[7].passengers, 6);
  assert.equal(gia.CARS[16].totalSeats, 16);
  assert.equal(gia.CARS[16].passengers, 15);

  // 4 người vượt 1 xe 4 chỗ (3 khách) -> gợi ý 1 xe 7 chỗ
  assert.deepEqual(tc.recommendedCar(4), { size: 7, count: 1, maxPerCar: 6, needMultiple: false });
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
  const blankCar = b17.blanks.find((x) => x.key === "xe");
  assert.ok(blankCar.text.includes("Thuê 2 xe 16 chỗ"), `Expected 2 xe 16 chỗ, got ${blankCar.text}`);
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

  const st = tc.freshState();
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
test("11. Child height policy differentiates <1m, 1m-1m2, and 1m2-1m4 per attraction", () => {
  const st = tc.freshState();
  st.n = 2;
  st.k = 3;
  st.be = [
    { h: "u100", a: "a0_5" },
    { h: "h100_120", a: "a6_11" },
    { h: "h120_140", a: "a6_11" },
  ];
  const [capSum, capHow] = tc.ticket(st, tc.priceOf(st, "cap-treo-da-lat"));
  assert.deepEqual(capSum, [3 * 150000 + 120000, 3 * 150000 + 120000]);
  assert.ok(capHow.includes("dưới 1m"));

  const [tltySum] = tc.ticket(st, tc.priceOf(st, "thunglungtinhyeu"));
  assert.deepEqual(tltySum, [2 * 250000 + 2 * 125000, 2 * 250000 + 2 * 150000]);

  const [gaSum] = tc.ticket(st, tc.priceOf(st, "ga"));
  assert.deepEqual(gaSum, [3 * 50000, 3 * 50000]);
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
    assert.equal(b.groups.find((g) => g.key === "way"), undefined);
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
                  assert.ok(isUser || hasValidSrc, `Missing source: ${JSON.stringify(r)}`);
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

console.log(`\nBOOKING PLANNER TEST RESULT: ${passed} passed, ${failed} failed.`);
if (failed > 0) process.exit(1);
