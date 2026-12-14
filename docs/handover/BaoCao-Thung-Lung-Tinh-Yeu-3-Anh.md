# Kiểm tra 3 ảnh ứng viên — Thung lũng Tình Yêu

**Ngày kiểm tra:** 12/12/2026 UTC · **Phạm vi:** kiểm tra trực tiếp ba JPEG gốc người dùng gửi; không rà soát quyền, không tạo derivative, không tích hợp.

## Thông số kỹ thuật đã đo từ file gốc

| Ảnh (theo thứ tự đính kèm) | File lưu nguyên trạng | Định dạng / màu | Kích thước | Tỷ lệ | Dung lượng | SHA-256 |
|---|---|---|---:|---:|---:|---|
| 1 — bảng tên “THUNG LUNG TINH YEU”, rừng thông và luống hoa | `IMG_4e4a544e-dff8-4926-96d1-a92f5b35a6b5.jpg` | JPEG · RGB | 640×480 | 4:3 (1,333) | 73,665 B | `6afd255d6a30ec8a9f958846e4ff5f8505d16ed859d781ac0076f753952af14e` |
| 2 — hồ, cầu và biểu tượng trái tim đỏ | `IMG_23552626-ea8e-4b11-b14c-c89065bf83ac.jpg` | JPEG · RGB | 543×368 | 1,476:1 | 66,923 B | `74eeb267ed8b51ac2e0a3fca6c8ab3fb698efb672ad961a553d4756fc3011881` |
| 3 — góc rộng hồ, đồi thông và núi xa | `IMG_511e5611-b716-4e5e-88b1-3c5bcc95075e.jpg` | JPEG · RGB | 583×343 | 1,700:1 | 53,154 B | `82bda5905d615c77a4a12a89d796713426027fb23ffa7f6bd95079d1c8e4e9b3` |

SHA-1 local lần lượt: ảnh 1 `59fd99e9898a95eb4938900a56f51a0c6ac47f0d`; ảnh 2 `724ad19877f822c19a6369358b454276b02578e7`; ảnh 3 `a5edf9e43be8ec10c3e1aae9af9bbe6b0e158ff3`. Cả ba file mở/giải mã thành công. Metadata EXIF không có; DPI không được ghi trong file nên không thể suy ra kích thước in thực tế. Độ phân giải thực tế ở đây là pixel dimensions trong bảng.

## Đánh giá trực quan và mức phù hợp

Điểm là đánh giá biên tập về dùng làm ảnh đại diện địa danh trên website, cân nhắc nội dung, độ nét, màu sắc, kích thước và crop; không phải điểm đo khách quan.

### Ảnh 1 — 5.5/10

- **Ưu điểm:** bảng tên địa danh đọc được, rừng thông và thảm hoa tạo cảm giác công viên; nhận diện “Thung lũng Tình Yêu” trực tiếp nhất trong ba ảnh.
- **Nhược điểm:** ảnh 640×480 nhỏ; chi tiết lá/cây và chữ đã mềm, nhiễu/khối nén thấy ở vùng tán cây và bảng tên khi xem gần. Ánh sáng tối, tương phản không đều; màu thiên nâu/tối. Bố cục 4:3, bảng tên nằm gần giữa thấp, nên crop 16:9 sẽ mất bớt tiền cảnh hoa hoặc phần tán cây; crop dọc dễ mất bối cảnh và bảng.
- **Hiển thị:** có thể dùng card nhỏ hoặc thumbnail nếu ảnh được hiển thị gần kích thước gốc; không đủ chi tiết cho hero desktop lớn, phóng toàn màn hình hoặc texture 3D chất lượng cao.

### Ảnh 2 — 5/10

