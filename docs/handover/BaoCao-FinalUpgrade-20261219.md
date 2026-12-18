# Báo cáo Final Upgrade — “Từ sương đến biển”

Ngày: 19/12/2026 (giờ Việt Nam) · Nhánh: `arena/64b563e4-daoviet` · PR #32
Người thực hiện: Arena Agent (được uỷ quyền điều phối)

## 1. Tóm tắt điều hành

- Trang chủ đã chuyển sang **một khung duy nhất “sương ↔ biển”**: hai vùng cùng một hàng 50:50, ảnh tràn khung,
  không còn hai card trắng, không còn `.final-chapters`, không còn `js/home-final.js`.
- Mở đầu điện ảnh **3,8 s** (desktop) / **3 s** (mobile) bằng CSS transform + opacity, không WebGL/Three.js/Lenis,
  không khoá cuộn, không loader, bỏ qua khi `prefers-reduced-motion` hoặc quay lại trong phiên.
- Đã gỡ mọi lối vào “Hành trình ven biển” khỏi luồng chính (trang chủ, Vũng Tàu, sitemap), đánh `noindex` cho
  trang bị từ chối, **không xoá** prototype/dữ liệu nghiên cứu.
- Bản đồ 8 địa danh đã được chuyển sang trang tổng quan Vũng Tàu trong một `<details>` (`#ban-do`), có chọn pin,
  xem ảnh/mô tả, lọc theo nhóm chủ đề, lưu yêu thích và thêm vào lịch trình.
- Bộ chuyển ngôn ngữ 5 ngôn ngữ của bản cập nhật từ xa (`js/language-switch.js` + `international.html`) được giữ
  nguyên và nối vào trang chủ mới; phần planner tiếng Anh **chưa dịch** — xem mục 6.

## 2. Việc đã hoàn thành theo nhiệm vụ

### Nhiệm vụ 1 (P0) — bố cục chọn vùng đất
- Desktop: `.journey-panels` là flex hai nửa bằng nhau trong **cùng một khung**, ảnh `object-fit:cover` tràn khung,
  hover đổi tỉ lệ 55:45 nhưng **nút không dịch chỗ** (đo `btnX = 63 px` trước và sau hover).
- Mobile (320/390/768 px): hai nửa phong cảnh **cùng hàng**, nội dung phụ (mô tả, meta) được rút gọn, mỗi vùng một
  nút ≥ 44 px, không hover, `scrollWidth − clientWidth = 0` ở cả ba bề rộng.
- Giữ nguyên ảnh hero Final Upgrade (`images/final/*`), không ảnh AI, không đổi bảng màu/nhận diện.
- Khung phủ đúng viewport: 1366 → 768 px, 1920 → 1080 px (không còn dải nền tối dưới khung).

### Nhiệm vụ 2 (P0) — animation mở đầu
- Timeline desktop 3,8 s: 0–0,95 s màn sương tan hai phía (`.journey-curtain`, dịch ±14 %, alpha ≤ 0,58 + mask);
  0,14–0,94 s typography/CTA nổi lên theo nhịp lệch pha; ~1,5–2,8 s dải sáng `dv-sweep` quét qua đường nối và
  `dv-horizon` sáng dần; 2,8–3,8 s ổn định. Tiêu đề nét hoàn toàn từ ~1,6 s.
- Mobile: 3 s, giảm biên độ/duration.
- Bỏ qua hoàn toàn với `prefers-reduced-motion` (`html.dv-cinema` không được thêm, tiêu đề/CTA hiện ngay opacity 1)
  và với lần xem thứ hai trong phiên (`sessionStorage['dv-journey-20261219']`).
- Trang vẫn tương tác trong lúc animation chạy: bấm CTA ở ~0,2 s đã điều hướng sang `lap-ke-hoach.html`.
- Sửa lỗi thị giác phát hiện khi quay video: `.journey-horizon` trước đây là một **tấm tối** hình chữ nhật giữa hai ảnh;
  nay chỉ còn ánh sáng (mix-blend `screen` + mask), không còn mảng tối.
- Bằng chứng video: `docs/handover/media/opening-desk.mp4|webm` (1366×768, ~6 s) và
  `docs/handover/media/opening-mob.mp4|webm` (390×844, ~6 s). Video quay bằng Chromium thật, khung hình lấy từ CDP
  screencast của chính lần tải trang đầu tiên (không dựng lại).

