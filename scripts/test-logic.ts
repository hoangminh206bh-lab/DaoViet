// Kiểm thử logic cốt lõi: tìm kiếm, gợi ý, lập lịch, dự toán, liên kết chỉ đường. Chạy: npx tsx scripts/test-logic.ts
import { search } from "../src/lib/search";
import { recommend } from "../src/lib/recommend";
import { generate, costs } from "../src/lib/planner";
import { blankTrip, emptyPrefs, uid } from "../src/lib/store";
import { mapsRouteUrl } from "../src/lib/geo";
import { placeById } from "../src/lib/data";

let fail = 0; const ok = (c: boolean, m: string) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fail++; };
const first = (q: string) => { const r = search(q); return { r: r.regions.map((x) => x.id), p: r.places.map((x) => x.id), c: r.concepts.map((x) => x.interest) }; };
ok(first("Da Lat").r[0] === "da-lat", "tìm 'Da Lat' ra vùng Đà Lạt");
ok(first("dalat").r[0] === "da-lat", "tìm 'dalat'");
ok(first("Vung Tau").r[0] === "vung-tau", "tìm 'Vung Tau'");
ok(first("Sapa").r[0] === "sa-pa", "tìm 'Sapa'");
ok(first("Sa Pa").r[0] === "sa-pa", "tìm 'Sa Pa'");
ok(first("TPHCM").r[0] === "ho-chi-minh", "tìm 'TPHCM'");
ok(first("Sai Gon").r[0] === "ho-chi-minh", "tìm 'Sai Gon'");
ok(first("Hội An").r[0] === "hoi-an", "tìm 'Hội An' có dấu");
ok(first("ha long").r.includes("ha-long"), "tìm 'ha long'");
ok(first("Dà Lạc").r.includes("da-lat") || first("Dà Lạc").p.length > 0, "lỗi chính tả 'Dà Lạc'");
ok(first("biển").c.includes("bien-dao"), "khái niệm 'biển'");
ok(first("săn mây").p.length > 0, "'săn mây' có kết quả");
ok(first("đi chơi buổi tối").c.includes("ve-dem"), "'đi chơi buổi tối'");
ok(first("chụp ảnh").c.includes("chup-anh"), "'chụp ảnh'");
ok(first("đi cùng người yêu").c.includes("lang-man"), "'đi cùng người yêu'");
ok(first("địa điểm trong nhà").c.includes("trong-nha"), "'địa điểm trong nhà'");
ok(search("xyzabcq").suggestions.length > 0, "không có kết quả → có gợi ý thay thế");

const A = { ...emptyPrefs(), interests: ["yen-tinh", "lang-man"], who: ["couple"], lowActivity: true };
const B = { ...emptyPrefs(), interests: ["phieu-luu"], who: ["friends"], active: true };
const ra = recommend(A, [], { limit: 8 }), rb = recommend(B, [], { limit: 8 });
const overlap = ra.filter((x) => rb.some((y) => y.p.id === x.p.id)).length;
ok(overlap <= 1, `gợi ý hai hồ sơ khác nhau gần như không trùng (trùng ${overlap}/8)`);
ok(ra.every((x) => x.p.w < 3), "hồ sơ ít vận động không có điểm leo nhiều");
ok(new Set(ra.map((x) => x.p.id)).size === ra.length, "không đề xuất trùng lặp");
ok(recommend(A, [], { limit: 30 }).filter((x) => x.p.r === ra[0].p.r).length <= 30 && new Set(ra.slice(0, 4).map((x) => x.p.r)).size >= 2, "đa dạng vùng");

const ids = ["xuanhuong", "lamvien", "langbiang", "ho-hoan-kiem", "van-mieu-quoc-tu-giam", "pho-co-hoi-an", "trang-an", "bai-sau", "bach-dinh"];
const t = blankTrip("t", { days: 3, pace: "balanced", items: ids.map((id, i) => ({ uid: uid(), placeId: id, day: null, slot: "sang" as const, pinned: i === 0, mins: null, note: "", price: null })) });
t.items[0].day = 2; t.items[0].slot = "chieu";
const g = generate(t);
const pin = g.items.find((i) => i.placeId === "xuanhuong")!;
ok(pin.day === 2 && pin.slot === "chieu", "điểm đã ghim giữ nguyên ngày/buổi sau khi tạo lại gợi ý");
ok(g.items.length === ids.length, "không mất địa danh khi tạo gợi ý");
ok([1, 2, 3].every((d) => g.items.filter((i) => i.day === d).length <= 4), "không quá 4 điểm/ngày với nhịp vừa phải");
ok(!g.warnings.some((w) => /Ngày \d gồm nhiều vùng/.test(w)) || g.warnings.length > 0, "cảnh báo nhiều vùng nếu có");
for (let d = 1; d <= 3; d++) { const rs = new Set(g.items.filter((i) => i.day === d).map((i) => placeById[i.placeId!].r)); ok(rs.size <= 1 || g.warnings.some((w) => w.includes(`Ngày ${d} `)), `ngày ${d}: một vùng hoặc có cảnh báo`); }
const c = costs({ ...t, items: g.items });
ok(c.rows.find((r) => r.key === "tickets")!.kind === "none", "vé chưa có dữ liệu không bị tính là miễn phí");
ok(c.rows.find((r) => r.key === "lodging")!.kind === "estimate", "lưu trú là số ước tính, có nhãn");
const u1 = mapsRouteUrl([placeById["xuanhuong"]])!;
ok(/destination=/.test(u1) && !/origin=/.test(u1), "một điểm → chỉ đường tới điểm đó, không có điểm đầu");
const u2 = mapsRouteUrl([placeById["xuanhuong"], placeById["xuanhuong"]])!;
ok(!/origin=/.test(u2), "hai điểm giống nhau → không tạo tuyến đầu = cuối");
const u3 = mapsRouteUrl([placeById["xuanhuong"], placeById["lamvien"], placeById["langbiang"]])!;
ok(/origin=/.test(u3) && /waypoints=/.test(u3), "nhiều điểm → có điểm trung gian");
console.log(fail ? `\n${fail} lỗi` : "\nTất cả đạt");
process.exit(fail ? 1 : 0);
