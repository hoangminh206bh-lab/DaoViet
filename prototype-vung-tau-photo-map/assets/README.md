# Ảnh của bản thử Panorama V6

## Có trong repo

- `bai-sau-standin.webp` — WebP 1920 × 1080, 405 492 byte, SHA-256
  `7a989003f1afed7af3983b18c8d5686ad6c4c53aaa9f4f13487ab1d91f2d4ab2`.
  Ảnh đại diện video flycam của **Toàn BDS (@toanbds668)** trên Pexels,
  [giấy phép Pexels](https://www.pexels.com/license/), [trang nguồn](https://www.pexels.com/video/aerial-view-of-vung-tau-beachfront-cityscape-33769104/).
  Chỉ dùng cho bản thử tương tác khi ảnh V6 chưa được phép phát hành; 2 neo
  (Bãi Sau, Hòn Bà) đã đối chiếu lại trên chính ảnh này.

## Không có trong repo

- `toan-canh-vt-so-dl.jpg` — JPEG 1200 × 675 (16:9), SHA-256
  `c06f297c2d708f9483bf65930a59707e8dfb4acfe3043f9f5d4b3ecd93bca444`.
  Ảnh chủ dự án chọn từ bài Lao Động 14/12/2023, ghi công dưới ảnh "Ảnh: Sở Du lịch";
  bài báo **không nêu giấy phép tái sử dụng**. Không tải được trong sandbox
  (`TLS/SSL connection has been closed`), cần đưa vào qua GitHub rồi đặt cục bộ — không `git add`.
  Đặt tệp vào đây thì preview tự dùng ảnh này trước (xem `DAO_VIET_PHOTO_SPACE_ORDER`).

- `hai-bo-bien.webp` — WebP 4000 × 2000, SHA-256
  `3ccdd0fcb4eaa10eda5b46ceaf28617622699d51f9d7f1b3a22afea39f685fdf`.
- `panorama-original-4000x2000.jpg` — JPEG nguồn để đối chiếu, SHA-256
  `f301be9e20a3e6a6a3a002da0af9c18264147f08221c733f7128821f8b2d5138`.
- Lý do: **chưa xác minh tác giả và giấy phép tái sử dụng** — xem
  `../../docs/handover/panorama-v6-source/QUYEN-ANH.md`. Không thêm hai tệp này vào repo
  công khai, GitHub Pages hay bản phát hành.

Muốn chạy bản thử với đúng ảnh duyệt: chép `hai-bo-bien.webp` vào thư mục này **trên máy**, không `git add`.
Trang tự dùng ảnh đó cho `?space=v6`; nếu thiếu, trang lùi về `bai-sau-standin.webp`.

Kiểm thử tự động `scripts/qa-panorama-v6-browser.cjs` chèn một ảnh SVG 4000 × 2000 qua route interception,
nên không cần tệp thật và không ghi gì vào repo.
