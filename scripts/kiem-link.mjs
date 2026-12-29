// Kiểm tra link hỏng. Chạy trên máy có mạng bình thường:
//   node scripts/kiem-link.mjs          link trong trang (tệp có thật không), không cần mạng
//   node scripts/kiem-link.mjs --ngoai  thêm khoảng 1.000 link ra ngoài, mất vài phút
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const json = (p) => JSON.parse(read(p));
const pages = readdirSync(ROOT).filter((f) => f.endsWith(".html"));
const app = readdirSync(join(ROOT, "js/app")).filter((f) => f.endsWith(".js")).map((f) => `js/app/${f}`);
const regions = json("data/regions.json");
const regionIds = new Set(regions.map((r) => r.id));
const places = readdirSync(join(ROOT, "data/places")).filter((f) => f.endsWith(".json")).map((f) => json(`data/places/${f}`));
const placeIds = new Set(places.map((p) => p.id));

/* 1. Link trong trang */
const bad = [];
let inside = 0;
for (const file of [...pages, ...app, "js/lienhe.js"]) {
  for (const [, raw] of read(file).matchAll(/(?:href|src)=\\?["'](\.\/[^"'\\]+)["'\\]/g)) {
    if (raw.includes("${") && !/^\.\/[\w-]+\.html/.test(raw)) continue;
    const [path, query = ""] = raw.slice(2).split("#")[0].split("?");
    inside++;
    if (path && !existsSync(join(ROOT, path))) bad.push(`${file}: ${raw}`);
    const r = /(?:^|&)r=([\w-]+)$/.exec(query)?.[1], id = /(?:^|&)id=([\w-]+)$/.exec(query)?.[1];
    if (r && !regionIds.has(r)) bad.push(`${file}: không có vùng ${r}`);
    if (id && !placeIds.has(id)) bad.push(`${file}: không có địa danh ${id}`);
  }
}
for (const [, url] of read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const u = new URL(url.replaceAll("&amp;", "&"));
  const file = u.pathname.split("/").pop() || "index.html";
  inside++;
  if (!existsSync(join(ROOT, file))) bad.push(`sitemap.xml: ${url}`);
  if (file === "vung-dat.html" && !regionIds.has(u.searchParams.get("r"))) bad.push(`sitemap.xml: ${url}`);
  if (file === "dia-danh.html" && !placeIds.has(u.searchParams.get("id"))) bad.push(`sitemap.xml: ${url}`);
}
console.log(`Link trong trang: ${inside} link, ${bad.length} hỏng.${bad.length ? `\n- ${bad.join("\n- ")}` : ""}`);
if (bad.length) process.exitCode = 1;

/* 2. Link ra ngoài */
if (process.argv.includes("--ngoai")) {
  const from = new Map();
  const add = (url, where) => { if (/^https?:/.test(url || "")) from.set(url, [...(from.get(url) || []), where]); };
  for (const p of places) for (const s of p.sources || []) add(typeof s === "string" ? s : s.url, `địa danh ${p.id}`);
  for (const c of json("data/credits.json")) { add(c.sourceUrl, `ảnh ${c.file}`); add(c.licenseUrl, "giấy phép ảnh"); }
  for (const f of [...pages, ...app]) for (const [, u] of read(f).matchAll(/href=\\?["'](https?:\/\/[^"'\\$]+)["'\\]/g)) if (!u.includes("github.io")) add(u, f);
  const byHost = new Map();
  for (const u of from.keys()) { const h = new URL(u).host; byHost.set(h, [...(byHost.get(h) || []), u]); }
  const dead = [], unsure = [];
  let done = 0;
  const one = async (url) => {
    for (let turn = 0; turn < 3; turn++) {
      try {
        const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "User-Agent": "Mozilla/5.0 (link check)" } });
        await res.body?.cancel();
        if (res.status === 429 && turn < 2) { await new Promise((r) => setTimeout(r, 1000 * Math.min(Number(res.headers.get("retry-after")) || 20, 60))); continue; }
        if (res.status === 404 || res.status === 410) return dead.push([url, res.status]);
        if (!res.ok) unsure.push([url, res.status]);
        return;
      } catch (err) { if (turn === 2) unsure.push([url, err.cause?.code || err.name]); }
    }
  };
  // Mỗi trang web chỉ hỏi từng link một, cách nhau một nhịp, để không làm phiền máy chủ của họ
  const hosts = [...byHost.values()];
  await Promise.all(Array.from({ length: 12 }, async () => {
    for (let list; (list = hosts.shift());) for (const url of list) {
      await one(url);
      if (++done % 50 === 0) console.log(`  đã xem ${done}/${from.size}`);
      await new Promise((r) => setTimeout(r, 400));
    }
  }));
  const show = (rows) => rows.map(([u, why]) => `- [${why}] ${u}\n  dùng ở: ${from.get(u).slice(0, 4).join(", ")}`).join("\n");
  writeFileSync(join(ROOT, "ket-qua-link.txt"), `Kiểm tra ${from.size} link ngày ${new Date().toLocaleDateString("vi-VN")}\n\nHỎNG (${dead.length}), cần đổi nguồn:\n${show(dead)}\n\nCHƯA CHẮC (${unsure.length}), trang chặn máy hoặc đang lỗi, mở tay để xem:\n${show(unsure)}\n`);
  console.log(`Link ra ngoài: ${from.size} link, ${dead.length} hỏng, ${unsure.length} chưa chắc. Xem ket-qua-link.txt`);
}
