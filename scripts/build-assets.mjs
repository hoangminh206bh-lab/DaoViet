// Pipeline dựng dữ liệu + tài nguyên ảnh cho Dạo Việt.
// Nguồn: repo hoangminh206bh-lab/DaoViet (main + nhánh arena/claude-cinematic-214-reference-20261222)
// và Wikimedia Commons API (xác minh giấy phép/tác giả từng ảnh tải mới).
// Chạy: PROJ=$PWD node scripts/build-assets.mjs   (cần ImageMagick `convert`, mạng)
import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";

const PROJ = process.env.PROJ || process.cwd();
const MAIN = process.env.MAIN_IMAGES || "/tmp/main/images/";
const CIN = process.env.CIN_DATA || "/tmp/cin/";
const UA = "DaoVietPreview/1.0 (https://github.com/hoangminh206bh-lab/DaoViet; educational travel project)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const places = JSON.parse(fs.readFileSync(CIN + "places.json", "utf8"));
const regions = JSON.parse(fs.readFileSync(CIN + "regions.json", "utf8"));

const OUT_IMG = path.join(PROJ, "public/img");
for (const d of ["h", "t", "g"]) fs.mkdirSync(path.join(OUT_IMG, d), { recursive: true });
fs.mkdirSync(path.join(PROJ, "public/data/places"), { recursive: true });
fs.mkdirSync(path.join(PROJ, "src/data"), { recursive: true });
const CACHE = "/tmp/pipe/cache";
fs.mkdirSync(CACHE, { recursive: true });

const titleOf = (url) => decodeURIComponent((url.split("/wiki/")[1] || "").replace(/^File:/, "").replace(/_/g, " "));
const strip = (h) => (h || "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#039;/g, "'").replace(/\s+/g, " ").trim();
const FREE = /^(CC0|CC BY|CC BY-SA|Public domain|PD|Pexels)/i;

const jobs = [];
for (const p of places) {
  if (p.image) jobs.push({ pid: p.id, credit: p.image, dest: `h/${p.id}.webp`, thumbDest: `t/${p.id}.webp` });
  (p.gallery || []).forEach((g, i) => jobs.push({ pid: p.id, credit: g, dest: `g/${p.id}-${i + 1}.webp` }));
}
const need = jobs.filter((j) => !fs.existsSync(MAIN + j.credit.file));
console.log("jobs", jobs.length, "need download", need.length);
const info = {};
const cacheInfo = CACHE + "/info.json";
if (fs.existsSync(cacheInfo)) Object.assign(info, JSON.parse(fs.readFileSync(cacheInfo, "utf8")));
async function api(titles) {
  const url = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata|size|mime&iiurlwidth=1600&titles=" + encodeURIComponent(titles.map((t) => "File:" + t).join("|"));
  for (let a = 0; a < 5; a++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return r.json();
    await sleep(2000 * (a + 1));
  }
  throw new Error("api fail");
}
const wanted = [...new Set(need.map((j) => titleOf(j.credit.sourceUrl)))].filter((t) => !info[t]);
for (let i = 0; i < wanted.length; i += 25) {
  const batch = wanted.slice(i, i + 25);
  const j = await api(batch);
  const fromNorm = {};
  (j.query.normalized || []).forEach((n) => (fromNorm[n.to.replace(/^File:/, "")] = n.from.replace(/^File:/, "")));
  for (const pg of Object.values(j.query.pages)) {
    const t = pg.title.replace(/^File:/, "");
    const key = fromNorm[t] || batch.find((b) => b === t) || t;
    const ii = pg.imageinfo && pg.imageinfo[0];
    info[key] = ii ? { thumb: ii.thumburl, url: ii.url, mime: ii.mime, meta: ii.extmetadata } : { missing: true };
  }
  fs.writeFileSync(cacheInfo, JSON.stringify(info));
  await sleep(600);
}

async function download(url, file) {
  for (let a = 0; a < 6; a++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) { fs.writeFileSync(file, Buffer.from(await r.arrayBuffer())); return true; }
    if (r.status === 429 || r.status >= 500) await sleep(4000 * (a + 1)); else return false;
  }
  return false;
}
const dim = (f) => execFileSync("identify", ["-format", "%w %h", f]).toString().trim().split(" ").map(Number);
const report = { dropped: [], downloaded: 0, copied: 0 };
const final = {};
for (const j of jobs) {
  const out = path.join(OUT_IMG, j.dest);
  const credit = { ...j.credit };
  try {
    if (fs.existsSync(MAIN + j.credit.file)) {
      fs.copyFileSync(MAIN + j.credit.file, out); report.copied++;
    } else {
      const inf = info[titleOf(j.credit.sourceUrl)];
      if (!inf || inf.missing) throw new Error("no info");
      const m = inf.meta || {};
      const lic = strip(m.LicenseShortName && m.LicenseShortName.value);
      if (!FREE.test(lic)) throw new Error("license not free: " + lic);
      credit.license = lic;
      credit.licenseUrl = (m.LicenseUrl && m.LicenseUrl.value) || credit.licenseUrl || null;
      const au = strip(m.Artist && m.Artist.value);
      if (au) credit.author = au.slice(0, 120);
      const raw = CACHE + "/" + j.dest.replace(/[\/.]/g, "_") + ".bin";
      if (!fs.existsSync(raw)) {
        if (!(await download(inf.thumb || inf.url, raw))) throw new Error("download fail");
        await sleep(700);
      }
      execFileSync("convert", [raw + "[0]", "-auto-orient", "-resize", "1600x1600>", "-strip", "-quality", "76", out]);
      report.downloaded++;
      credit.modification = "Đã thu nhỏ tối đa 1600 px, bỏ metadata, chuyển sang WebP; không cắt.";
    }
    const [w, h] = dim(out);
    credit.w = w; credit.h = h; credit.file = j.dest;
    if (j.thumbDest) execFileSync("convert", [out, "-resize", "560x560>", "-strip", "-quality", "70", path.join(OUT_IMG, j.thumbDest)]);
    final[j.dest] = credit;
  } catch (e) {
    console.log("DROP", j.pid, j.dest, e.message);
    report.dropped.push({ id: j.pid, dest: j.dest, reason: e.message });
    try { fs.unlinkSync(out); } catch {}
  }
}
fs.writeFileSync("/tmp/pipe/report.json", JSON.stringify(report, null, 1));
console.log(report.downloaded, "downloaded", report.copied, "copied", report.dropped.length, "dropped");