### Nhiệm vụ 3 (P0) — chốt Vũng Tàu
- Gỡ CTA “Hành trình ven biển” khỏi `vung-tau.html` (thay bằng “Bản đồ 8 điểm ↓”), gỡ khỏi `index.html`,
  gỡ khỏi `sitemap.xml`; thêm `<meta name="robots" content="noindex">` cho `hanh-trinh-ven-bien.html` và
  `vung-tau-3d.html`. Các tệp prototype vẫn còn trong repo để tham chiếu, không bị xoá.
- Bản đồ 8 pin mới trong `vung-tau.html` (`#ban-do`, `<details>` mặc định đóng): 8 nút pin 44 px trên nền
  `images/coastal/ban-do-noi.webp` (Copernicus DEM), panel chọn điểm gồm ảnh, nhóm chủ đề, mô tả ngắn, nút
  “Xem trang chi tiết”, “Thêm vào lịch trình” (`lap-ke-hoach.html?add=vung-tau%3A<id>`), nút yêu thích dùng chung
  `DAO_VIET_FAVORITES`, bộ lọc 3 nhóm + “Tất cả”, danh sách chọn thay thế cho bàn phím/trình đọc màn hình.
- Không suy đoán tuyến, thời gian hay khoảng cách: ghi chú nói rõ sơ đồ chỉ là vị trí tương đối.
- Liên kết trong bản hướng dẫn quốc tế (`js/international-guide.js`) trỏ về `vung-tau.html?map=<nhóm>#ban-do`
  thay vì mở trang ven biển.

### Nhiệm vụ 4 (P0) — đồng bộ hai trang tổng quan
- `dalat.html` và `vung-tau.html` dùng cùng template `.vt-overview`: cùng breadcrumb “← Trang chủ”, cùng hero
  `region-hero`, cùng danh sách địa danh + tìm kiếm/lọc, cùng khối yêu thích, cùng CTA “Lên kế hoạch chuyến đi”,
  cùng footer và lối về trang chủ. Khác biệt có chủ đích: Đà Lạt có “Khám phá 3D” (tuỳ chọn), Vũng Tàu có bản đồ 8 điểm.

### Nhiệm vụ 5 (P1) — đa ngôn ngữ: **một phần**
- Đã có (từ nhánh từ xa, đã kiểm lại): 5 ngôn ngữ vi/en/zh-Hans/ko/ja; `international.html` là bản hướng dẫn dịch
  gồm 2 trang tổng quan theo vùng, 23 địa danh (tên + mô tả + mẹo), yêu thích, nút mở planner; bộ chuyển ngôn ngữ
  có mặt trên trang chủ mới và các trang chính, giữ `region`/`place`/`view` khi chuyển.
- Bổ sung lần này: mọi nút “Lên kế hoạch” từ bản dịch mang theo `?lang=`, và `lap-ke-hoach.html` hiển thị thông báo
  tiếng Anh/Trung/Hàn/Nhật nói rõ planner đang chạy tiếng Việt, kèm lối quay lại bản hướng dẫn
  (`js/planner-language-notice.js`).
- **Chưa làm:** dịch toàn bộ UI planner (trường, lọc, lỗi, trạng thái, nút, chú thích chi phí) sang 5 ngôn ngữ.
  Lý do: khối lượng ~200 chuỗi, nguy cơ làm lệch giao diện planner đã duyệt; theo cho phép của chỉ thị, đây là
  **checkpoint** — tiếng Anh cho phần danh mục/hướng dẫn đã xong, planner giữ tiếng Việt và được thông báo rõ.

### Nhiệm vụ 6 (P1) — planner
- Không sửa giao diện planner đã duyệt. Kiểm bằng trình duyệt thật: 23 địa danh (15 Đà Lạt + 8 Vũng Tàu), đổi vùng
  giữ lịch đã xếp, “Tạo lịch gợi ý” sinh 2 ngày, thêm điểm từ trang tổng quan qua `?add=`, bản nháp còn nguyên sau khi
  tải lại, dự toán hiển thị đúng các khoản “đã biết/chưa nhập”. Không có giá, giờ mở cửa, phòng trống hay toạ độ tự tạo.

## 3. Kết quả kiểm thử