- **Ưu điểm:** thấy hồ, đồi thông, cầu và biểu tượng trái tim; khung hơi ngang, chủ thể khá tập trung. Hợp màn hình nhỏ hoặc một card crop chặt nếu muốn nhấn hồ và khu vui chơi.
- **Nhược điểm:** ảnh nhỏ nhất (543×368), nhìn thấy mềm và có dấu hiệu JPEG nén/viền khối; vùng trời và ánh sáng có chênh mạnh, màu xanh và đỏ khá gắt. Biểu tượng đỏ cùng dãy núi dễ bắt mắt nhưng hồ chỉ chiếm phần giữa, một số khu vực xung quanh khó đọc chi tiết. Crop 16:9 có thể giữ hồ/cầu nhưng phải cắt cảnh hai bên; crop 4:3 làm mất thêm mép ngang.
- **Hiển thị:** không phù hợp phóng lớn trên desktop hoặc làm texture 3D; ở card mobile cỡ nhỏ vẫn đọc được tổng thể, song không có nhiều headroom để crop responsive.

### Ảnh 3 — 6/10 (tốt nhất trong nhóm cho ảnh đại diện phong cảnh)

- **Ưu điểm:** khung panorama 1,70:1 phù hợp khung hero/card ngang; hồ ở giữa, đồi thông hai bên, núi xa và lối dạo tạo chiều sâu. Bố cục cân đối và thể hiện rõ loại cảnh quan, dễ giữ các yếu tố chính khi cắt nhẹ sang 16:9. Ít chi tiết rối ở tiền cảnh hơn ảnh 2.
- **Nhược điểm:** chỉ 583×343 px; khi xem lớn thấy mềm, nhiều chi tiết cây/đường nhỏ không phân giải rõ. Trời và mây khá sáng, vùng đồi xa hơi phẳng; màu xanh được đẩy rực. Crop vuông hoặc dọc sẽ loại bỏ phần lớn hồ/đồi hai bên hoặc núi xa, nên không phù hợp nhiều tỷ lệ nếu phải giữ đầy đủ ngữ cảnh.
- **Hiển thị:** phù hợp nhất cho card/banner ngang ở kích thước hiển thị nhỏ gần pixel gốc. Chưa đủ độ phân giải cho hero desktop lớn, ảnh detail phóng lớn hoặc texture 3D sắc nét.

## Kết luận và đề xuất

- **Tốt nhất trong ba ảnh cho đại diện phong cảnh:** ảnh 3 — bố cục panorama thể hiện đồng thời hồ, thung lũng, rừng thông và núi; đề nghị dùng tỷ lệ ngang gần 16:9, tránh crop mạnh. Đây chỉ là lựa chọn tương đối trong ba file hiện có, không phải khẳng định đạt chuẩn master.
- **Tốt nhất để nhận diện tên địa danh:** ảnh 1 nhờ bảng tên hiển thị trực tiếp; phù hợp hình nhỏ/thumbnail hơn là ảnh chính lớn.
- **Ảnh 2:** cân nhắc làm ảnh phụ/card nhỏ khi cần nhấn hồ và biểu tượng; không khuyến nghị làm ảnh đại diện chính hoặc texture.
- **Không ảnh nào phù hợp texture 3D chất lượng cao** do giới hạn 543–640 px mỗi chiều lớn nhất. Không phóng nội suy để giả tăng chi tiết. Nếu về sau được phép bổ sung ảnh độ phân giải cao hơn từ cùng nguồn, chọn ảnh 3 làm hướng cảnh quan; ảnh 1 có thể bổ sung nhận diện bảng tên.
- Trên mobile, cả ba có thể hiển thị ở card nhỏ; ảnh 3 là lựa chọn ngang dễ thích ứng nhất, ảnh 1 dễ nhận ra địa danh nhờ biển tên. Trên desktop ở kích thước lớn, cả ba sẽ lộ giới hạn pixel. Đây là đánh giá theo dimensions và crop; chưa chạy thử nghiệm trình duyệt/responsive thực tế.

Ba ảnh gốc được giữ nguyên trong `docs/handover/anh-de-duyet/candidates/originals/`. Không chỉnh sửa, nén, chuyển đổi, crop lại, tạo derivative hay ghi đè. Chưa rà soát bản quyền theo yêu cầu; chưa tích hợp vào website và chưa thay thế tài nguyên nào.
