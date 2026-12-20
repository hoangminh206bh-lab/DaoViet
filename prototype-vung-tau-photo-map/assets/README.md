# Tệp ảnh Panorama V6

Thư mục này **cố ý để trống** trong kho công khai.

- Tệp cần cho bản duyệt: `hai-bo-bien.webp`, WebP 4000 × 2000, SHA-256
  `3ccdd0fcb4eaa10eda5b46ceaf28617622699d51f9d7f1b3a22afea39f685fdf`.
- JPEG nguồn để đối chiếu: `panorama-original-4000x2000.jpg`, SHA-256
  `f301be9e20a3e6a6a3a002da0af9c18264147f08221c733f7128821f8b2d5138`.
- Trạng thái quyền: **chưa xác minh tác giả và giấy phép tái sử dụng** — xem
  `docs/handover/panorama-v6-source/QUYEN-ANH.md`. Không thêm ảnh vào repo công khai,
  GitHub Pages hay bản phát hành.

Muốn chạy bản thử cục bộ: chép `hai-bo-bien.webp` vào chính thư mục này **trên máy**,
không `git add`. Kiểm thử tự động `scripts/qa-panorama-v6-browser.cjs` chèn một ảnh SVG
4000 × 2000 qua route interception, nên không cần tệp thật và không ghi gì vào repo.

Khi giấy phép được xác minh, cần cập nhật `scene.js` (tác giả, giấy phép, ngày chụp),
ghi công ở chân trang và đối chiếu lại bốn ghim trên chính ảnh nguồn.