const index = [], credits = [];
const IDX = JSON.parse(fs.readFileSync(CIN + "index.json", "utf8"));
const idxMap = new Map(IDX.map((p) => [p.id, p]));
for (const p of places) {
  const hero = final[`h/${p.id}.webp`] || null;
  const gal = (p.gallery || []).map((g, i) => final[`g/${p.id}-${i + 1}.webp`]).filter(Boolean);
  const full = { ...p, image: hero, gallery: gal };
  delete full.editorial; delete full.walk;
  fs.writeFileSync(path.join(PROJ, `public/data/places/${p.id}.json`), JSON.stringify(full));
  const o = { ...idxMap.get(p.id) };
  delete o.f; delete o.ed; delete o.hours; delete o.w; delete o.a;
  o.img = hero ? 1 : 0; o.iw = hero ? hero.w : 0; o.ih = hero ? hero.h : 0;
  o.aka = p.aka || [];
  o.se = (p.sl && p.sl.en) || null;
  o.lg = p.legacy ? 1 : 0;
  o.cs = p.coords ? p.coords.type : null;
  index.push(o);
  if (hero) credits.push({ id: p.id, name: p.name, region: p.region, ...hero });
  gal.forEach((g) => credits.push({ id: p.id, name: p.name, region: p.region, ...g }));
}
const regOut = regions.map((r) => {
  const hp = index.find((x) => x.id === r.hero);
  const heroOk = hp && hp.img ? r.hero : (index.find((x) => x.r === r.id && x.img) || {}).id || null;
  return { ...r, hero: heroOk };
});
fs.writeFileSync(path.join(PROJ, "src/data/index.json"), JSON.stringify(index));
fs.writeFileSync(path.join(PROJ, "src/data/regions.json"), JSON.stringify(regOut));
fs.writeFileSync(path.join(PROJ, "public/data/credits.json"), JSON.stringify(credits));
fs.copyFileSync(CIN + "legacy-groups.json", path.join(PROJ, "src/data/legacy-groups.json"));
console.log("index", index.length, "withImg", index.filter((x) => x.img).length, "credits", credits.length);
