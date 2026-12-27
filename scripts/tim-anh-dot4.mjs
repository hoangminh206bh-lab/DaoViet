// Tìm ảnh mới theo TỌA ĐỘ trên Wikimedia Commons cho các nơi trong docs/handover/can-anh-dot4.json.
//   node scripts/tim-anh-dot4.mjs                    quét tất cả, chạy lại thì làm tiếp chỗ dở
//   node scripts/tim-anh-dot4.mjs quet yen-tu ho-lak chỉ quét vài nơi
//   node scripts/tim-anh-dot4.mjs tai yen-tu=3 ho-lak=1,4   tải ảnh đã chọn theo số trong xem.html
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as cho } from "node:timers/promises";

const goc = new URL("../docs/handover/", import.meta.url);
const thuMuc = new URL("anh-moi-dot4/", goc);
const tepUngVien = new URL("ung-vien.json", thuMuc);
const tepNguon = new URL("nguon.json", thuMuc);
mkdirSync(thuMuc, { recursive: true });
const doc = (u, macDinh) => (existsSync(u) ? JSON.parse(readFileSync(u, "utf8")) : macDinh);
const ghi = (u, x) => writeFileSync(u, `${JSON.stringify(x, null, 1)}\n`);

const noi = doc(new URL("can-anh-dot4.json", goc));
const headers = { "User-Agent": "DaoVietPhotoFinder/1.0 (https://hoangminh206bh-lab.github.io/DaoViet/)" };
const GIAY_PHEP = /^(CC0|Public domain|CC BY(-SA)? [\d.]+)/i;
const NAM_MOI = 2020;
const TRANG_DAU_2020 = 84_000_000; // mã trang nhỏ hơn mức này được tải lên trước 2020

