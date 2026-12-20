# Bản đồ ảnh Vũng Tàu · Panorama V6 (bản thử độc lập)

Mã nguồn lấy nguyên văn từ bàn giao `docs/handover/panorama-v6-source/` (commit `667ed221` của V6,
bản trích `611cdac`), **một không gian thống nhất** thay cho hệ ba góc ảnh cũ.

- Chạy từ thư mục gốc kho (`python3 -m http.server 4189 --bind 127.0.0.1`), mở `/prototype-vung-tau-photo-map/`.
  Trang `noindex, nofollow`, không có trong sitemap và không được liên kết từ trang sản phẩm.
- Ảnh nền `assets/hai-bo-bien.webp` (4000 × 2000) **chưa có trong repo** vì giấy phép chưa xác minh:
  xem `assets/README.md` và `../docs/handover/panorama-v6-source/QUYEN-ANH.md`. Thiếu ảnh thì trang
  hiện thông báo "Chưa có ảnh nền" và danh sách vẫn mở được mọi địa danh.
- `scene.js` khai báo một cảnh duy nhất (`DAO_VIET_PHOTO_SCENE`): `src`, `width`, `height`, `alt`,
  `author`, `sourceUrl`, `originalUrl`, `license`, `licenseUrl`, `note` và `points`.
  Toạ độ `{x,y}` là 0–1 tính từ mép trái/mép trên của chính ảnh nguồn, đối chiếu theo
  `docs/handover/panorama-v6-source/pin-v6.json`; không suy toạ độ từ vĩ độ/kinh độ.
- `DAO_VIET_PHOTO_SCENES` chỉ còn **một** phần tử: V6 thay thế hệ ba góc, không phải góc thứ tư.
- Bốn ghim đã đối chiếu: Bãi Sau, Bãi Trước, Hải đăng, Mũi Nghinh Phong. Mười địa danh còn lại
  chỉ có trong danh sách và mở trực tiếp, không tạo toạ độ giả.
- Điều khiển: kéo, pinch, nút `−`/`+`/`↺`, phím `+`, `-`, `Home`, phím mũi tên khi đã phóng to.
  Chuyển cảnh sang trang chi tiết dùng `spatial.js` + `spatial-shell.js`, tôn trọng
  `prefers-reduced-motion`; quay lại bằng `?place=…&view=zoom,x,y` (hoặc nút Back) khôi phục góc nhìn.
- Kiểm thử: `node scripts/test-panorama-v6-source.cjs` (tĩnh) và
  `DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=… node scripts/qa-panorama-v6-browser.cjs` (trình duyệt,
  chèn ảnh giả 4000 × 2000 qua route interception).
- Bản đồ dùng để khám phá, không dùng để chỉ đường.
