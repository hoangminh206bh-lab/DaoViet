# Báo cáo bổ sung ảnh phụ cho 8 địa danh Đà Lạt

**Trạng thái triển khai:** ảnh gốc và derivative đã kiểm tra, tích hợp, commit và push trên `arena/6025a152-daoviet`. PR #3 đã được hợp nhất vào `main` ngày 14/12/2026 (merge commit `7d3d629c4aa1300054559221d16e2704bfea54ce`). Branch không được tạo mới vì phiên Arena cố định branch hiện hành.

## Kết quả tóm tắt

- Đã dùng 8 JPEG đính kèm tương ứng đúng các trang nguồn mà người dùng chỉ định, lưu nguyên byte trong `docs/handover/anh-de-duyet/candidates/originals-secondary/`.
- Tất cả 8 file giải mã được, định dạng JPEG và dimensions khớp thông tin trang nguồn. Bảy file Wikimedia Commons khớp SHA-1 từ `imageinfo` API; Pexels không hiển thị checksum nguồn, nên SHA-256 được ghi là fingerprint local, không tuyên bố là checksum origin.
- Đã xem/so sánh contact sheet của mỗi ảnh chính và ảnh phụ. Không có ảnh trùng hoặc gần như cùng khung hình; cả 8 candidate khớp nội dung/địa danh theo trang nguồn. Langbiang là bảng tên địa điểm (khác cảnh núi của ảnh chính), Dinh là nội thất thay cho ngoại thất, Ga là đầu máy thay cho mặt tiền, hai ảnh Datanla là hai góc tầng thác khác nhau.
- Tạo WebP riêng, cạnh dài tối đa 1400 px, quality 86, giữ tỉ lệ và không upscale; output có thể được xem trong `images/detail-secondary/`.
- `data/dalat.js` có đủ các trường secondary image, alt, dimensions, caption và credit metadata cho 8 entry; entry Thung lũng Tình Yêu và ảnh phụ cũ không bị sửa.
- `js/diadanh.js` render credit gọn có liên kết tác giả/source và license dưới ảnh phụ. Ghi chú dài dưới ảnh chính LM8 được ẩn riêng cho `id === 'thunglungtinhyeu'`; metadata trong data/handover vẫn được giữ. Credit ảnh chính các địa danh khác không bị ẩn.
- Bảng nguồn/license được cập nhật tại `docs/handover/Bang-Nguon-Giay-Phep-Anh.md`. So sánh trực quan nằm ở `docs/handover/anh-de-duyet/previews/Secondary-8-vs-main.png`.

## Bảng file và xác minh

| ID | JPEG gốc đã lưu | Kích thước nguồn | Bytes | SHA-256 local | WebP derivative (dimensions; bytes) |
|---|---|---:|---:|---|---|
| `xuanhuong` | `candidates/originals-secondary/xuanhuong.jpg` | 2568×1926 | 1,240,025 | `856abd7bb5d4aca31ff69b43b6fd04010a3e14e9a0acc8a7e5255e29c48644cd` | `images/detail-secondary/xuanhuong.webp` (1400×1050; 315,264) |
| `lamvien` | `candidates/originals-secondary/lamvien.jpg` | 4000×2250 | 2,238,576 | `6c57de88a426bc14ea64dffea7712630d2d83cb4475374e252614d3e0a896457` | `images/detail-secondary/lamvien.webp` (1400×788; 428,464) |
| `langbiang` | `candidates/originals-secondary/langbiang.jpeg` | 3456×2592 | 4,557,542 | `b15f353809e590d4ff1e8b0724d22f0f61873e23af39a44b5b9089bc979deb3e` | `images/detail-secondary/langbiang.webp` (1400×1050; 239,486) |
| `caudat` | `candidates/originals-secondary/caudat.jpg` | 1600×1107 | 1,230,284 | `90627e64c75970036c123f43888864821b6f8bfd42b8c8fa8b9965ce7a946e` | `images/detail-secondary/caudat.webp` (1400×969; 358,490) |
| `ga` | `candidates/originals-secondary/ga.jpeg` | 2048×1536 | 996,466 | `65695083a2e1a1b5b54357ed4efcb5451de54e600b10646f42907eb03a32e91b` | `images/detail-secondary/ga.webp` (1400×1050; 129,656) |
| `dinh` | `candidates/originals-secondary/dinh.jpeg` | 2592×1944 | 2,012,287 | `3b22e6e259e3a2faf38e436b14be557ed7439b1cb1b45812541b15980772ebe6` | `images/detail-secondary/dinh.webp` (1400×1050; 168,282) |
| `datanla` | `candidates/originals-secondary/datanla.jpg` | 2592×1944 | 1,644,271 | `e35a02961abe6f1fcb3a3e0aaa756d213c3fa177191c70b812490013d49a7f17` | `images/detail-secondary/datanla.webp` (1400×1050; 298,006) |
| `truclam` | `candidates/originals-secondary/truclam.jpg` | 3296×2472 | 1,958,568 | `f75ff1975bd276fb16cc8aa48b44a378a6ce4c08afa0f179a96932e7ebc5289d` | `images/detail-secondary/truclam.webp` (1400×1050; 274,034) |

> Pexels không cung cấp checksum kiểm chứng qua trang; bảy SHA-1 Wikimedia local khớp chính xác metadata Commons API.

## Nguồn / credit

