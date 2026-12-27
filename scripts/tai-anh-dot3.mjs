// Tải ảnh giấy phép mở trong docs/handover/tai-anh-dot3.json về docs/handover/anh-moi-dot3/.
// Chạy: node scripts/tai-anh-dot3.mjs   (chạy lại được, ảnh đã có thì bỏ qua)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { setTimeout as cho } from "node:timers/promises";

const goc = new URL("../docs/handover/", import.meta.url);
const danhSach = JSON.parse(readFileSync(process.argv[2] ?? new URL("tai-anh-dot3.json", goc), "utf8"));
const thuMuc = new URL(process.argv[3] ? `${process.argv[3]}/` : "anh-moi-dot3/", goc);
mkdirSync(thuMuc, { recursive: true });

const headers = { "User-Agent": "DaoVietPhotoFinder/1.0 (https://hoangminh206bh-lab.github.io/DaoViet/)" };
const loi = [];
for (const [stt, anh] of danhSach.entries()) {
  const dich = new URL(anh.luuThanh, thuMuc);
  if (existsSync(dich)) continue;
  let ghiChu = "";
  for (let lan = 0; lan < 3; lan++) {
    try {
      const r = await fetch(anh.tai, { headers });
      if (r.ok && r.headers.get("content-type")?.startsWith("image/")) {
        writeFileSync(dich, Buffer.from(await r.arrayBuffer()));
        ghiChu = "";
        break;
      }
      ghiChu = `HTTP ${r.status}`;
      if (r.status !== 429) break;
      await cho(Math.min(Number(r.headers.get("retry-after")) || 30, 120) * 1000);
    } catch (e) {
      ghiChu = e.message;
      await cho(3000);
    }
  }
  if (ghiChu) loi.push(`${anh.luuThanh}: ${ghiChu} (${anh.trang})`);
  console.log(`${stt + 1}/${danhSach.length} ${anh.luuThanh} ${ghiChu || "xong"}`);
  await cho(1500);
}
console.log(loi.length ? `\nChưa tải được ${loi.length} ảnh:\n${loi.join("\n")}` : "\nĐã đủ ảnh.");
