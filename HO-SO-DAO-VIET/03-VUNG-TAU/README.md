# Vũng Tàu — khảo sát khả năng mở rộng

**Trạng thái:** Giai đoạn 4 — đã rà soát nội dung, tọa độ và thông tin thực tế trên nhánh `arena/06bc2434-daoviet`, chờ chủ dự án duyệt. Chưa merge vào `main`. Các mục cũ về "chưa có tọa độ" và "Maps chưa hiển thị" đã được thay thế; xem [Giai đoạn 4](giai-doan-4-noi-dung-va-xac-minh.md).

## Mục lục

Trong thư mục có **2 báo cáo nghiên cứu**; Giai đoạn 2, đợt 1 bổ sung tài liệu mô hình, không tạo giai đoạn/báo cáo độc lập tách khỏi hồ sơ hiện hành:

- [Khảo sát kiến trúc](khao-sat-kien-truc.md) — khảo sát mã nguồn Đà Lạt/khả năng mở rộng.
- [Giai đoạn 1 — nghiên cứu và lựa chọn địa danh](01-nghien-cuu-va-lua-chon-dia-danh.md) — phạm vi 8+2 và nghiên cứu nội dung.
- [Giai đoạn 2 — mô hình dữ liệu (đợt 1–2)](giai-doan-2-dot-1-mo-hinh-du-lieu.md) — schema, nguồn, validator, quyết định tích hợp và dữ kiện còn thiếu.
- [Giai đoạn 3 — trang tổng quan và trang chi tiết](giai-doan-3-trang-vung-tau.md) — triển khai trên nhánh `arena/06bc2434-daoviet`, ảnh chụp bàn giao, ảnh và phân nhóm đã cập nhật. Trạng thái tọa độ và Maps trong tài liệu này đã cũ; xem Giai đoạn 4.
- [Giai đoạn 4 — nội dung, tọa độ và thông tin thực tế](giai-doan-4-noi-dung-va-xac-minh.md) — tọa độ đủ điều kiện, giờ/giá có trạng thái đối chiếu, mâu thuẫn nguồn và việc còn mở.
- [Module dữ liệu](../../data/vung-tau.js) — 8 POI, website đang nạp file này.
- [Script kiểm tra](../../scripts/check-vung-tau-data.js) — chạy bằng `node scripts/check-vung-tau-data.js` từ repo root.

## Phạm vi đã xác nhận

**8 ưu tiên:** Bãi Sau; Bãi Trước; Tháp và Quảng trường Tam Thắng; Hải đăng Vũng Tàu; Mũi Nghinh Phong; Tượng Chúa Kitô Vua; Bạch Dinh; Đình thần Thắng Tam.

**2 dự phòng:** Thích Ca Phật Đài; Hồ Mây Park.

Đồi Con Heo, Hòn Bà và các địa danh khác thuộc nghiên cứu mở rộng, không nằm trong 8+2.

## Các quyết định kỹ thuật còn mở

- Taxonomy/schema dữ liệu cuối cùng; một POI có thể thuộc nhiều nhóm, chưa cần nhóm chính; toàn bộ POI phải unique theo ID. Không làm UI nhóm ở Giai đoạn 1.
- Tọa độ đủ điều kiện: hiện có Tượng Chúa và Đình Thắng Tam; sáu địa danh còn lại chưa đủ nguồn độc lập. Giờ và giá: chưa có nguồn chính thức xác nhận.
- Quyền sử dụng các ứng viên ảnh; chưa tải hoặc tích hợp ảnh.
- Phê duyệt schema/renderer/ghi công đa địa phương; helper sinh Maps URL từ tọa độ đã xác minh chỉ là thiết kế/thử nghiệm, chưa có tọa độ hoặc tích hợp thật; tour 3D, bản đồ tổng hợp và lịch trình tự động chưa quyết định.

Tập dữ liệu và script chỉ phục vụ review kiến trúc/mô hình; chưa nối vào app, không sửa renderer/router, UI, maps thật hoặc Đà Lạt. Dừng chờ ChatGPT kiểm tra; không chuyển sang xây giao diện.
