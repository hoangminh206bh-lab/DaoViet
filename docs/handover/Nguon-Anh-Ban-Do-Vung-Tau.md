# Nguồn ảnh bản đồ Vũng Tàu

Ảnh thật, tải về kho (local), chuyển WebP. Không dùng ảnh AI, không ghép cảnh, không vẽ lại địa hình.

## 1. Toàn cảnh Bãi Sau nhìn về Núi Nhỏ

- Tệp: `images/photo-map/bai-sau-flycam.webp` (1920×1080)
- Nguồn: khung hình từ video flycam **Aerial View of Vung Tau Beachfront Cityscape**, Pexels ID 33769104, đăng tháng 9/2025.
- Tác giả: Toàn BDS (@toanbds668) — <https://www.pexels.com/@toanbds668/>
- Trang gốc: <https://www.pexels.com/video/aerial-view-of-vung-tau-beachfront-cityscape-33769104/>
- Ảnh đại diện gốc: <https://images.pexels.com/videos/33769104/vung-tau-city-33769104.jpeg?auto=compress&w=1920>
- Giấy phép: [Giấy phép Pexels](https://www.pexels.com/license/) — cho phép dùng miễn phí, ghi nguồn khi có thể.
- Ngày quay chưa được công bố; ảnh không xác nhận hiện trạng hôm nay.
- Điểm đã đối chiếu trên chính khung ảnh: Bãi Sau (0.348, 0.565), Mũi Nghinh Phong (0.305, 0.049). Mũi Nghinh Phong nằm trên phần mũi đất phía sau Hòn Bà ở đầu xa khung; không ghim lên Hòn Bà.

## 2. Bãi Trước nhìn từ Bạch Dinh

- Tệp: `images/photo-map/bai-truoc-tu-bach-dinh.webp` (1920×1278)
- Nguồn: **Bờ biển Vũng Tàu.JPG**, Wikimedia Commons.
- Tác giả: Hoangvantoanajc. Ảnh tư liệu ngày 05/06/2010, gốc 4592×3056.
- Trang gốc: <https://commons.wikimedia.org/wiki/File:B%E1%BB%9D_bi%E1%BB%83n_V%C5%A9ng_T%C3%A0u.JPG>
- Ảnh gốc: <https://upload.wikimedia.org/wikipedia/commons/8/83/B%E1%BB%9D_bi%E1%BB%83n_V%C5%A9ng_T%C3%A0u.JPG>
- Giấy phép: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) — ghi tác giả, chia sẻ tương tự.
- Đã thu nhỏ, chuyển WebP; cân sáng nhẹ bằng CSS khi hiển thị. Không thể hiện công viên sau chỉnh trang.
- Điểm đã đối chiếu: Bãi Trước (0.171, 0.472) tại mép bờ cong gần công viên; Hải đăng Vũng Tàu (0.545, 0.253) tại cụm tháp trắng trên đỉnh Núi Nhỏ, không phải cột anten bên trái khung.

## 3. Bạch Dinh trên Núi Lớn

- Tệp: `images/photo-map/bach-dinh-flycam.webp` (1137×640)
- Nguồn: **White Palace Vung Tau from Flycam.jpg**, Wikimedia Commons.
- Tác giả: Khanhngujen. Ảnh tư liệu 31/07/2018.
- Trang gốc: <https://commons.wikimedia.org/wiki/File:White_Palace_Vung_Tau_from_Flycam.jpg>
- Ảnh gốc: <https://upload.wikimedia.org/wikipedia/commons/5/5e/White_Palace_Vung_Tau_from_Flycam.jpg>
- Giấy phép: phạm vi công cộng (theo trang tệp).
- Điểm đã đối chiếu: Bạch Dinh (0.496, 0.494) ở cửa vòm giữa mặt tiền, không phải toà nhà bảo tàng bên phải khung.

## 4. Ba địa danh chưa định vị trên ảnh

`thap-quang-truong-tam-thang`, `tuong-chua-kito-vua`, `dinh-than-thang-tam` nằm khuất sau dải đô thị hoặc sườn núi trong ba góc ảnh hiện có. Bản đồ **không** đặt ghim cho các điểm này; chúng mở từ danh sách và ghi rõ “chưa định vị”.

## 5. Đối chiếu với dữ liệu toạ độ

Toạ độ trong `data/vung-tau.js` (`location.coordinates`, có `verification.status`) được dùng để kiểm tra **hướng và thứ tự** của các ghim, không dùng để nội suy vị trí điểm ảnh:

| Địa danh | Vĩ độ | Kinh độ | Kiểm tra |
|---|---|---|---|
| Bãi Sau | 10.3426751 | 107.0959866 | Đúng dải bãi dọc Thùy Vân trong khung 1 |
| Mũi Nghinh Phong | 10.3204661 | 107.083721 | Ở phía nam – tây nam Bãi Sau; trong khung 1 là mũi đất xa nhất |
| Bãi Trước | 10.3439165 | 107.0740738 | Vịnh nhỏ phía tây Núi Nhỏ; khung 2 |
| Hải đăng Vũng Tàu | 10.3341077 | 107.0776554 | Đông nam Bãi Trước, trên Núi Nhỏ; khung 2 |
| Bạch Dinh | 10.3507372 | 107.0686418 | Tây bắc Bãi Trước, trên Núi Lớn; khung 3 |

## 6. Ảnh đã xem nhưng không dùng

- Bộ ảnh Báo Ảnh Việt Nam và clip TikTok Tam Thắng: chưa xác minh quyền dùng.
- Ảnh Getty/Shutterstock: giấy phép không phù hợp.
- Ảnh flycam thương mại của các đơn vị dịch vụ Việt Nam: chưa có văn bản cho phép.

## 7. Ghi chú

Trong môi trường soạn thảo này không tải trực tiếp được từ `images.pexels.com`/`upload.wikimedia.org`; ba tệp trên được lấy từ kho của nhánh `review/vung-tau-spatial-direct-20261219` (checkpoint `ab9817d`) — nơi đã ghi rõ nguồn và giấy phép — rồi chép sang `images/photo-map/` để dùng cho bản đồ hợp nhất.
