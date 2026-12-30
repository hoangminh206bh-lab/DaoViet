// Đổi địa chỉ web trong toàn bộ mã nguồn khi chuyển sang tên miền khác.
//   node scripts/doi-ten-mien.mjs daoviet.id.vn --thu   chỉ đếm, không sửa gì
//   node scripts/doi-ten-mien.mjs daoviet.id.vn         sửa thật
// Muốn quay lại thì chạy lại với địa chỉ cũ, ví dụ: ten-tai-khoan.github.io/TenRepo
// Địa chỉ đang dùng được đọc từ thẻ canonical của index.html. Không đụng thư mục docs/ (hồ sơ cũ).
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dung = (loi) => { console.error(loi); process.exit(1); };

const args = process.argv.slice(2);
const thu = args.includes("--thu");
const nhap = (args.find((a) => !a.startsWith("--")) || "").replace(/^https?:\/\//, "").replace(/\/+$/, "");
const hopLe = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}(\/[A-Za-z0-9._-]+)?$/;
if (!hopLe.test(nhap)) dung("Gõ tên miền mới, viết thường, không dấu. Ví dụ: node scripts/doi-ten-mien.mjs daoviet.id.vn");

const canonical = readFileSync(resolve(root, "index.html"), "utf8").match(/rel="canonical" href="(https:\/\/[^"]+\/)"/);
if (!canonical) dung("Không tìm thấy thẻ canonical trong index.html, chưa sửa gì.");
const cu = canonical[1];
const moi = `https://${nhap}/`;
if (cu === moi) dung(`Web đang dùng ${moi} rồi, không có gì để đổi.`);
const mayCu = new URL(cu).hostname;
const mayMoi = new URL(moi).hostname;

const tep = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 })
  .split("\0")
  .filter((f) => /\.(html|js|mjs|cjs|py|json|xml|txt|md|webmanifest)$/.test(f) && !/^(docs|prototype-trip-planner)\//.test(f));

let soCho = 0;
let soTep = 0;
for (const f of tep) {
  const p = resolve(root, f);
  const truoc = readFileSync(p, "utf8");
  let n = truoc.split(cu).length - 1;
  let sau = truoc.replaceAll(cu, moi);
  // stage-pages.py so riêng tên máy chủ, không kèm đường dẫn.
  if (f === "scripts/stage-pages.py") {
    n += sau.split(`'${mayCu}'`).length - 1;
    sau = sau.replaceAll(`'${mayCu}'`, `'${mayMoi}'`);
  }
  if (!n) continue;
  soCho += n;
  soTep += 1;
  if (!thu) writeFileSync(p, sau);
}
console.log(`${thu ? "Sẽ đổi" : "Đã đổi"} ${soCho} chỗ trong ${soTep} tệp: ${cu} -> ${moi}`);
if (!thu) console.log("Tiếp theo: node scripts/kiem-link.mjs, xem git diff --stat, rồi làm phần 8 trong HUONG-DAN.md.");
