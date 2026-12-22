/* Kiểm thử logic không cần trình duyệt: tìm kiếm, gợi ý, planner, dữ liệu. Chạy: npx tsx scripts/test-logic.ts */
import { PLACES, REGIONS, placeById, haversineKm } from "../src/lib/data";
import { search } from "../src/lib/search";
import { recommend } from "../src/lib/recommend";
import { addPlaces, autoPlan, analyze, newTrip, resizeDays, dayItems, mapsRouteUrl, computeCosts, sanitizeTrip } from "../src/lib/planner";
import { EMPTY_PROFILE } from "../src/lib/store";
let fail = 0;
const ok = (c: boolean, m: string) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
ok(new Set(PLACES.map((p) => p.id)).size === PLACES.length, `ID duy nhất (${PLACES.length})`);
ok(PLACES.every((p) => REGIONS.some((r) => r.id === p.r && r.groups.some((g) => g.id === p.g))), "mọi địa danh thuộc vùng và nhóm hợp lệ");
ok(REGIONS.every((r) => PLACES.some((p) => p.r === r.id)), "mọi vùng đều có địa danh");
ok(PLACES.filter((p) => p.lat !== null).every((p) => { const r = REGIONS.find((x) => x.id === p.r)!; return haversineKm(r.center, [p.lat!, p.lng!]) < 150; }), "tọa độ nằm trong bán kính hợp lý quanh vùng");
for (const [q, want] of [["Da Lat", "da-lat"], ["dalat", "da-lat"], ["Vung Tau", "vung-tau"], ["Sa Pa", "sa-pa"], ["sapa", "sa-pa"], ["TPHCM", "tp-ho-chi-minh"], ["Sai Gon", "tp-ho-chi-minh"], ["Hoi An", "hoi-an"], ["Hue", "hue"], ["Da Lât", "da-lat"], ["Ha Giagn", "ha-giang"]] as const) {
  const r = search(q); ok(r.regions[0]?.r.id === want, `tìm "${q}" → vùng ${want} (được ${r.regions[0]?.r.id})`);
}
for (const q of ["Biển", "săn mây", "đi chơi buổi tối", "chụp ảnh", "đi nhẹ nhàng", "đi cùng người yêu", "địa điểm trong nhà"]) ok(search(q).places.length > 3, `tìm theo trải nghiệm "${q}" có kết quả (${search(q).places.length})`);
ok(search("xyzabc").places.length === 0, "từ khóa vô nghĩa không có kết quả");
// gợi ý thay đổi theo lựa chọn
const A = recommend({ ...EMPTY_PROFILE, interests: ["yen-tinh", "lang-man"], companions: ["couple"], activity: "low" }, { limit: 8 }).map((r) => r.p.id);
const B = recommend({ ...EMPTY_PROFILE, interests: ["phieu-luu"], companions: ["friends"], activity: "high" }, { limit: 8 }).map((r) => r.p.id);
ok(A.length > 0 && B.length > 0 && A.filter((x) => B.includes(x)).length <= 1, `gợi ý đổi theo sở thích (trùng ${A.filter((x) => B.includes(x)).length}/8)`);
ok(!A.some((id) => placeById(id)!.w === 3), "cặp đôi ít vận động: không có điểm vận động nhiều");
// planner
let t = newTrip({ days: 2, pace: "vua", regions: ["da-lat"] });
const ids = ["xuanhuong", "lamvien", "langbiang", "caudat", "chodem"];
const r1 = addPlaces(t, [...ids, "xuanhuong", "khong-ton-tai"]);
ok(r1.added.length === 5 && r1.skipped.length === 1 && r1.missing.length === 1, "thêm địa danh: không trùng, báo ID không tồn tại");
t = resizeDays(r1.trip, 2);
let plan = autoPlan(t, "waiting");
ok(plan.trip.items.every((i) => i.day === 0 || i.day <= 2), "xếp lịch trong số ngày");
ok(dayItems(plan.trip, 1).length <= 3 && dayItems(plan.trip, 2).length <= 3, "không nhồi quá 3 điểm/ngày ở nhịp vừa");
const pinned = { ...plan.trip, items: plan.trip.items.map((i) => (i.placeId === "langbiang" ? { ...i, day: 2, pinned: true } : i)) };
const re = autoPlan(pinned, "all");
ok(re.trip.items.find((i) => i.placeId === "langbiang")!.day === 2, "tạo lại giữ nguyên điểm đã ghim");
const shrunk = resizeDays(re.trip, 1);
ok(shrunk.items.length === re.trip.items.length && shrunk.items.every((i) => i.day <= 1), "giảm số ngày không mất địa danh (chuyển vào khu chờ)");
// nhiều vùng cách xa
let m = addPlaces(resizeDays(newTrip({ days: 2, regions: ["ha-noi", "phu-quoc"] }), 2), ["ho-hoan-kiem", "bai-sao", "pho-co-ha-noi"]).trip;
const pm = autoPlan(m, "waiting").trip;
const d1 = dayItems(pm, 1).map((i) => placeById(i.placeId)!.r), d2 = dayItems(pm, 2).map((i) => placeById(i.placeId)!.r);
ok(new Set(d1).size <= 1 && new Set(d2).size <= 1, "vùng xa nhau không bị xếp chung một ngày");
const forced = { ...pm, items: pm.items.map((i) => (i.placeId === "bai-sao" ? { ...i, day: 1, slot: "chieu" as const } : i)) };
ok(analyze(forced).some((w) => w.k === "far" || w.k === "jump"), "đặt thủ công hai vùng xa → có cảnh báo");
const one = mapsRouteUrl([placeById("bai-sao")!]);
ok(!!one && !one.includes("origin="), "một điểm, chưa có xuất phát → chỉ đường tới điểm đó");
const c = computeCosts(pm);
ok(c.total > 0 && c.unknownTickets >= 0, "dự toán chi phí chạy được");
ok(sanitizeTrip({ id: "x", days: 999, items: [{ placeId: "zzz" }] })!.days === 30, "dữ liệu chuyến đi hỏng được làm sạch");
console.log(fail ? `${fail} LỖI` : "TẤT CẢ ĐẠT");
process.exit(fail ? 1 : 0);
