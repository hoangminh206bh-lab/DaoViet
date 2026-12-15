# Dạo Việt — Product Direction

**Phiên bản:** 1.0  
**Ngày ghi trong bản chỉ đạo:** 15/12/2026  
**Trạng thái:** Định hướng sản phẩm do chủ dự án cung cấp; không phải tài liệu triển khai kỹ thuật.

## 1. Định hướng sản phẩm

Dạo Việt là dự án khám phá các vùng đất Việt Nam thông qua địa danh, câu chuyện, hình ảnh và trải nghiệm tương tác.

Mục tiêu không phải xây dựng một website du lịch có thật nhiều tính năng, mà là giúp người dùng:

- Khám phá những địa danh đáng chú ý.
- Hiểu điều gì làm nên đặc trưng của từng nơi.
- Tìm được thông tin cần thiết trước khi tham quan.
- Tiếp tục khám phá những địa danh có liên quan.

Dạo Việt cần giữ tinh thần: **Đi chậm, nhìn kỹ.**

## 2. Nguyên tắc sản phẩm

1. **Người dùng và vùng đất quyết định cấu trúc.** Không ép mọi địa phương dùng cùng số lượng địa danh, nhóm trải nghiệm hoặc bố cục. Đà Lạt là bản tham chiếu đầu tiên, không phải khuôn mẫu bắt buộc. Khi phát triển nơi mới, bắt đầu từ câu hỏi: “Người muốn khám phá nơi này thực sự cần gì?”
2. **Không có dữ liệu thì không hiển thị.** Chỉ hiển thị trường có giá trị và phù hợp; không tạo nội dung giả để lấp giao diện.
3. **Không chắc thì không ghi.** Thông tin chưa xác minh không trình bày như sự thật. Giờ, giá, địa chỉ, tọa độ và dữ liệu có thể đổi cần nguồn đáng tin; khi thiếu căn cứ có thể ẩn trường.
4. **Tái sử dụng có chọn lọc.** Ưu tiên thành phần đã kiểm chứng; không xây framework hoặc trừu tượng hóa sớm. Chỉ chuẩn hóa sau trải nghiệm thực tế ở nhiều địa phương.
5. **Ưu tiên giá trị sử dụng.** Chỉ bổ sung tính năng khi giải quyết nhu cầu cụ thể; không thêm chỉ để trông phức tạp/hiện đại.

## 3. Đà Lạt — Stable

Đà Lạt là bản tham chiếu đầu tiên. Các phần chính được chủ dự án xác nhận đã có: homepage, 15 địa danh, 4 nhóm trải nghiệm, trang chi tiết, hành trình 3D và điều hướng.

Định hướng bảo trì: đóng băng redesign lớn; không chủ động thêm tính năng nếu chưa có nhu cầu; rà nguồn ảnh/thông tin, kiểm tra link và điều hướng, sửa lỗi thực tế, tiếp nhận phản hồi. Thay đổi phải có lý do cụ thể và không làm ảnh hưởng phần đã ổn định.

## 4. Vũng Tàu — kiểm chứng khả năng mở rộng

Vũng Tàu là địa phương thứ hai, dùng để kiểm chứng kiến trúc/tái sử dụng; không đặt mục tiêu sao chép Đà Lạt.

### Giai đoạn khảo sát kiến trúc

Chưa chỉnh sửa mã nguồn. Khảo sát các phần: trang tổng quan, data địa danh, trang chi tiết, nhóm trải nghiệm, tour 3D, ảnh/ghi nguồn và các phụ thuộc trực tiếp vào data Đà Lạt. Phân loại từng thành phần: **Dùng lại**, **Cần chỉnh**, **Không dùng lại**, **Chưa biết**; nhận định quan trọng cần căn cứ file/chức năng/đoạn mã.

Đầu ra gồm bản đồ kiến trúc, phụ thuộc Đà Lạt, data model tối thiểu, hướng Google Maps/thông tin tham quan, rủi ro, phân loại thành phần và thứ tự triển khai.

### Thông tin tham quan

Các trường có thể thử nghiệm gồm địa chỉ, lat/lng dạng số, giờ, giá, thời lượng gợi ý và nguồn xác minh. Trường có thể vắng nếu chưa có dữ liệu. Link Maps nên sinh từ tọa độ đã xác minh; tránh lưu dữ liệu vị trí trùng nếu không cần.

Đây là mô hình để kiểm chứng, chưa phải schema bắt buộc cho mọi địa phương.

### Phạm vi ban đầu

Ứng viên định hướng: Hải đăng, Mũi Nghinh Phong, Tượng Chúa Kitô, Bãi Sau, Bãi Trước, Hòn Bà, Đồi Con Heo và Bạch Dinh. Danh sách chính thức dựa trên giá trị tham quan, nguồn thông tin, khả năng xác minh vị trí, ảnh/quyền sử dụng và độ đa dạng. Không bắt buộc đủ 8–10 nếu chưa đủ ứng viên đạt chuẩn.

## 5. Tính năng trong tương lai

**Ưu tiên:** mở Google Maps từ trang chi tiết; thông tin tham quan chuẩn hóa; liên kết địa danh liên quan.

**Để sau khi có thêm địa phương:** bản đồ tổng hợp; lịch trình theo quỹ thời gian; gợi ý các điểm có thể kết hợp.

**Chưa triển khai:** tài khoản; bình luận/đánh giá sao; mạng xã hội nội bộ; chatbot AI du lịch.

## 6. Kiểm chứng người dùng

Thử với người chưa sử dụng Dạo Việt bằng nhiệm vụ cụ thể; quan sát thao tác; ghi nhận khó khăn, mức ảnh hưởng và tần suất. Không đổi sản phẩm chỉ theo cảm giác chủ quan của người phát triển/reviewer.

## 7. Quy tắc bảo vệ sản phẩm

Homepage được giữ ổn định; chỉ đổi khi có lỗi thực tế, phản hồi/dữ liệu người dùng chứng minh vấn đề, hoặc cấu trúc sản phẩm thay đổi khiến bố cục không còn phù hợp. Không redesign chỉ vì muốn giao diện mới.

## 8. Lộ trình tổng thể

1. Đà Lạt — Stable và bảo trì.
2. Vũng Tàu — khảo sát kiến trúc.
3. Vũng Tàu — triển khai và kiểm chứng khả năng tái sử dụng.
4. Đánh giá, chuẩn hóa thành phần dùng chung.
5. Hà Giang — kiểm chứng trên địa phương tiếp theo.
6. Phát triển bản đồ, lịch trình và liên kết địa danh.

## 9. Vai trò

- **Người quyết định:** Chủ dự án.
- **Arena:** Khảo sát, chỉnh sửa và triển khai mã nguồn.
- **ChatGPT:** Phản biện kỹ thuật, kiểm tra logic/tính nhất quán.
- **Claude:** Reviewer độc lập về sản phẩm, UX và nội dung.

Đề xuất reviewer không tự động thành yêu cầu; chủ dự án quyết định cuối cùng.

## Định hướng cốt lõi

Đà Lạt là bản tham chiếu đầu tiên cần được bảo tồn và duy trì ổn định. Vũng Tàu là phép thử tiếp theo để xác định Dạo Việt có thể mở rộng thành sản phẩm khám phá nhiều vùng đất mà vẫn giữ chất lượng và bản sắc hay không.
