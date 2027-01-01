// Tạo docs/BANG-GIAY-PHEP.md từ data/credits.json. Chạy lại sau mỗi lần thêm hoặc đổi ảnh:
//   node scripts/bang-giay-phep.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const credits = JSON.parse(readFileSync(join(ROOT, "data/credits.json"), "utf8"));

/* Ảnh cần Minh tự xem lại. Lý do ghi theo những gì nhìn thấy trong ảnh, chưa phải kết luận pháp lý. */
const BUILDING = "Chụp cận công trình hoặc tượng thời nay";
const PEOPLE = "Thấy rõ mặt người";
const LOOK = {
  [BUILDING]: `h/samten-hills h/thien-vien-van-hanh g/thien-vien-van-hanh-1 h/lamvien h/linhphuoc g/linhphuoc-1 h/truclam h/bao-tang-lam-dong h/aqua-adventure g/aqua-adventure-1 g/aqua-adventure-2
    h/thap-quang-truong-tam-thang h/tuong-chua-kito-vua g/tuong-chua-kito-vua-1 h/thich-ca-phat-dai h/bao-tang-ba-ria-vung-tau h/cot-co-lung-cu
    h/nui-ta-cu h/lang-bac h/lang-gom-bat-trang h/cau-kinh-bach-long h/chua-bai-dinh h/ba-na-hills h/ban-dao-son-tra h/cau-rong g/cau-rong-1
    h/bien-my-khe h/bao-tang-the-gioi-ca-phe h/bao-tang-dak-lak h/pho-di-bo-nguyen-hue h/landmark-81 h/ben-ninh-kieu
    h/thien-vien-truc-lam-phuong-nam g/nui-ba-den-1 h/van-mieu-tran-bien h/dinh-doc-lap g/bao-tang-chung-tich-chien-tranh-1 h/chua-go-ken
    h/nui-sam h/vinwonders-nha-trang h/chua-ho-quoc h/yen-tu h/chua-tay-an h/nghia-trang-hang-duong h/ga-phan-thiet h/nha-tho-phan-thiet
    h/toan-canh-phan-thiet h/cot-moc-km0-ha-giang`,
  [PEOPLE]: `h/puppy-farm h/cho-phien-meo-vac g/ban-lac-1 h/mieu-ba-phi-yen h/lang-gom-thanh-ha h/lang-chai-ham-ninh h/pho-co-ha-noi g/doi-cat-bay-1`,
  "Có dấu tên người chụp trên ảnh": "h/ho-than-tho",
  "Ảnh minh hoạ, không chụp đúng địa danh": "h/bao-tang-tra-long-dinh",
};
const why = new Map();
for (const [reason, list] of Object.entries(LOOK)) for (const f of list.split(/\s+/)) why.set(`${f}.webp`, reason);

const cell = (s) => String(s ?? "").replaceAll("|", "\\|").replace(/\s+/g, " ").trim();
const link = (text, url) => (url ? `[${cell(text)}](${url.replaceAll("(", "%28").replaceAll(")", "%29")})` : cell(text));
const families = [["CC BY-SA", /^CC BY-SA/], ["CC BY", /^CC BY(?!-)/], ["CC0", /^CC0/], ["Phạm vi công cộng", /public domain/i], ["Pexels", /^Pexels/], ["Unsplash", /^Unsplash/]];
const USE = {
  "CC BY": "Được, phải ghi tên tác giả, giấy phép và phần đã sửa", "CC BY-SA": "Được, như CC BY, bản ảnh đã sửa giữ cùng giấy phép", CC0: "Được, không bắt buộc ghi công",
  "Phạm vi công cộng": "Được", Pexels: "Được, không bán lại nguyên ảnh", Unsplash: "Được, không bán lại nguyên ảnh",
};
const famOf = (r) => families.find(([, re]) => re.test(r.license))?.[0];

