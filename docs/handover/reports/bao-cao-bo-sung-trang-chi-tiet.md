# Báo cáo kiểm thử — bổ sung bố cục trang chi tiết địa danh

**Dự án:** Dạo Việt
**Branch:** `arena/6025a152-daoviet`
**Phạm vi:** card nội dung cuối hàng, khung Nguồn tham khảo, kiểm thử 3 trang mẫu.
**PR:** [#4 — Polish Dạo Việt homepage and public photo credits](https://github.com/hoangminh206bh-lab/DaoViet/pull/4), chưa merge.

## Kết quả tóm tắt

- **Bố cục:** đã chỉnh trong `css/diadanh.css`. Card nội dung lẻ cuối hàng trải đủ hai cột; card phía trên giữ bố cục hai cột. Trên mobile, lưới nội dung vẫn một cột.
- **Nguồn tham khảo:** giữ nguyên vị trí cuối trang và dữ liệu. Khung có nền vàng ấm rất nhạt; danh sách xếp 2 cột trên desktop và 1 cột ở 720px trở xuống.
- **Gợi ý trải nghiệm:** ở sau phần hero (đoạn giới thiệu + ảnh chính), trước mục 01; nội dung nguyên vẹn. Template không sinh ô nếu thiếu ghi chú.
- **Ảnh phụ mới:** chưa tích hợp ảnh mới nào trong chín ảnh yêu cầu. Tìm kiếm sơ bộ cho ra ảnh từ các trang du lịch/thương mại nhưng chưa đủ căn cứ sử dụng lại; một kết quả Datanla có watermark. Không dùng thumbnail tìm kiếm làm ảnh thật trong website.
- **Ảnh 34 asset hiện hữu:** không mở lại nhiệm vụ rà soát, không thay hoặc xóa ảnh cũ.
- **Camera/tour 3D/data chữ:** không chỉnh sửa.

## Kiểm thử trình duyệt

Đã chạy trang chi tiết bằng Chromium headless thật, chụp viewport **390×844** và **1366×768**. Kiểm tra ba trường hợp được yêu cầu:

1. **LM-8 — Thung lũng Tình Yêu**.
2. **Thiền viện Trúc Lâm** — gợi ý trải nghiệm dài nhất trong dữ liệu hiện tại (286 ký tự).
3. **Quảng trường Lâm Viên** — ít nguồn tham khảo nhất (1 nguồn).

Kết quả browser assertions:

- Gợi ý nằm sau hero và trước mục 01, không chồng lên ảnh.
- Card cuối trải hàng khi số card nội dung là lẻ (đã xác nhận cho LM-8 và Quảng trường Lâm Viên); các trang có số card chẵn không bị áp dụng nhầm.
- Khung nguồn phủ toàn bộ chiều rộng nội dung; danh sách là 1 cột ở 390px và 2 cột ở 1366px.
- Không phát hiện tràn ngang ở các viewport đã chụp.
- Gợi ý rỗng không tạo ô trong kiểm tra render trước đó.
- Sáu tệp PNG đã được kiểm tra kích thước pixel thực tế và đọc được.

## Ảnh chụp thật

### LM-8 — Thung lũng Tình Yêu

- 390×844: [Mở/tải PNG](screenshots/lm8-390x844.png)
- 1366×768: [Mở/tải PNG](screenshots/lm8-1366x768.png)

### Gợi ý dài nhất — Thiền viện Trúc Lâm

- 390×844: [Mở/tải PNG](screenshots/truclam-390x844.png)
- 1366×768: [Mở/tải PNG](screenshots/truclam-1366x768.png)

### Ít nguồn nhất — Quảng trường Lâm Viên

- 390×844: [Mở/tải PNG](screenshots/lamvien-390x844.png)
- 1366×768: [Mở/tải PNG](screenshots/lamvien-1366x768.png)

## Ảnh chụp bổ sung — phần cuối trang

Các ảnh dưới đây được chụp thật bằng Chromium ở viewport đúng kích thước, đã cuộn đến card nội dung cuối và khung Nguồn tham khảo. Chúng được kiểm tra để xác nhận card cuối, nền nguồn và cách chia cột đều nhìn thấy trong khung hình.

- LM-8, 390×844: [PNG](screenshots/lm8-bottom-390x844.png)
- LM-8, 1366×768: [PNG](screenshots/lm8-bottom-1366x768.png)
- Thiền viện Trúc Lâm, 390×844: [PNG](screenshots/truclam-bottom-390x844.png)
- Thiền viện Trúc Lâm, 1366×768: [PNG](screenshots/truclam-bottom-1366x768.png)
- Quảng trường Lâm Viên, 390×844: [PNG](screenshots/lamvien-bottom-390x844.png)
- Quảng trường Lâm Viên, 1366×768: [PNG](screenshots/lamvien-bottom-1366x768.png)

## Danh sách ảnh mới còn chờ lựa chọn

Chưa có ảnh mới nào được chấp nhận để tích hợp. Cần ảnh phù hợp, không trùng, không watermark, đúng địa danh và có nguồn sử dụng rõ ràng cho:

1. Hồ Xuân Hương.
2. Quảng trường Lâm Viên.
3. Núi Langbiang.
4. Đồi chè Cầu Đất.
5. Ga Đà Lạt.
6. Dinh Bảo Đại III.
7. Thác Datanla — kết quả sơ bộ có watermark, đã loại.
8. Thung lũng Tình Yêu.
9. Thiền viện Trúc Lâm.

## Trạng thái bàn giao

Báo cáo và **12 ảnh PNG thực tế** (6 ảnh phần đầu trang và 6 ảnh phần cuối trang) nằm dưới `docs/handover/reports/`. Đã kiểm thử Chromium headless trên các viewport 390×844 và 1366×768. Phần bố cục đã hoàn tất và Minh xác nhận đạt. Phần thêm chín ảnh vẫn chưa hoàn tất; chưa tích hợp ảnh nào và không tự chọn ảnh không rõ nguồn/giấy phép. Không merge PR; chờ Minh review.
