# Đợt 12 · Năm khung hình CC BY đang chờ bàn giao (18/12/2026)

**Trạng thái:** nội dung, nguồn, tọa độ và bản dịch năm ngôn ngữ của hai địa danh Vũng Tàu đã
tích hợp; **ảnh chưa có**. Mọi đường tải video từ môi trường tích hợp đều bị chặn, nên khung
hình phải do chủ dự án tải và đưa vào repo. Cho tới khi có tệp, hai trang chi tiết render không
ảnh và `scripts/check-vung-tau-data.js` giữ hạn mức ảnh `0` cho đúng hai ID này.

## Nguồn và giấy phép

| Việc | Giá trị |
|---|---|
| Tác giả (Aqua Adventure) | Đông Tà, kênh [@Dong-Ta](https://www.youtube.com/@Dong-Ta) |
| Tác giả (Chợ Xóm Lưới) | Phan Giap, kênh [@phangiap3385](https://www.youtube.com/@phangiap3385) |
| Giấy phép | Creative Commons – Ghi công (CC BY 4.0) theo watch page của từng video |
| Trang giấy phép | https://creativecommons.org/licenses/by/4.0/ |

## Năm mốc cần lấy hình

| Tệp đích | Video | Mốc | Nội dung cần thấy |
|---|---|---|---|
| `cho-xom-luoi-hai-san.webp` | [PSYwIjt6yFg](https://www.youtube.com/watch?v=PSYwIjt6yFg) (14/08/2019) | 01:20 | Hàng thau hải sản, người bán phía sau |
| `cho-xom-luoi-loi-di.webp` | PSYwIjt6yFg | 04:20 | Lối đi trong chợ dưới mái che |
| `aqua-adventure-mang-truot.webp` | [0Q6w6V1DTuo](https://www.youtube.com/watch?v=0Q6w6V1DTuo) (26/11/2026) | 55:10 | Cụm máng trượt cam–tím và thùng nước xanh, nhìn từ dưới lên |
| `aqua-adventure-mat-tien.webp` | [9O4oc5HyUls](https://www.youtube.com/watch?v=9O4oc5HyUls) (23/08/2026) | 09:50 | Góc rộng mặt tiền khu công viên |
| `aqua-adventure-song-luoi.webp` | 9O4oc5HyUls | 30:10 | Sông lười xanh giữa lối cây |

Yêu cầu kỹ thuật: khung ngang, độ phân giải gốc càng cao càng tốt (không phóng to), không cắt
cúp, không chỉnh màu, không lấy thumbnail 320×180 hay ảnh quảng cáo. Nếu khung có mặt người
nhận diện rõ ở tiền cảnh, lấy khung lân cận (±5 giây) và ghi lại mốc thật.

## Sau khi nhận tệp

1. Đặt tệp gốc vào `images/originals/` (bị loại khỏi gói Pages) và bản WebP đã thu nhỏ vào
   `images/vung-tau/` đúng tên ở bảng trên.
2. Điền `media` cho hai địa danh trong `data/vung-tau.js`: `role`, `alt`, `width`/`height` của
   tệp WebP, `originalWidth`/`originalHeight`, `author`, `workTitle` (tiêu đề video),
   `sourceLabel: "YouTube"`, `sourceUrl` (kèm `&t=` đúng mốc), `license: "CC BY 4.0"`,
   `licenseUrl` chuẩn, `dateLabel` (mốc lấy hình + ngày đăng video), `modification`
   (trích khung hình, thu nhỏ, chuyển WebP, không cắt/không phóng), `note`, `verification`.
3. Nâng hạn mức ảnh trong `scripts/check-vung-tau-data.js` lên đúng số ảnh, bỏ ngoại lệ
   `PENDING_PHOTO` trong `scripts/check-personalization-data.cjs` và `scripts/test-personalization.cjs`,
   bỏ ngoại lệ ảnh trong `scripts/test-release-hotfix.cjs`.
4. Thêm bản dịch `alt`/`note` vào pack `place-content.js`, chạy lại
   `node scripts/build-destinations.cjs`, rồi chạy toàn bộ script tĩnh và bộ QA trình duyệt.

## Ngoài phạm vi đợt này

Bảo tàng Trà Long Đỉnh (Đà Lạt) giữ nguyên trên hồ sơ chờ ảnh có quyền; Panorama V6 (hai bờ,
4000×2000) tiếp tục ở nhánh nghiên cứu riêng. Không địa danh nào trong hai mục này được thêm ID
khi chưa có ảnh đạt điều kiện.
