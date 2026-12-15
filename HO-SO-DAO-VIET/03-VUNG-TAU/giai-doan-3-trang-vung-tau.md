# Vũng Tàu — Giai đoạn 3: trang tổng quan và trang chi tiết

- **Trạng thái:** đã triển khai trên nhánh `arena/06bc2434-daoviet` để chủ dự án duyệt. Chưa merge vào `main`; homepage và Đà Lạt không thay đổi.
- **Cập nhật Giai đoạn 4 (15/12/2026):** các mục về tọa độ và Maps dưới đây đã được thay thế. Tượng Chúa và Đình Thắng Tam nay có tọa độ đủ điều kiện, nút Maps hiện ở hai địa danh này. Xem [giai-doan-4-noi-dung-va-xac-minh.md](giai-doan-4-noi-dung-va-xac-minh.md).
- **Mốc kiểm tra nguồn/ảnh:** 15/12/2026 (UTC).
- **Mã liên quan:** `vung-tau.html`, `vung-tau-diem-den.html`, `js/vung-tau-overview.js`, `js/vung-tau-detail.js`, `css/vung-tau.css`, `css/vung-tau-detail.css`, `data/vung-tau.js`, `scripts/check-vung-tau-data.js`.
- **Ảnh chụp bàn giao:** [screenshots-giai-doan-3](screenshots-giai-doan-3/) (desktop 1366 px và mobile 390 px).

## 1. Phạm vi đã làm

- Trang tổng quan: đủ 8 địa danh; 3 nhóm trải nghiệm lọc được bằng nút và `?nhom=`; một địa danh có thể thuộc nhiều nhóm.
- Trang chi tiết: dùng chung cho 8 địa danh, có trải nghiệm, lưu ý, thông tin có nguồn, nguồn tham khảo, ảnh và ghi công. Liên kết quay lại giữ nhóm đang xem.
- Nút Google Maps chỉ hiện khi `buildGoogleMapsUrl` trả về URL, tức khi tọa độ đủ điều kiện xác minh. (Trạng thái lúc Giai đoạn 3: chưa có điểm nào đạt. Giai đoạn 4 đã bổ sung hai điểm, xem tài liệu Giai đoạn 4.)
- Không làm tour 3D; không đụng homepage, Đà Lạt hay `main`.

## 2. Phân nhóm (định nghĩa cuối)

| Nhóm | Địa danh |
|---|---|
| Biển và dạo phố | Bãi Sau, Bãi Trước, Tháp và Quảng trường Tam Thắng |
| Cảnh quan và khám phá | Hải đăng Vũng Tàu, Mũi Nghinh Phong, Tượng Chúa Kitô Vua |
| Văn hóa và di sản | Bạch Dinh, Đình thần Thắng Tam, Tượng Chúa Kitô Vua |

ID địa danh, ID nhóm và cơ chế nhiều nhóm giữ nguyên.

## 3. Ảnh

Nguyên tắc: chỉ dùng ảnh có quyền đã kiểm tra. Ảnh chưa duyệt không nằm trong `media`; validator chặn điều này.

| Địa danh | Ảnh hiển thị | Vai trò | Tác giả, năm | Giấy phép | Ghi chú |
|---|---|---|---|---|---|
| Bạch Dinh | Balou46, 2013 | chính | Balou46, 2013 | CC BY-SA 3.0 | Cần ghi công và chia sẻ tương tự |
| Bạch Dinh | trungydang, 2014 | phụ | trungydang, 2014 | CC BY 3.0 | Ảnh cũ giữ lại |
| Đình thần Thắng Tam | ixmatex wu, 2016 | chính | ixmatex wu, 2016 | CC BY 2.0 | Tên Commons: "Thang Tam communal house" |
| Đình thần Thắng Tam | Phương Huy, 2014 | phụ | Phương Huy, 2014 | CC BY-SA 4.0 | Ảnh cũ giữ lại |
| Mũi Nghinh Phong | Chuhai07, 2026 | chính | Chuhai07, 2026 | CC0 1.0 | Tự tải lên |
| Mũi Nghinh Phong | Hoangvantoanajc, 2010 | phụ | Hoangvantoanajc, 2010 | CC BY-SA 3.0 | Ảnh cũ giữ lại |
| Hải đăng Vũng Tàu | Hoangvantoanajc, 2010 | phụ (ảnh duy nhất) | Hoangvantoanajc, 2010 | CC BY-SA 3.0 | Ảnh đính kèm trùng file gốc, không thêm bản thứ hai |

Kiểm tra đã làm: so khớp file đính kèm với trang Commons (tác giả, ngày, giấy phép, kích thước; checksum Nghinh Phong khớp; Hải đăng khớp kích thước gốc 3056×4592). Ảnh được chuyển WebP, thu theo chiều rộng 1600 px, không crop, không upscale.

Không hiển thị ảnh: Bãi Sau và Bãi Trước (chưa được duyệt chính thức; đã gỡ khỏi dữ liệu và xóa file khỏi `images/vung-tau/`, còn trong lịch sử commit `3836d9a`); Tháp Tam Thắng và Tượng Chúa Kitô Vua (chưa có ảnh được duyệt).

Lưu ý: tài liệu Giai đoạn 2 ghi "chưa có ảnh được phê duyệt" trước thời điểm các ảnh trên được đưa vào. Chủ dự án cần xác nhận lại các ảnh chưa được duyệt bằng văn bản.

## 4. Kiểm tra

- `node scripts/check-vung-tau-data.js`: PASS.
- Trình duyệt (Chromium headless), desktop 1366×768 và mobile 390×844: không lỗi JavaScript; không tràn ngang; không ảnh hỏng; bộ lọc từng nhóm trả đúng 3 địa danh; liên kết quay lại đúng; id không hợp lệ hiện thông báo; nút Maps ẩn.
- Kiểm tra thêm nút Maps với tọa độ giả lập trong bộ nhớ trình duyệt: nút hiện đúng.
- Lỗi phông: Google Fonts không tải được trong môi trường kiểm thử; trang dùng font dự phòng.

## 5. Còn mở

- Chủ dự án duyệt ảnh, đặc biệt các ảnh chưa được xác nhận bằng văn bản.
- ~~Chưa có tọa độ được xác minh cho bất kỳ địa danh nào; Maps chưa hiển thị.~~ (Đã thay đổi ở Giai đoạn 4: Tượng Chúa và Đình Thắng Tam có tọa độ; các địa danh khác vẫn chờ.)
- Homepage chưa có liên kết đến Vũng Tàu (giữ nguyên theo yêu cầu).
- Nhóm "Cảnh quan và khám phá" và "Văn hóa và di sản" lần lượt có 3 địa danh; Tượng Chúa thuộc hai nhóm.
- Tam Thắng và Tượng Chúa chưa có ảnh; Bãi Sau và Bãi Trước cần ảnh hiện trạng đã được duyệt.
