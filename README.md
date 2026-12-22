# Dạo Việt — Cinematic Experience (bản xem trước độc lập)

"Đi chậm, nhìn kỹ." Nền tảng khám phá du lịch Việt Nam của Hoàng Văn Minh. Đây là **preview độc lập**, không merge vào `main`, không publish.

## Chạy / build
```bash
npm install
npm run dev
npm run build        # -> dist/index.html (+ dist/img, dist/data)
```
- Router dùng **HashRouter** và đường dẫn tài nguyên **tương đối** (`./img/...`, `./data/...`) nên chạy được ở GitHub Pages, thư mục con hoặc gốc miền mà không cần cấu hình máy chủ. Cần phục vụ qua HTTP (không mở bằng `file://`, vì chi tiết địa danh được nạp bằng `fetch`).
- File khóa thư viện: `package-lock.json`.

## Dữ liệu
- 214 địa danh / 29 vùng, gồm **đủ 77 địa danh gốc với ID giữ nguyên** (kiểm tra bằng script so với `legacy-places.json`).
- Nguồn: nhánh `aistudio/platform` + `main` (ảnh gốc), nhánh tham khảo `arena/claude-cinematic-214-reference-20261222` (dữ liệu mở rộng, tọa độ, bản dịch tên, thông tin vùng). Dữ liệu mở rộng **chưa kiểm chứng thực địa**; mỗi tọa độ giữ nhãn loại (Wikipedia / OSM / điểm tham quan / tham chiếu khu vực). 33 địa danh chưa có tọa độ nên không vẽ lên bản đồ.
- Giá vé / giờ mở cửa: chỉ hiển thị khi dữ liệu có ghi; trường hợp còn lại gắn nhãn "Chưa xác minh". Dự toán chỉ cộng giá vé đã xác minh; các khoản khác do người dùng tự nhập.
- Bản dịch: giao diện 5 ngôn ngữ (vi/en/zh/ko/ja). Nội dung chi tiết 77 địa danh gốc có bản dịch từng câu (en/zh/ko/ja); 137 địa danh mở rộng có tên tiếng Việt + một câu mô tả tiếng Anh, phần còn lại hiển thị tiếng Việt kèm thông báo.

## Ảnh
- 181 địa danh có ảnh, 205 ảnh (kèm ảnh phụ). Tất cả đều có tác giả, giấy phép (CC0 / CC BY / CC BY-SA / Public domain / Pexels) và liên kết nguồn — xem trang **Ghi công** (`#/ghi-cong`) hoặc `public/data/credits.json`.
- 107 ảnh mới được tải qua Wikimedia Commons API, giấy phép/tác giả lấy lại từ `extmetadata` của chính API; ảnh chỉ thu nhỏ (≤1600px) và chuyển WebP, không cắt.
- 33 địa danh chưa có ảnh đã xác minh quyền sử dụng: giao diện hiển thị rõ thay vì dùng ảnh không rõ nguồn.
- Pipeline tái tạo: `scripts/build-assets.mjs` (cần ImageMagick, mạng, bản clone repo gốc).

## Lưu trữ cục bộ (localStorage, tiền tố `daoviet.v2.`)
Yêu thích, danh sách chọn chuyến đi, lịch trình, nhật ký, đã đến, sở thích, ngôn ngữ, vị trí hành trình theo vùng — các khóa độc lập. Không có máy chủ; Góp ý mở GitHub Issue đã điền sẵn hoặc sao chép nội dung (không giả lập "đã gửi").

## Giới hạn đã biết
- Chưa có panorama 360°/3D (không có tài nguyên phù hợp có nguồn rõ).
- Nhật ký chưa hỗ trợ ảnh tự tải lên và chưa đồng bộ đám mây (chỉ xuất JSON).
- Nền bản đồ là OpenStreetMap tile trực tuyến; ngoại tuyến vẫn hiển thị điểm + danh sách.
- Phông chữ nạp từ Google Fonts; nếu không tải được sẽ dùng phông hệ thống (vẫn hiển thị đủ dấu tiếng Việt).
