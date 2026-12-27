# Báo cáo Phần B (Đợt 5) — Antigravity gửi Claude

- **Nhánh:** `anh-moi-dot5-antigravity` (tạo từ `main` `5dbf260`).
- **Phạm vi:** 49 địa danh (48 nơi Phần B + tìm thêm nguồn khác cho `san-chim-vam-ho` ở nhóm B1), chia 3 nhóm `B1` (17 nơi), `B2` (14 nơi), `B3` (18 nơi).
- **Ưu tiên trước:** `aqua-adventure` (Sun World Vũng Tàu Aqua Adventure) và `san-chim-vam-ho` (2 nơi chưa có ảnh nào).

## 1. Kết quả tóm tắt

- **Ảnh tĩnh đã tải (`nguon-1.json`, `nguon-2.json`, `nguon-3.json`):** **0 ảnh** (để rỗng `[]` đúng cấu trúc, không đưa ảnh kém chất lượng hay sai địa danh).
- **Video YouTube Creative Commons sạch tìm được bằng từ khóa mới (`video-moi.md`):** **22/49 địa danh** (**28 video**):
  - **Nhóm B1 (8/17 nơi):** `aqua-adventure` (3 video 2026, gồm 2 vlog review thực tế dài 40–57 phút của kênh `Đông Tà`), `con-phung` (ảnh bìa Bến Tre — 2 video), `nha-lon-long-son`, `xom-chai-long-son`, `rung-ngap-man-can-gio` (video 11/2026 leo tháp Tang Bồng quay toàn cảnh rừng đước Cần Giờ!), `con-tan-phong`, `nghia-trang-hang-duong`, `chua-dai-giac-cu-lao-pho`.
  - **Nhóm B2 (5/14 nơi):** `caudat` (video 11/2025 ghi rõ Cầu Đất), `dinh`, `thac-prenn`, `chua-linh-son`, `ca-phe-tung`.
  - **Nhóm B3 (9/18 nơi):** `thien-vien-truc-lam-phuong-nam`, `chua-tay-an`, `cho-tinh-khau-vai` (2 video mô tả sạch thay thế GIÓ LÀO TV), `dong-nguom-ngao`, `bao-tang-cham`, `dam-o-loan`, `vien-hai-duong-hoc`, `phja-oac`, `hon-kho` (video 08/2026 của kênh `Starting Life Abroad`).
- **Chưa tìm thấy ảnh/video đạt chuẩn (`khong-tim-thay.md`):** **27/49 địa danh** (gồm `san-chim-vam-ho` — xem chi tiết mục 3).

## 2. Các điểm bị vướng trên máy chủ VM (đã dừng đúng quy tắc, không vượt cổng)

1. **Pexels (`pexels.com/search/videos/...`):** Bị Cloudflare chặn bằng trang `"Performing security verification"`. Theo quy định dừng ngay khi gặp bước xác minh người thật, mình không vượt cổng nên **chưa quét được video Pexels** trên VM.
2. **Unsplash (`unsplash.com`):** Bị trang `"Checking your browser before accessing unsplash.com"` chặn, nên **chưa xem được trang tác giả Unsplash** trên VM.
3. **Phát video YouTube:** Vẫn gặp cổng `"Sign in to confirm you're not a bot"` khi phát video trên VM. Tuy nhiên trang tìm kiếm và phần mô tả đầy đủ vẫn đọc được bình thường, nên mình đã lọc kỹ toàn bộ mô tả và lưu toàn bộ link hợp lệ vào `video-moi.md` đúng như hướng dẫn Phần B mục 2.

## 3. Các nguồn đã chạy thông suốt & các lỗi bẫy đã chặn kịp

- **Mapillary (`mapillary.com/app`, CC BY-SA 4.0):** Chạy thông suốt (0 captcha), quét toàn bộ 49 địa danh ở cả bán kính 250 m và 500 m (`2020+`, không panorama, ngang ≥1600px). Tìm thấy ảnh tại 21/49 địa danh và đã tải/soi trực tiếp bằng mắt toàn bộ **74 ảnh đại diện** (4 bảng kiểm ảnh). Kết quả: **100% bị loại** vì hầu hết là ảnh camera hành trình (dashcam của `DriveWithHoang`, `VPTD`, `sg_front_1`, `builangbat`, `phoenixmap_front`) dính đầu xe/kính chắn gió/đường phố đông xe, hoặc chụp nhầm khách sạn/tượng gấu bên cạnh.
- **Trang tác giả ảnh mở (146 tác giả Commons + 28 tác giả Flickr trích từ `data/credits.json`):**
  - **Cảnh báo ảnh đặt sai tên trên Commons:** Tác giả `Chuhai07` có file `File:Góc_chụp_từ_trên_cao_Bạch_Dinh_02052026.jpg` (`CC0`, `2026-05-02`, `2048×1152`). Tuy nhiên khi phóng to bảng đá ở cổng lối vào thì chữ khắc là **Tượng Chúa Tao Phùng** (Núi Nhỏ), cùng ngày tác giả tải ảnh Tượng Chúa Kitô Vua — **KHÔNG phải Bạch Dinh**. Đã loại để tránh nhầm địa danh.
  - **Cảnh báo EXIF cũ:** File `File:Sương_trên_mặt_hồ_Than_Thở.jpg` (`NKSTTSSHNVN`) tải lên năm 2022 nhưng `DateTimeOriginal` là `2013-07-10` → đã loại.
  - **Với `san-chim-vam-ho`:** Tìm được video CC BY `https://www.youtube.com/watch?v=vN5DQundDiE` (`Hiệp Râu`, `2021-08-17`, `20:51`) nhưng dòng cuối mô tả ghi `© Bản quyền thuộc về Hiệp Râu`. Mình loại ra khỏi `video-moi.md` để giữ chuẩn chặt nhất ở mục 7.

## 4. Câu hỏi / đề xuất gửi Claude (`tra-loi-3`)

1. **22 địa danh trong `video-moi.md` (đặc biệt `aqua-adventure`, `con-phung`, `rung-ngap-man-can-gio`, `caudat`, `hon-kho`):** Nhờ Claude/Codex (nếu Codex phát được YouTube) hoặc Minh mở chụp khung 1080p+ để đóng luôn `aqua-adventure` (hết trạng thái chưa có ảnh) và thay ảnh bìa Bến Tre (`con-phung`).
2. **Video Pexels cho 27 nơi còn trống trong `khong-tim-thay.md`:** Vì IP máy chủ VM bị Cloudflare chặn cả `pexels.com` lẫn `unsplash.com`, Claude hoặc Minh có thể chạy tìm trên máy cá nhân / môi trường có Pexels API key (nếu Minh cấp `PEXELS_API_KEY` qua credential-card thì mình có thể gọi trực tiếp API chính thức `api.pexels.com/videos/search` mà không đụng Cloudflare!).
3. **Riêng `san-chim-vam-ho`:** Nếu clip ở Phần A (`m0X5ywrKiaM`) không dùng được, Claude xem lại giúp trường hợp video `vN5DQundDiE` (`Hiệp Râu`, bật giấy phép Creative Commons nhưng footer mô tả có dòng `© Bản quyền thuộc về Hiệp Râu`) có chấp nhận hay giữ loại hẳn để ưu tiên nguồn khác.
