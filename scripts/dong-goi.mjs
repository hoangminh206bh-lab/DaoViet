#!/usr/bin/env node
/**
 * Đóng gói trang web thành một thư mục gọn (kèm tệp zip) để mở trong VS Code.
 *
 *   node scripts/dong-goi.mjs [thư mục đích]     mặc định: dist/DaoViet
 *
 * Gói chỉ gồm các trang đang dùng, mã nguồn trong js/app và những ảnh thật sự xuất hiện trên trang.
 * Mở bằng Live Server thì chạy mã gốc; nhấp đúp vào index.html thì chạy bản gộp trong js/mo-truc-tiep,
 * vì trình duyệt không cho module và fetch hoạt động với tệp mở thẳng từ ổ đĩa.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const OUT = resolve(process.argv[2] || join(ROOT, "dist/DaoViet"));
if (existsSync(OUT) && readdirSync(OUT).length && !existsSync(join(OUT, "DOC-TRUOC.txt"))) {
  console.error(`${OUT} đã có tệp khác, chọn thư mục trống.`);
  process.exit(1);
}
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const read = (p) => readFileSync(join(ROOT, p), "utf8");
const write = (p, s) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); writeFileSync(join(OUT, p), s); };
const copy = (p) => { mkdirSync(dirname(join(OUT, p)), { recursive: true }); cpSync(join(ROOT, p), join(OUT, p), { recursive: true }); };

const PAGES = ["index", "kham-pha", "vung-dat", "dia-danh", "ban-do", "chuyen-di", "yeu-thich",
  "ghi-cong", "lienhe", "chinh-sach", "ve-dao-viet", "di-doan", "da-lat-2-ngay-1-dem"];

/* Mã nguồn và dữ liệu */
["css/cinematic.css", "css/tu-chon.css", "css/doan.css", "css/festive.css", "js/app", "js/lienhe.js", "libs", "data/index.json", "data/regions.json", "data/regions-en.json",
  "data/legacy-groups.json", "data/credits.json", "data/places"].forEach(copy);

/* Trang: thay thẻ module bằng khoi-dong.js, tách đoạn mã nằm trong lienhe.html ra tệp riêng */
const modules = {};
for (const page of PAGES) {
  let html = read(`${page}.html`).replace(/\s*<link rel="(?:manifest|modulepreload|preload)"[^>]*>/g, "");
  html = html.replace(/<script type="module"(?: src="\.\/js\/app\/([a-z-]+)\.js")?>([\s\S]*?)<\/script>/, (_, src, inline) => {
    const name = src || "contact";
    if (!src) write("js/app/contact.js", `// Trang Liên hệ\n${inline.replace(/^ {4}/gm, "").replaceAll("./js/app/", "./").trim()}\n`);
    modules[name] = true;
    return `<script src="./js/khoi-dong.js" data-trang="${name}"></script>`;
  });
  write(`${page}.html`, html);
}

write("js/khoi-dong.js", `/* Chọn cách chạy mã của trang.
   - Mở bằng Live Server hay trên mạng: chạy thẳng mã gốc trong js/app/.
   - Nhấp đúp mở tệp HTML: trình duyệt chặn module và fetch, nên dùng bản gộp sẵn trong js/mo-truc-tiep/. */
(function () {
  var trang = document.currentScript.dataset.trang;
  if (location.protocol === "file:") {
    document.write('<script defer src="./js/mo-truc-tiep/du-lieu.js"><\\/script>');
    document.write('<script defer src="./js/mo-truc-tiep/trang.js" data-trang="' + trang + '"><\\/script>');
  } else {
    document.write('<script type="module" src="./js/app/' + trang + '.js"><\\/script>');
  }
})();
`);

/* Bản gộp cho trường hợp nhấp đúp */
const entry = join(OUT, "js/_vao.js");
writeFileSync(entry, `const trang = {\n${Object.keys(modules).map((m) => `  ${m}: () => import("./app/${m}.js"),`).join("\n")}\n};\ntrang[document.currentScript.dataset.trang]();\n`);
execFileSync("npx", ["--yes", "esbuild@0.28.2", entry, "--bundle", "--format=iife", "--charset=utf8", "--minify-whitespace", "--minify-syntax",
  "--log-level=warning", `--outfile=${join(OUT, "js/mo-truc-tiep/trang.js")}`], { stdio: "inherit" });