1. Hồ Xuân Hương — Bún bòa, CC0 1.0, Wikimedia Commons.
2. Quảng trường Lâm Viên — Phi Long, Pexels License.
3. Núi Langbiang — Tilamdong, Public Domain (Commons PD-self).
4. Đồi chè Cầu Đất — Hmoong, CC BY 2.0.
5. Ga Đà Lạt — Dragfyre, CC BY-SA 3.0.
6. Dinh Bảo Đại III — Prenn, CC BY-SA 3.0.
7. Thác Datanla — thalling55, CC BY 2.0.
8. Thiền viện Trúc Lâm — Bùi Thụy Đào Nguyên, CC BY-SA 3.0.

URL source và license chi tiết, SHA-1 Commons/local match, SHA-256, kích thước và notes crop/nội dung nằm trong bảng cập nhật `docs/handover/Bang-Nguon-Giay-Phep-Anh.md`.

## Kiểm thử

- `node --check data/dalat.js js/diadanh.js js/main.js main.js` — pass.
- Node VM kiểm tra 9 ID theo đúng thứ tự; đủ secondary image/path/alt/caption cho 9/9; credit source/license links cho 8 ảnh mới — pass.
- Node VM render chi tiết 9 địa danh: ảnh chính/phụ/caption hiển thị; credit ảnh phụ có link tác giả/source và license; riêng LM8 không còn dòng nguồn dài dưới ảnh chính; credit ảnh chính các địa danh khác vẫn giữ — pass.
- Pillow đọc/giải mã đủ 8 originals JPEG và 8 derivatives WebP; dimensions, format, bytes và SHA-256 được ghi; 7 SHA-1 so với Commons API khớp — pass.
- Contact sheet `Secondary-8-vs-main.png` đã được xem để so nội dung/góc chụp; các cặp đều khác ảnh/góc, không thấy trùng lặp gần như nhau.
- Các ảnh panel cũ `images/<id>-2.*` còn tồn tại; không có file panel/3D nào bị ghi đè.
- CSS hiện có cho ảnh phụ: `width:min(100%,640px)`, ảnh `width:100%; height:auto`; review tĩnh cho responsive/co tỷ lệ đúng — đạt. Chưa có browser automation/browser để xác nhận pixel thực tế trên viewport desktop/mobile, do đó chưa tuyên bố visual browser test.
- `git diff --check` — pass.

## Files

**Sửa:** `data/dalat.js`, `js/diadanh.js`, `diadanh.html` (cache-bust), `docs/handover/Bang-Nguon-Giay-Phep-Anh.md`.

**Thêm:** 8 WebP tại `images/detail-secondary/`; 8 JPEG originals tại `docs/handover/anh-de-duyet/candidates/originals-secondary/`; `docs/handover/anh-de-duyet/previews/Secondary-8-vs-main.png`; báo cáo này.

**Không thay:** ảnh chính, thứ tự/ID/cấu trúc tour; ảnh phụ cũ Love Valley; các file `images/<id>-2.*` của panel 3D.

## Git / PR

- Branch được dùng: `arena/6025a152-daoviet` (phiên Arena cố định branch; không tạo/chuyển branch).
- Commit triển khai ảnh: `a5703bb` — `Add verified secondary photos for Dalat landmarks`, đã push lên origin.
- PR: [#3 Add credited secondary images to Dalat detail pages](https://github.com/hoangminh206bh-lab/DaoViet/pull/3), base `main`. **Đã hợp nhất** ngày 14/12/2026, merge commit `7d3d629c4aa1300054559221d16e2704bfea54ce`; trạng thái “đang mở” bên dưới là số liệu tại thời điểm viết báo cáo.
- PR #2 cho thay Crazy House/Thung lũng Tình Yêu đã merged trước lượt này; không thay đổi trạng thái merge.
- Browser visual test chưa có; PR nêu rõ preview thủ công còn cần thiết. Tuyệt đối không merge tự động.

## Đồng bộ PR #3 sau khi rà soát diff

- Đã fetch và merge `origin/main` tại `dd596a800b4283f8cfe5a28fc881a8a13c422a9d` vào branch phiên hiện hành; không reset/force-push.
- Xử lý conflict ở `diadanh.html`, `js/diadanh.js` và bảng nguồn bằng cách lấy phiên bản main làm nền; chỉ giữ phần render credit ảnh phụ và điều kiện ẩn credit dài riêng LM8, đồng thời tăng cache-bust của JS/data detail.
- So sánh trực tiếp `git diff origin/main`: không còn thay đổi lặp lại về `dalat.html`, `dalat-3d.html`, `README.md`, `index.html`, `js/main.js` hoặc `main.js`. `data/dalat.js` chỉ thêm metadata secondary cho 8 entry; ảnh phụ Love Valley nguyên trạng.
- Bộ kiểm tra sau merge pass: cú pháp JS, thứ tự 9 ID, tất cả ảnh chính/phụ và alt/caption, credit nguồn/license, điều kiện LM8, 8 JPEG gốc + 8 WebP giải mã được, ảnh panel cũ còn nguyên, HTML local refs và `git diff --check`.
- Merge commit hoàn tất: `94e08be` (`Merge origin/main before secondary photo review`); giữ nguyên cả hai parent, không reset/rebase/force-push.
- GitHub API xác nhận PR #3 ở head `34937167e6c445443dab130766af3378d8bb2c7a`: `mergeable: true`, `mergeable_state: clean`, đang open, đúng 23 file thay đổi. Check-runs API trả `total_count: 0`; repo chưa có workflow/CI runs cho commit đó. Một commit báo cáo-only sau đó giữ nguyên danh sách code/assets.
- Browser responsive pixel test vẫn chưa có công cụ chạy trong sandbox; preview port 8081 còn hoạt động.
