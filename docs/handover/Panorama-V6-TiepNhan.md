# Panorama V6 — hồ sơ tiếp nhận (bản đồ ảnh Vũng Tàu)

**Trạng thái:** ⛔ **chưa có asset V6 trong repo** → chưa thể tích hợp. Phần hạ tầng phía Dạo Việt đã sẵn sàng và đã được kiểm bằng trình duyệt thật.

**Ngày kiểm:** 2026-12-20 (UTC)

## 1. Đã tìm ở đâu, kết quả ra sao

| Nơi kiểm | Kết quả |
| --- | --- |
| `main` (7667ff1) | 3 cảnh: `1920×1080`, `1920×1278`, `1137×640` |
| `dot/vung-tau-photo-map-20261219` | `prototype-vung-tau-photo-map/assets/`: `panorama.webp` 405.492 B (= đúng tệp `bai-sau-flycam.webp` 1920×1080), 2 ảnh còn lại 241.166 B và 465.406 B → vẫn 3 góc cũ |
| `review/vung-tau-spatial-direct-20261219` | cùng 3 asset, cùng dung lượng |
| `dot/vung-tau-terrain-lab-20261218`, `dot/duong-xuong-bien-20261219` | không có thư mục `images/photo-map/` hay tệp panorama |
| Ảnh tải lên phiên làm việc (Gói 01–03) | chỉ có 5 JPEG của Gói 03, không có panorama |
| Lịch sử git (`--all`, tệp bị xoá) | không có tệp panorama 4000×2000 nào |

Kết luận: **ảnh V6 4000×2000 chưa từng được đưa lên GitHub.** Không thể "hoàn thiện" bằng cách phóng to ảnh 1920×1080 (sẽ là ảnh giả) hay cắt từ ảnh khác.

## 2. Hạ tầng đã sẵn sàng (đã kiểm thật)

`js/photo-map.js` + `css/photo-map.css` hiện đọc cảnh từ `data/vung-tau-photo-scenes.js` theo `width`/`height` của **từng ảnh**, dựng khung theo đúng tỉ lệ ảnh, ghim theo tỉ lệ 0–1 và camera clamp theo vùng phủ. Vì vậy thêm cảnh V6 chỉ là **thêm dữ liệu**, không phải sửa thuật toán.

Kiểm chứng: chèn tạm một cảnh thử `4000×2000` (2:1, ghim ở 4 góc ảnh: 0.02/0.02, 0.97/0.15, 0.5/0.5, 0.01/0.99) vào luồng tải trang bằng `page.route` — **không sửa tệp thật trong repo**:

```
PASS: cảnh 4000×2000 (2:1) thứ 4 chạy đúng ở 320/390/768/1366 — khung 2:1, ảnh phủ kín,
4 ghim (kể cả sát 4 biên), camera clamp giữ phủ kín, không tràn ngang.
```

## 3. Cổng nghiệm thu tự động

```bash
node scripts/check-photo-map-v6-asset.cjs
```

- **Chưa có V6:** in `SKIP` + yêu cầu kỹ thuật, thoát 0 (không làm đỏ bộ test, không tuyên bố đạt).
- **Có V6:** kiểm tra và thoát 1 nếu sai. Đã thử cả hai nhánh:
  - nhánh đạt (cảnh thử khai đúng 4000×2000 + sha256 khớp): `PASS`, kèm cảnh báo dung lượng tệp thử 22 KiB;
  - nhánh sai (khai 3840×1920, giấy phép `CC BY 4.0` nhưng URL `http://`, toạ độ `x: 2`): `FAIL` với 6 lỗi, `exit=1`.

Script kiểm: đúng 4000×2000, tỉ lệ 2:1 ±1%, tệp `.webp` tồn tại và kích thước đọc từ header **khớp khai báo**, sha256 khớp hồ sơ, đủ `author`/`license`/`licenseUrl` (https)/`sourceUrl` (https)/`captured`/`title`/`label`/`alt`, giấy phép nằm trong danh sách đã duyệt, ít nhất 1 ghim, mọi ghim trỏ tới địa danh có thật và nằm trong 0–1.

## 4. Bộ hồ sơ Dot cần bàn giao

1. **Tệp ảnh:** WebP, **4000×2000**, tỉ lệ 2:1 (không crop, không upscale từ ảnh nhỏ hơn), nén chất lượng cao (mục tiêu ≥ 1,5 MB).
2. **Nguồn & giấy phép:** tác giả, giấy phép (CC BY / CC BY-SA / CC0 / public domain / Pexels license), **URL giấy phép https**, **URL trang nguồn https**, ngày chụp (không suy từ tên tệp).
3. **SHA-256** của tệp gốc kèm biên bản tải.
4. **Toạ độ ghim:** tỉ lệ 0–1 trên **chính ảnh V6**, kèm ghi chú đối chiếu cho từng điểm; chỉ ghim điểm nhìn thấy rõ. Điểm không xác định thì để trong danh sách "chưa định vị", **không suy toạ độ** và không tái dùng toạ độ từ cảnh khác hay vị trí camera.
5. **Animation:** mô tả chuyển cảnh mong muốn (điểm bắt đầu/kết thúc, thời lượng, easing), có đường giảm chuyển động (`prefers-reduced-motion` đã được hỗ trợ).
6. **Không** kèm ảnh chưa xác minh, không dùng ảnh AI, không ghim điểm mới vào catalog.

## 5. Các bước tích hợp khi nhận asset (đã dựng sẵn đường)

1. Đặt tệp vào `images/photo-map/` (ví dụ `vung-tau-v6-4000x2000.webp`).
2. Thêm một mục vào `data/vung-tau-photo-scenes.js`:
   ```js
   {
     id: 'v6', panoramaVersion: 'V6', label: 'Toàn cảnh V6', title: '…',
     src: 'images/photo-map/vung-tau-v6-4000x2000.webp',
     width: 4000, height: 2000, sha256: '…',
     alt: '…', author: '…', license: 'CC BY 4.0',
     licenseUrl: 'https://…', sourceUrl: 'https://…', captured: 'YYYY-MM-DD', note: '…',
     points: { 'bai-sau': { x: 0.0, y: 0.0 } }
   }
   ```
3. Chạy `node scripts/check-photo-map-v6-asset.cjs` → phải `PASS`.
4. Cập nhật chữ: "Ba góc ảnh, năm điểm dừng" → "Bốn góc ảnh, … điểm dừng" (vi) và **dịch lại 4 ngôn ngữ** (en/ja/ko/zh-Hans), cập nhật kicker/ghi chú đầu bản đồ nếu số điểm đã đối chiếu thay đổi.
5. Bump `data/vung-tau-photo-scenes.js?v=…` và `js/photo-map.js?v=…` nếu có sửa mã.
6. QA lại: 320/360/390/430/768/1366 (khung 2:1, ảnh phủ kín, ghim sát biên, camera clamp, lọc nhóm, danh sách, panel, 5 ngôn ngữ, console/Network) + `qa-site-browser.cjs` 42 URL.

> Ghi chú: nếu V6 thay thế một trong ba ảnh cũ, cần ghi rõ ảnh nào bị thay và giữ lại nguồn ảnh cũ trong hồ sơ — không xoá âm thầm.