/** Gửi từng yêu cầu một; máy chủ bảo chờ bao lâu thì chờ đúng chừng đó. */
async function hoi(url, dang) {
  for (let lan = 0; lan < 6; lan++) {
    let doi = 5 + lan * 5;
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(40_000) });
      if (r.ok && dang === "anh" && r.headers.get("content-type")?.startsWith("image/")) return Buffer.from(await r.arrayBuffer());
      if (r.ok && dang === "json") {
        const j = await r.json();
        if (!j.error) return j;
      } else if (r.status !== 429 && r.status < 500) throw Object.assign(new Error(`HTTP ${r.status}`), { dung: true });
      doi = Number(r.headers.get("retry-after")) || doi;
    } catch (e) {
      if (e.dung) throw e;
    }
    console.log(`   máy chủ bận, chờ ${doi} giây`);
    await cho(doi * 1000);
  }
  throw new Error("hỏi 6 lần chưa được");
}
const api = (q) => hoi(`https://commons.wikimedia.org/w/api.php?${new URLSearchParams({ action: "query", format: "json", ...q })}`, "json");
const chu = (s) => String(s ?? "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
const the = (s) => chu(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** Ảnh đã có trên web hoặc đã xem ở đợt 3 thì không đưa ra nữa. */
const tenTep = (u) => decodeURIComponent(String(u).split("/File:")[1] ?? "").replace(/_/g, " ");
const daXem = new Set([
  ...doc(new URL("../data/credits.json", import.meta.url), []).map((c) => c.sourceUrl),
  ...doc(new URL("tai-anh-dot3.json", goc), []).map((c) => c.trang),
].map(tenTep).filter(Boolean));

async function quet(p) {
  const g = await api({ list: "geosearch", gsnamespace: 6, gslimit: 500, gsradius: p.banKinh, gscoord: `${p.lat}|${p.lng}` });
  const xa = new Map(g.query.geosearch.filter((x) => x.pageid > TRANG_DAU_2020).map((x) => [x.pageid, Math.round(x.dist)]));
  const ma = [...xa.keys()];
  const ra = [];
  for (let i = 0; i < ma.length; i += 50) {
    await cho(1200);
    const j = await api({
      pageids: ma.slice(i, i + 50).join("|"), prop: "imageinfo", iiprop: "url|size|extmetadata", iiurlwidth: 500,
      iiextmetadatafilter: "DateTimeOriginal|LicenseShortName|LicenseUrl|Artist|ImageDescription",
    });
    for (const q of Object.values(j.query?.pages ?? {})) {
      const f = q.imageinfo?.[0];
      if (!f) continue;
      const m = Object.fromEntries(Object.entries(f.extmetadata ?? {}).map(([k, v]) => [k, chu(v.value)]));
      const ngay = m.DateTimeOriginal ?? "";
      const ten = q.title.slice(5);
      if (Number(ngay.match(/\b(19|20)\d\d\b/)?.[0] ?? 0) < NAM_MOI) continue;
      if (!GIAY_PHEP.test(m.LicenseShortName ?? "") || f.width < 1600 || f.width <= f.height || daXem.has(ten)) continue;
      ra.push({
        ten, trang: f.descriptionurl, thu: f.thumburl, co: [f.width, f.height], ngayChup: ngay.slice(0, 19), xaMet: xa.get(q.pageid),
        tacGia: m.Artist ?? "", giayPhep: m.LicenseShortName, giayPhepUrl: m.LicenseUrl ?? "", moTa: (m.ImageDescription ?? "").slice(0, 200),
      });
    }
  }
  return ra.sort((a, b) => a.xaMet - b.xaMet).map((x, i) => ({ so: i + 1, ...x }));
}

function vietTrangXem(uv) {
  const khoi = noi.filter((p) => uv[p.id]?.length).map((p) => `<h2>${the(p.ten)} <code>${p.id}</code></h2><p>${the(p.vung)}. Cần: ${the(p.goc)}. ${the(p.luuY)}</p><div>${uv[p.id].map((x) => `<a href="${the(x.trang)}" target="_blank" rel="noopener"><img loading="lazy" src="${the(x.thu)}" alt=""><b>${x.so}</b> ${the(x.ngayChup.slice(0, 10))}, cách ${x.xaMet} m, ${x.co.join("×")}<br>${the(x.ten.slice(0, 90))}</a>`).join("")}</div>`);
  writeFileSync(new URL("xem.html", thuMuc), `<!doctype html><meta charset="utf-8"><title>Ảnh để chọn</title><style>body{font:15px system-ui;margin:24px}div{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:14px}a{color:#222;text-decoration:none;font-size:13px}img{display:block;width:100%;aspect-ratio:3/2;object-fit:contain;background:#eee}b{font-size:20px}</style>${khoi.join("")}`);
}

const [lenh = "quet", ...thamSo] = process.argv.slice(2);
const uv = doc(tepUngVien, {});
const loi = [];
if (lenh === "tai") {
  const nguon = doc(tepNguon, []);
  for (const [id, so] of thamSo.flatMap((t) => { const [i, s = ""] = t.split("="); return s.split(",").map((n) => [i, Number(n)]); })) {
    const x = uv[id]?.find((a) => a.so === so);
    if (!x) { loi.push(`${id}=${so}: không có số này trong xem.html`); continue; }
    const file = `${id}-${so}.jpg`;
    try {
      if (!existsSync(new URL(file, thuMuc))) {
        writeFileSync(new URL(file, thuMuc), await hoi(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(x.ten.replace(/ /g, "_"))}?width=1920`, "anh"));
        await cho(1500);
      }
      if (!nguon.some((n) => n.file === file)) nguon.push({ id, file, trang: x.trang, tacGia: x.tacGia, giayPhep: x.giayPhep, giayPhepUrl: x.giayPhepUrl, ngayChup: x.ngayChup, ghiChu: "" });
      ghi(tepNguon, nguon);
      console.log(`${file} xong`);
    } catch (e) { loi.push(`${file}: ${e.message}`); }
  }
} else if (lenh === "quet") {
  const sai = thamSo.filter((i) => !noi.some((p) => p.id === i));
  if (sai.length) loi.push(`không có id: ${sai.join(", ")}`);
  const lam = noi.filter((p) => p.lat && (thamSo.length ? thamSo.includes(p.id) : !uv[p.id])); // nơi chưa có tọa độ thì tìm tay
  for (const [i, p] of lam.entries()) {
    try {
      uv[p.id] = await quet(p);
      ghi(tepUngVien, uv);
      vietTrangXem(uv);
      console.log(`${i + 1}/${lam.length} ${p.id}: ${uv[p.id].length} ảnh để xem`);
    } catch (e) { loi.push(`${p.id}: ${e.message}`); }
    await cho(1200);
  }
  console.log(`Có ảnh để xem: ${noi.filter((p) => uv[p.id]?.length).length}/${noi.length} nơi. Mở docs/handover/anh-moi-dot4/xem.html để chọn.`);
} else loi.push(`không có lệnh "${lenh}", dùng quet hoặc tai`);
if (loi.length) { console.log(`\nChưa xong ${loi.length} mục, chạy lại lệnh cũ:\n${loi.join("\n")}`); process.exitCode = 1; }
