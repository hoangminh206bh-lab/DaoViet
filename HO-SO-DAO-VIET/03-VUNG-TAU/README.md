# Vũng Tàu — khảo sát khả năng mở rộng

**Trạng thái:** Giai đoạn 1 đã hoàn tất; ChatGPT chấp nhận nội dung nghiên cứu và chủ dự án xác nhận phạm vi gồm 8 ưu tiên + 2 dự phòng. Chưa triển khai mã hoặc schema dữ liệu Vũng Tàu.

## Mục lục

Trong thư mục hiện có **2 báo cáo** và README này:

- [Khảo sát kiến trúc](khao-sat-kien-truc.md) — khảo sát mã nguồn Đà Lạt/khả năng mở rộng.
- [Giai đoạn 1 — nghiên cứu và lựa chọn địa danh](01-nghien-cuu-va-lua-chon-dia-danh.md) — nhu cầu, phạm vi 8+2, nội dung trải nghiệm, ảnh, phân nhóm, nguồn và dữ liệu cần xác minh.

## Phạm vi đã xác nhận

**8 ưu tiên:** Bãi Sau; Bãi Trước; Tháp và Quảng trường Tam Thắng; Hải đăng Vũng Tàu; Mũi Nghinh Phong; Tượng Chúa Kitô Vua; Bạch Dinh; Đình thần Thắng Tam.

**2 dự phòng:** Thích Ca Phật Đài; Hồ Mây Park.

Đồi Con Heo, Hòn Bà và các địa danh khác thuộc nghiên cứu mở rộng, không nằm trong 8+2.

## Các quyết định kỹ thuật còn mở

- Taxonomy/schema dữ liệu cuối cùng; một POI có thể thuộc nhiều nhóm, chưa cần nhóm chính; toàn bộ POI phải unique theo ID. Không làm UI nhóm ở Giai đoạn 1.
- Tọa độ/địa chỉ chính xác và thông tin vận hành hiện hành cho từng POI.
- Quyền sử dụng các ứng viên ảnh; chưa tải hoặc tích hợp ảnh.
- Schema/renderer/ghi công đa địa phương; Maps là ưu tiên khi triển khai nhưng chưa thiết kế/thi hành; tour 3D, bản đồ tổng hợp và lịch trình tự động chưa quyết định.

Giai đoạn 1 đã đóng. Bước kế tiếp là thiết kế mô hình dữ liệu Vũng Tàu, nhưng chưa bắt đầu cho đến khi chủ dự án giao việc; không triển khai UI/code.