rmSync(entry);
const data = {};
for (const f of ["index", "regions", "regions-en", "legacy-groups", "credits"]) data[`${f}.json`] = JSON.stringify(JSON.parse(read(`data/${f}.json`)));
for (const f of readdirSync(join(ROOT, "data/places")).sort()) data[`places/${f}`] = JSON.stringify(JSON.parse(read(`data/places/${f}`)));
write("js/mo-truc-tiep/du-lieu.js", `/* Dữ liệu trong thư mục data/, gộp sẵn cho lúc mở tệp trực tiếp. Tạo tự động, đừng sửa tay. */
(function () {
  var kho = ${JSON.stringify(data, null, 0).replaceAll("\",\"", "\",\n\"").replaceAll("</script", "<\\/script")};
  var goc = window.fetch.bind(window);
  window.fetch = function (url, tuyChon) {
    var m = /(?:^|\\/)data\\/(.+\\.json)$/.exec(decodeURIComponent(String(url)));
    return m && kho[m[1]] ? Promise.resolve(new Response(kho[m[1]], { headers: { "Content-Type": "application/json" } })) : goc(url, tuyChon);
  };
  /* Trình duyệt không cho đổi địa chỉ của tệp mở từ ổ đĩa; bỏ qua để trang chạy tiếp. */
  var doi = history.replaceState.bind(history);
  history.replaceState = function (a, b, c) { try { doi(a, b, c); } catch (e) { /* giữ địa chỉ cũ */ } };
})();
`);

/* Ảnh: đúng những tệp có mặt trên trang */
const code = ["css/cinematic.css", "css/tu-chon.css", "css/festive.css", "js/lienhe.js", ...readdirSync(join(ROOT, "js/app")).map((f) => `js/app/${f}`), ...PAGES.map((p) => `${p}.html`)].map(read).join("\n");
const images = new Set(code.match(/(?:images|img)\/[A-Za-z0-9_./-]+\.(?:webp|avif|svg|png|jpe?g)/g));
readdirSync(join(ROOT, "img/fest")).forEach((f) => images.add(`img/fest/${f}`));
readdirSync(join(ROOT, "img/ban-do"), { recursive: true }).filter((f) => f.endsWith(".webp")).forEach((f) => images.add(`img/ban-do/${f}`));
for (const f of readdirSync(join(ROOT, "data/places"))) {
  const p = JSON.parse(read(`data/places/${f}`));
  images.add(`img/t/${p.id}.webp`);
  [p.image, ...(p.gallery || [])].filter(Boolean).forEach((c) => images.add(`img/${c.file}`));
}
const missing = [...images].filter((p) => !existsSync(join(ROOT, p)));
images.forEach((p) => { if (existsSync(join(ROOT, p))) copy(p); });

write(".vscode/extensions.json", `{\n  "recommendations": ["ritwickdey.LiveServer"]\n}\n`);
write("DOC-TRUOC.txt", `DẠO VIỆT - WEBSITE GIỚI THIỆU ĐIỂM DU LỊCH VIỆT NAM
HTML, CSS, JavaScript thuần, không dùng framework.

CÁCH MỞ TRONG VS CODE
1. Giải nén tệp zip.
2. VS Code: File > Open Folder, chọn thư mục DaoViet (thư mục có sẵn index.html).
3. Cài tiện ích "Live Server" (VS Code sẽ tự gợi ý).
4. Bấm chuột phải vào index.html, chọn "Open with Live Server".

Không có VS Code thì nhấp đúp vào index.html, trang vẫn chạy.
Cần có mạng để hiện phông chữ, nền bản đồ và gửi thư ở trang Liên hệ.

CÁC TRANG
index.html                Trang chủ
lienhe.html               Liên hệ, gửi góp ý
kham-pha.html             Tìm và lọc địa danh
vung-dat.html             Trang của từng vùng
dia-danh.html             Trang của từng địa danh
ban-do.html               Bản đồ
chuyen-di.html            Lịch trình từng vùng: đi đâu, ăn gì, đi bằng gì
yeu-thich.html            Nơi đã lưu
ghi-cong.html             Nguồn ảnh và giấy phép
chinh-sach.html           Chính sách bảo mật
ve-dao-viet.html          Ai làm trang, số liệu lấy ở đâu, công ty du lịch gửi gì
di-doan.html              Đi đông người, soạn phiếu hỏi giá
da-lat-2-ngay-1-dem.html  Tự chọn chuyến Đà Lạt và tính tiền

CÁC THƯ MỤC
css/                 Giao diện chung và trang trí Noel, Tết
js/app/              Mã nguồn của các trang
js/lienhe.js         Gửi thư ở trang Liên hệ
js/khoi-dong.js      Chọn cách chạy khi mở bằng Live Server hoặc nhấp đúp
js/mo-truc-tiep/     Bản gộp dùng khi nhấp đúp, tạo tự động
data/                Nội dung vùng đất và địa danh (JSON)
img/, images/        Ảnh
libs/                Leaflet (bản đồ), EmailJS (gửi thư)
`);
console.log(`Xong: ${OUT}\n${PAGES.length} trang, ${images.size - missing.length} ảnh${missing.length ? `; không thấy: ${missing.join(", ")}` : ""}`);