| Hạng mục | Kết quả |
|---|---|
| Tràn ngang 320/390/768/1366/1920 (`index`, `vung-tau`, `dalat`, `lap-ke-hoach`) | 0 px, 0 ảnh hỏng, 0 lỗi JS |
| `scripts/qa-site-browser.cjs` (30 URL sitemap × 390/1440) | **PASS** — không lỗi JS, không 404 nội bộ, không tràn ngang |
| `scripts/qa-final-upgrade-browser.cjs` | **PASS** — 6 vấn đề Final Upgrade cũ vẫn đạt |
| axe-core (`index`, `vung-tau` mở bản đồ, `dalat`, `international` EN + JA, trang ven biển) ở 390 và 1440 | **0 vi phạm** |
| axe-core toàn sitemap (`scripts/qa-accessibility-browser.cjs`) | Planner còn **6 nút/nhãn thiếu tương phản** (đã có từ trước, xem mục 6); `dalat-3d.html` timeout do sandbox chặn Google Fonts |
| `scripts/check-*.cjs` + `scripts/test-*.cjs` | **PASS toàn bộ** |
| `scripts/stage-pages.py` | **PASS** — 143 tệp runtime, 30 URL sitemap |
| Reduced motion | `dv-cinema` không bật, CTA/tiêu đề opacity 1 ngay |
| Lần xem thứ hai trong phiên | Không phát lại animation |
| Bấm trong lúc animation | Điều hướng bình thường, không chặn |
| Bản đồ: deep-link `?map=…#ban-do`, phím Enter, lọc nhóm | Mở đúng, chọn đúng điểm, focus giữ trên pin |

## 4. Git và Preview

- Nhánh: `arena/64b563e4-daoviet` (PR #32). Commit chính của lượt này:
  `eb399c9` (horizon sáng + bản đồ Vũng Tàu + gỡ lối vào ven biển), cùng commit merge `f3100b0` và commit
  `f8e4968` (khung sương↔biển + animation 3,8 s). Không rebase/amend/filter-branch.
- `main` (`origin/main` = `fa28b8e`) **không bị đụng**; không sửa snapshot backup; không xoá prototype.
- Preview tĩnh: `python3 -m http.server 4189 --bind 0.0.0.0 --directory /home/user/DaoViet` (process
  `d-o-vi-t-live-preview-3cbbbfb7`). Đường dẫn: `/index.html`, `/vung-tau.html#ban-do`, `/dalat.html`,
  `/international.html?lang=en`, `/lap-ke-hoach.html`.

## 5. Việc còn thiếu / cần chủ dự án quyết

1. **Dịch UI planner** sang 5 ngôn ngữ (P1) — hiện có thông báo ngôn ngữ + lối quay lại bản hướng dẫn.
2. **Tương phản chữ trong planner**: 6 phần tử ở 390/1440 dưới 4.5:1 (`#active-day-kicker`, `#day-visit-summary`,
   `#missing-costs`, `#budget-details > summary`, `.privacy-card p`, footer). Đây là màu của giao diện planner đã duyệt
   nên **chưa tự đổi**; cần chủ dự án cho phép chỉnh nhẹ 6 giá trị màu.
3. Bản đồ 8 điểm mới chỉ có ở Vũng Tàu (đúng phạm vi nhiệm vụ 3). Nếu muốn Đà Lạt có bản đồ tương tự thì cần dữ liệu
   toạ độ đã kiểm chứng cho 15 điểm.

## 6. Ghi chú kỹ thuật

- `css/home-journey.css`: khung `min-height:max(660px,100svh)`; mobile bỏ `min-height` để không lộ dải nền;
  `.journey-horizon` chỉ dùng ánh sáng + `mask-image`; đã bỏ các khối `.journey-stage::after` trùng lặp.
- Preload ảnh hero (`<link rel="preload" as="image">`) để khung đầu không trống trên mạng chậm.
- `css/vung-tau-map.css` + `js/vung-tau-map.js`: bản đồ là công cụ khám phá, không tạo tuyến; pin dùng toạ độ tương đối
  trên đúng ảnh nền đã có nguồn Copernicus DEM.
- Các script kiểm thử được cập nhật theo quyết định của chủ dự án: `check-coastal-journey.cjs`,
  `check-international-guide.cjs`, `test-home-region-fallback.cjs`, `stage-pages.py` (sitemap còn 6 mục điều hướng
  công khai), `qa-coastal-browser.cjs` (mở trực tiếp thay vì bấm từ trang tổng quan).