const stop = [];
const onDisk = ["h", "g"].flatMap((d) => readdirSync(join(ROOT, "img", d)).map((f) => `${d}/${f}`));
const listed = new Set(credits.map((r) => r.file));
for (const f of onDisk) if (!listed.has(f)) stop.push(`${f}: có ảnh nhưng chưa ghi nguồn trong data/credits.json`);
for (const r of credits) {
  if (!existsSync(join(ROOT, "img", r.file))) stop.push(`${r.file}: có dòng ghi công nhưng không thấy ảnh`);
  if (!r.author || !r.sourceUrl || !r.license) stop.push(`${r.file}: thiếu tác giả, nguồn hoặc giấy phép`);
  if (/\bN[CD]\b/.test(r.license)) stop.push(`${r.file}: ${r.license} không cho dùng thương mại hoặc không cho sửa`);
  if (!famOf(r)) stop.push(`${r.file}: giấy phép lạ (${r.license})`);
}
for (const f of why.keys()) if (!listed.has(f)) stop.push(`${f}: nằm trong danh sách cần xem nhưng không còn ảnh`);

const swap = (r) => (!why.has(r.file) ? "" : credits.filter((o) => o.id === r.id && !why.has(o.file)).map((o) => `\`${o.file}\``).join(", ") || "chưa có");
const rows = [...credits].sort((a, b) => a.region.localeCompare(b.region) || a.file.localeCompare(b.file));
const noLink = credits.filter((r) => !r.licenseUrl);
const count = (name) => credits.filter((r) => famOf(r) === name).length;
const out = `# Bảng giấy phép ảnh, video, nhạc của Dạo Việt

Tệp này do \`scripts/bang-giay-phep.mjs\` tạo ra từ \`data/credits.json\`. Đổi ảnh xong thì chạy lại lệnh \`node scripts/bang-giay-phep.mjs\`.
Đây là bảng rà soát để tự kiểm tra, không phải ý kiến luật sư.

## Tóm tắt

- Ảnh địa danh đang dùng: **${credits.length}** ảnh, ảnh nào cũng có tác giả, trang nguồn và tên giấy phép.
- Ảnh có giấy phép cấm dùng thương mại (NC) hoặc cấm sửa (ND): **0**.
- Video và nhạc trên web: **không có**.
- Ảnh cần tự xem lại trước khi nộp đơn: **${why.size}** (cột "Cần xem").
- Ảnh chưa có link giấy phép riêng: **${noLink.length}**${noLink.length ? ` (${noLink.map((r) => `\`${r.file}\``).join(", ")}). Trang nguồn ghi là phạm vi công cộng.` : "."}

| Giấy phép | Số ảnh | Dùng thương mại |
|---|---:|---|
${families.map(([n]) => `| ${n} | ${count(n)} | ${USE[n]} |`).join("\n")}

## Vì sao có ảnh "cần xem"

Giấy phép ở trên là của **người chụp ảnh**. Công trình, tượng và người trong ảnh có thể còn quyền riêng.
Theo trang tổng hợp của Wikimedia Commons về Việt Nam, từ 1/1/2023 ảnh chụp công trình kiến trúc, tác phẩm mỹ thuật ở nơi công cộng chỉ được dùng không cần xin phép khi **không nhằm mục đích thương mại**
([nguồn](https://commons.wikimedia.org/wiki/Commons:Copyright_rules_by_territory/Vietnam), xem ngày 29/12/2026).
Chưa rõ quy định này áp dụng tới đâu cho một trang giới thiệu du lịch có liên kết tiếp thị, nên ảnh vẫn để nguyên và được đánh dấu để Minh quyết.
Trong ${why.size} ảnh đó, ${credits.filter((r) => why.has(r.file) && swap(r) !== "chưa có").length} ảnh có sẵn ảnh khác của cùng nơi để thay, còn lại phải tìm ảnh mới (phong cảnh rộng, không lấy cận công trình) trên Wikimedia Commons, Pexels hoặc Unsplash.
${Object.entries(LOOK).map(([reason, list]) => `\n- **${reason}**: ${list.split(/\s+/).length} ảnh`).join("")}

## Thứ khác trên web, không phải ảnh địa danh

| Thứ gì | Ở đâu | Nguồn | Giấy phép |
|---|---|---|---|
| Hình trang trí Noel, Tết, bản đồ (26 tệp SVG) | \`img/fest/\` | Vẽ riêng cho Dạo Việt bằng Claude, 28–29/12/2026 | Của dự án |
| Biểu tượng Dạo Việt | \`images/brand/favicon*\`, \`icon-512.png\`, \`apple-touch-icon.png\` | Làm trong dự án, 20/12/2026 | Của dự án |
| Ảnh hiện khi gửi link | \`images/brand/chia-se.jpg\` | Cắt từ \`h/ruong-bac-thang-mu-cang-chai.webp\`, ảnh của Hoach Le Dinh | Unsplash License |
| Đường biên tô màu trên bản đồ | \`js/app/bien-gioi.js\` | [Natural Earth](https://www.naturalearthdata.com/), qua gói world-atlas, đã sửa phần Hoàng Sa, Trường Sa | Phạm vi công cộng |
| Nền bản đồ nhìn xa (320 ô ảnh) | \`img/ban-do/\` | [Natural Earth II, bản 1:10 triệu](https://www.naturalearthdata.com/downloads/10m-raster-data/), cắt nhỏ và tô lại màu 29/12/2026 | Phạm vi công cộng ([điều khoản](https://www.naturalearthdata.com/about/terms-of-use/)) |
| Nền bản đồ đường phố khi phóng gần | tải từ mạng | [OpenFreeMap](https://openfreemap.org/), dữ liệu OpenStreetMap | Miễn phí, cho dùng thương mại, phải ghi nguồn ở góc bản đồ ([điều khoản](https://openfreemap.org/tos/), đọc 29/12/2026); dữ liệu OpenStreetMap theo ODbL |
| Thư viện vẽ đường phố protomaps-leaflet 5.1.0 | \`libs/protomaps-leaflet/\` | [Protomaps](https://github.com/protomaps/protomaps-leaflet) | BSD 3-Clause, có tệp giấy phép kèm theo |
| Thư viện bản đồ Leaflet 1.9.4 | \`libs/leaflet/\` | [leafletjs.com](https://leafletjs.com/) | BSD 2-Clause |
| Thư viện gửi thư EmailJS 5.0.3 | \`libs/emailjs-browser-5.0.3.min.js\` | EmailJS | BSD 3-Clause, có tệp giấy phép kèm theo |
| Phông Be Vietnam Pro, Newsreader | tải từ Google Fonts | Google Fonts | SIL Open Font License |

## Tệp có trong kho mã nhưng không đưa lên web

- \`docs/handover/media/\`: 12 đoạn quay màn hình bản web cũ (đoán theo tên tệp, chưa mở xem từng đoạn).
- \`images/\` (trừ \`images/brand/\`), \`assets/\` và ảnh trong \`prototype-*\`: ảnh của bản web cũ. Từ 29/12/2026 bước đăng web bỏ các thư mục này ra ngoài.
- Đã xoá 3 ảnh Thung lũng Tình Yêu do người dùng gửi vì không xác định được tác giả. Lịch sử Git vẫn còn bản cũ.

## Bảng từng ảnh

Đường dẫn tính từ thư mục \`img/\`. Ảnh chính (\`h/\`) còn có bản thu nhỏ cùng tên trong \`img/t/\`.
Cột cuối: ảnh khác của cùng nơi đó đang có sẵn trên web và không bị đánh dấu, dùng thay được ngay.

| Ảnh | Địa danh | Tác giả | Giấy phép | Nguồn | Cần xem | Thay được bằng |
|---|---|---|---|---|---|---|
${rows.map((r) => `| \`${r.file}\` | ${cell(r.name)} | ${cell(r.author)} | ${link(r.license, r.licenseUrl)} | ${link("mở", r.sourceUrl)} | ${why.get(r.file) || ""} | ${swap(r)} |`).join("\n")}
`;
if (stop.length) { console.error(`Chưa ghi bảng, còn ${stop.length} chỗ cần sửa:\n- ${stop.join("\n- ")}`); process.exit(1); }
writeFileSync(join(ROOT, "docs/BANG-GIAY-PHEP.md"), out);
console.log(`Đã ghi docs/BANG-GIAY-PHEP.md: ${credits.length} ảnh, ${why.size} ảnh cần xem, ${noLink.length} ảnh chưa có link giấy phép.`);
