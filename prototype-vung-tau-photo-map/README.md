# Bản đồ ảnh Vũng Tàu · bản thử độc lập
- Chạy từ thư mục gốc kho (ví dụ, `python3 -m http.server 4173`), mở `/prototype-vung-tau-photo-map/`. Không thay đổi entry point hiện tại.
- Dùng dữ liệu tám địa danh và nút yêu thích hiện có. Lịch trình mở đường dẫn `lap-ke-hoach.html?add=vung-tau:ID` hiện có; không chỉnh dữ liệu hoặc planner.
- `scene.js` khai báo `src`, `width`, `height`, `alt`, `author`, `sourceUrl`, `originalUrl`, `license`, `licenseUrl`, `note` và `points`. Mỗi điểm phải được kiểm chứng trên chính ảnh gốc: `{x,y}` là tọa độ 0–1 tính từ mép trái và mép trên; quy đổi theo chiều rộng và chiều cao toàn ảnh. Loại điểm không xác định khỏi `points`, không suy luận bằng cách nội suy vĩ độ/kinh độ. `mobileCenterX` (0–1, mặc định 0.5) điều chỉnh khung cắt ngang ban đầu nếu cần.
- Khung cắt mobile có thể giấu một số ghim; danh sách luôn mở được đủ tám điểm. Chọn điểm ngoài ảnh làm panel đổi thông tin nhưng không tạo tọa độ giả.
- Bản đồ này không dùng để chỉ đường.
