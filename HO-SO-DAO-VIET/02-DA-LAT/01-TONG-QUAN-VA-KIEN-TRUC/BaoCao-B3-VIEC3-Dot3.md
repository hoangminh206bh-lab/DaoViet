# B3 – VIỆC 3 – Đợt 3/3

## Phạm vi
Hoàn thiện ba điểm trong tour Đà Lạt: Thác Datanla (`datanla`, `lm-7`), Crazy House/Biệt thự Hằng Nga (`crazy`, `lm-8`) và Thiền viện Trúc Lâm (`truclam`, `lm-9`). Tiếp tục dùng trang chi tiết dùng chung `diadanh.html` và dữ liệu `data/dalat.js`; không tạo kiến trúc/trang chi tiết riêng.

## Đã thực hiện
- Bổ sung nội dung dữ liệu cho ba điểm theo cấu trúc dùng chung; giữ lời khuyên về thời tiết/đường trơn ở Datanla, phân biệt các dịch vụ tính phí, ghi giờ Dalattourist cần xác nhận; nêu dữ liệu Crazy House theo website chính thức và ngày kiểm tra; thể hiện Trúc Lâm là nơi tôn giáo đang hoạt động, cáp treo là dịch vụ riêng, tham quan miễn phí/giờ theo nguồn du lịch.
- Thêm liên kết từ ảnh và CTA trong ba stop tour sang `diadanh.html?id=…&from=3d&rev=20261213a`. Renderer dùng `from=3d` để quay về đúng stop `#lm-7`, `#lm-8`, `#lm-9`. Không thay đổi camera, đường bay hay chuyển động.
- Loại bỏ credit Commons không được xác minh cho đúng các WebP tại ba điểm, bao gồm ảnh chính/phụ và texture; thay bằng cảnh báo chưa xác minh. Các ứng viên Commons trong gói nghiên cứu không được coi là bằng chứng về danh tính các tệp cục bộ.
- Đồng bộ các file liên quan đã sửa: `index.html`, `dalat.html`, `dalat-3d.html`, `css/style.css`, `diadanh.html`, `data/dalat.js` vào `UPLOAD/`.

## Kiểm tra
- `node --check data/dalat.js`: đạt.
- Kiểm tra có đủ ID/stop và liên kết `from=3d` cho ba địa danh: đạt.
- So sánh byte các sáu file đã nêu với bản trong `UPLOAD/`: đạt.
- Kiểm tra tổng kết sau đó chạy lại `git diff --check`: đạt, lỗi whitespace trước đó không còn tái hiện; bước cuối không cần sửa nội dung hay logic để xử lý lỗi.
- Chưa chạy browser test hoặc chụp screenshot; chưa tuyên bố render thực tế đã được kiểm chứng.

## Giới hạn và bàn giao
Nguồn ảnh/tác giả/giấy phép của các WebP/texture trên chưa được đối chiếu tới đúng tệp; cảnh báo được giữ nguyên, không gán giấy phép từ ảnh ứng viên. Nghiên cứu và URL do người dùng cung cấp làm cơ sở; không lặp lại các lần fetch thất bại. Cần xác nhận trực tiếp thông tin vận hành/giá tại nguồn trước chuyến đi. Không thực hiện VIỆC 4. Không commit, push hoặc mở PR; dừng chờ nghiệm thu.
