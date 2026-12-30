#!/usr/bin/env node
// Dạo Việt — So kết quả trang lập lịch Đà Lạt trước và sau khi sửa mã.
// Trước khi sửa:  node scripts/so-ket-qua.mjs --ghi   (tính 1.500 chuyến mẫu, cất vào thư mục tạm của máy)
// Sau khi sửa:    node scripts/so-ket-qua.mjs         (tính lại đúng các chuyến đó, chỗ nào khác thì in ra)
// Chỉ dọn mã thì phải ra "không khác". Cố ý đổi giá hay cách tính thì đọc các chỗ khác xem có đúng ý không.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = path.join(os.tmpdir(), "daoviet-ket-qua-mau.json");
const TRIPS = 1500;

// Giả lập vừa đủ để nạp các tệp của trình duyệt
globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
globalThis.location = { href: "http://127.0.0.1/da-lat-2-ngay-1-dem.html", search: "", pathname: "/da-lat-2-ngay-1-dem.html" };
globalThis.window = { addEventListener: () => {} };
globalThis.document = { documentElement: {} };
globalThis.getComputedStyle = () => ({ getPropertyValue: () => "#fff" });
globalThis.fetch = async (url) => {
  const text = fs.readFileSync(path.join(REPO, String(url).replace(/^\.?\//, "").split("?")[0]), "utf8");
  return { ok: true, status: 200, json: async () => JSON.parse(text), text: async () => text };
};
const load = (file) => import(pathToFileURL(path.join(REPO, "js/app", file)).href); // máy Windows cần địa chỉ file://
await (await load("data.js")).loadCoreData();
const tc = await load("tinh-chuyen.js");

/** Mọi thứ khách nhìn thấy của một chuyến, mỗi ý một dòng. Đầu vào là phần sau dấu ? của link. */
function result(query) {
  const st = tc.fromQuery(new URLSearchParams(query)), plan = tc.schedule(st), b = tc.bill(st, plan), hint = tc.wayHint(st);
  if (plan.invalid) return plan.errors.map((e) => `Lỗi: ${e.text} [${e.fix?.text || ""}]`);
  return [
    ...plan.days.flatMap((d, i) => d.flatMap((p) => [
      `Ngày ${i + 1}, ${p.name}: ${p.when || ""}${p.over ? ` (quá ${p.over} phút)` : ""}`,
      ...p.rows.map((r) => `Ngày ${i + 1}, ${p.name}: ${r.id || r.text} (${r.note || ""})`),
    ])),
    `Không kịp: ${plan.left.join(", ") || "không có"}`,
    ...plan.left.slice(0, 1).map((id) => { const e = tc.explain(st, plan, id); return `Vì sao ${id} không kịp: ${e.why} [${e.fix?.text || ""}]`; }),
    ...b.groups.flatMap((g) => [`Mục ${g.name}: ${g.sum.join("–")}`, ...g.rows.map((r) => `Khoản ${r.name}: ${r.how} = ${r.none ? "chưa có giá" : r.sum.join("–")}`)]),
    ...b.blanks.map((x) => `Chưa cộng: ${x.text}`),
    ...b.warnings.map((w) => `Nhắc: ${w.text}`),
    `Tổng: ${b.sum.join("–")}, mỗi người ${b.perPerson.join("–")}, còn thiếu ${b.lacks.join(", ") || "không"}`,
    ...(hint ? [`Gợi ý cách đi: ${hint.text}`] : []),
  ];
}

/** Các chuyến mẫu: đủ nơi xuất phát, cách đi, số người, ngày thường, cuối tuần, lễ, 1 đến 5 ngày. Số ngẫu nhiên cố định nên lần nào cũng như nhau. */
async function samples() {
  const gia = await load("gia-da-lat.js"), ids = Object.keys(gia.PLACES);
  let seed = 2027;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); }, pick = (a) => a[rnd(a.length)];
  return Array.from({ length: TRIPS }, () => {
    const x = pick(Object.keys(tc.MODES)), day = pick(["", "2027-03-08", "2027-03-12", "2027-04-30", "2027-05-15", "2027-09-01"]);
    const p = ids.filter(() => rnd(3) === 0), stay = pick([...Object.keys(gia.STAYS), "khac"]);
    const st = {
      ...tc.freshState(), x, p, o: stay, m: p.filter(() => rnd(6) === 0), n: 1 + rnd(12), k: rnd(5),
      g: pick(Object.keys(gia.WHEN)), tu: pick(Object.keys(gia.ORIGINS)), d: pick(["may", "oto", "khong"]), c: pick([4, 7, 16]), nd: pick(["cham", "vua", "nhieu"]),
      ngay: day, ngayve: day && new Date(Date.parse(day) + rnd(5) * 864e5).toISOString().slice(0, 10),
      den: x === "bay" || x === "san" ? pick([0, ...tc.ARRIVE]) : 0, di: pick([0, 0, ...tc.LEAVE]),
      vd: pick([0, 0, 350000]), ve: pick([0, 0, 330000]), gp: pick([0, 1200000]), t: pick([[], ["radar"], ["radar", "truot"]]),
    };
    return String(tc.toQuery(st));
  });
}

if (process.argv.includes("--ghi")) {
  const rows = (await samples()).map((query) => [query, result(query)]);
  fs.writeFileSync(FILE, JSON.stringify(rows));
  console.log(`Đã ghi kết quả ${rows.length} chuyến mẫu vào ${FILE}`);
} else {
  if (!fs.existsSync(FILE)) { console.error("Chưa có bản để so. Quay về mã trước khi sửa, chạy: node scripts/so-ket-qua.mjs --ghi"); process.exit(2); }
  const rows = JSON.parse(fs.readFileSync(FILE, "utf8"));
  let changed = 0;
  for (const [query, before] of rows) {
    let after;
    try { after = result(query); } catch (err) { after = [`Hỏng: ${err.message}`]; }
    if (JSON.stringify(before) === JSON.stringify(after)) continue;
    if (++changed > 5) continue;
    console.log(`\nda-lat-2-ngay-1-dem.html?${query}`);
    before.filter((x) => !after.includes(x)).slice(0, 5).forEach((x) => console.log(`  trước: ${x}`));
    after.filter((x) => !before.includes(x)).slice(0, 5).forEach((x) => console.log(`  sau:   ${x}`));
  }
  console.log(changed ? `\n${changed} trong ${rows.length} chuyến mẫu ra kết quả khác.` : `${rows.length} chuyến mẫu: không khác.`);
  process.exit(changed ? 1 : 0);
}
