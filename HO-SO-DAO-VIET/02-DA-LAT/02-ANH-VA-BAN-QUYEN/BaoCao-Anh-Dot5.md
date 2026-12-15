# Báo cáo ứng viên ảnh — Thung lũng Tình Yêu

**Ngày tiếp nhận:** 12/12/2026 UTC · **Ứng viên mới, chưa tích hợp** · **Quyền tái sử dụng chưa xác nhận.**

## File và kiểm tra kỹ thuật

- Attachment được sao chép nguyên byte vào `anh-de-duyet/candidates/originals/Screenshot_2026-12-14-06-28-45-393_com.openai.chatgpt.png`; không crop lại, chỉnh màu, khử nhiễu hay tái tạo nội dung.
- Định dạng PNG, RGBA, **1200×672 px**, **1,783:1**, **1,883,406 bytes**. Decode/verify thành công.
- SHA-256: `990370783b451ab3bc33aa439c67fb16a66a2a5b2e32eca875fda494b9037805`
- SHA-1 local: `9597a0131e23256763951efb27721d0043e45e33`
- Ảnh được cung cấp là crop/raster từ tài liệu; chưa có file toàn cảnh/độ phân giải cao hơn để đối chiếu crop hoặc lấy thêm chi tiết. SHA ở đây chỉ nhận diện attachment trong workspace, không chứng minh nguồn xuất bản.

## Quan sát trực quan

- Bố cục 16:9 gần rộng: hồ Đa Thiện là điểm hút trung tâm; hai sườn đồi thông ôm lòng hồ, núi xa tạo lớp nền. Bờ hồ, đường dạo và một số khu vực cảnh quan vẫn thấy được. Crop hiện tại giữ được các thành phần người dùng ưu tiên là hồ, thung lũng và đồi thông; không thấy dấu hiệu cắt cụt chủ thể chính.
- Ảnh đọc được ở kích thước hiện tại và hợp khung card ngang; độ phân giải 1200×672 chỉ ở mức đủ cho card/web thông thường, hạn chế nếu cần phóng lớn hoặc crop thêm cho nhiều tỷ lệ. Ảnh không có biển tên địa danh nổi bật để tự xác nhận location.
- Màu xanh lam/cyan và xanh lá được đẩy khá mạnh, vùng trời sáng, một số chi tiết xa hơi mềm; vẫn nhận ra địa hình và mặt hồ. Nên giữ nguyên bản hiện tại; không tăng thêm saturation/sharpening.
- Đánh giá nội dung/bố cục: **conditional về mặt hình ảnh** (ảnh phù hợp loại cảnh quan được mô tả, nhưng chưa có source master để so sánh); **chưa được duyệt quyền**.

## Nguồn và quyền

Người gửi xác định nguồn là **ấn phẩm TTC, quý I/2023, trang 21**, ảnh được crop trực tiếp từ ảnh toàn cảnh trong ấn phẩm. Ghi nhận như thông tin do người gửi cung cấp; chưa xác minh độc lập được ấn phẩm, tác giả/chủ sở hữu ảnh, điều kiện license hoặc quyền crop và đăng lại trên website. Không suy ra quyền từ việc nguồn đã in/xuất bản, và không kết luận ảnh đủ điều kiện bản quyền. Cần xác nhận quyền tái sử dụng từ TTC hoặc chủ thể quyền trước khi tích hợp; ghi chính xác credit/license theo phản hồi đó.

## Đính chính quyết định vị trí lm-8

Theo quyết định đã chốt của người dùng, **Thung lũng Tình Yêu thay Crazy House tại vị trí `lm-8`**. Tổng số địa danh, thứ tự vị trí và cấu trúc 3D hiện tại được giữ nguyên; chỉ nội dung địa danh của slot này được thay trong kế hoạch. Không cần hỏi xác nhận lại.

Mã nguồn đang cũ: `data/dalat.js` hiện gán `stop: 'lm-8'` cho `id: 'crazy'` / Crazy House. Trong bước này **không sửa mã nguồn**. Trước khi thực hiện thay đổi, cần rà soát các tham chiếu của `crazy`/`lm-8` ở dữ liệu, giao diện, điều hướng, asset, cấu hình/3D và các liên kết để cập nhật định danh an toàn mà không làm hỏng cấu trúc 3D hoặc các slot khác.

## Trạng thái

Ứng viên ảnh Thung lũng Tình Yêu được giữ nguyên trong `candidates/originals/`. **Chưa tạo derivative, chưa chỉnh sửa ảnh và chưa tích hợp**, đúng giai đoạn duyệt. Chưa thêm credit/license như đã xác minh; quyền tái sử dụng từ TTC/chủ thể quyền chưa được xác nhận. Không thay đổi mã nguồn, không commit/push. Điều kiện chặn tích hợp ảnh: xác minh quyền tái sử dụng.

## Quyết định chọn ảnh mới nhất

Người dùng chọn **ảnh 3 trong batch ba JPEG** làm ảnh đại diện cảnh quan và giữ ảnh 1 làm ảnh phụ; ảnh 2 bị loại. Cặp JPEG này được phân biệt trong hồ sơ bằng tên `IMG_511e5611-b716-4e5e-88b1-3c5bcc95075e.jpg` (main) và `IMG_4e4a544e-dff8-4926-96d1-a92f5b35a6b5.jpg` (secondary). Không mặc nhiên xem chúng là file crop từ ấn phẩm TTC QI/2023 trang 21; mối liên hệ đó cần đối chiếu đúng binary trước khi ghi source/credit. Quyền tái sử dụng chưa được xác nhận.
