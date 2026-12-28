# Dạo Việt · Lỗi tái hiện trước khi nộp

Đối chiếu [mã nguồn 4851aea](https://github.com/hoangminh206bh-lab/DaoViet/tree/4851aea22369154af8968b6c959ea65160469f12) trên máy chủ tĩnh tại `/DaoViet/`, Chromium 156.0.8078.79, chế độ giảm chuyển động. Số dòng theo bản này. Ưu tiên xử lý 01–02 trước khi nộp.

## 01 · Nặng · Báo đã yêu thích dù trình duyệt không lưu được

- `js/app/store.js:20–24`, `js/app/shell.js:298–301,309–319`.
- Trong hồ sơ trống, mô phỏng `Storage.setItem` ném `QuotaExceededError` riêng cho khóa `daoviet.v2.fav`. Mở `dia-danh.html?id=xuanhuong`, bấm Yêu thích. Nút đổi thành “Đã yêu thích” và `aria-pressed=true`, nhưng khóa vẫn trống. Tải lại thì mất dấu tim.
- Khi ghi thất bại, trả kết quả lỗi cho bên gọi. Giữ trạng thái cũ hoặc báo rõ chỉ lưu tạm trong thẻ này. Hiện tại hàm vẫn gọi `notify()` sau khi bỏ qua lỗi.

## 02 · Nặng · Đổi chiều màn hình làm mất nút đóng menu và khóa cuộn

- `css/cinematic.css:239–243,296–303`, `js/app/shell.js:450–452,475–481,522–531`.
- Mở `index.html` rộng 768 px, mở menu rồi đổi kích thước thành 1024 × 768. Nút đóng biến mất, lớp menu vẫn phủ trang và `body` vẫn có `overflow: hidden`. Người dùng cảm ứng phải đổi chiều lại hoặc đi sang trang khác. Có thể thoát bằng Esc khi có bàn phím.
- Khi vượt ngưỡng 1024 px, gọi chung hàm đóng menu với Esc, cập nhật `drawerOpen`, gỡ lớp và trả lại cuộn.

## 03 · Vừa · Tab đi vào menu ẩn, mở menu lại đưa tiêu điểm ra ngoài

- `js/app/shell.js:395–402,456–465,475–481,523–529`, `css/cinematic.css:296–303`, `css/festive.css:25–26`.
- Trên `index.html` rộng 1280 px, đặt tiêu điểm tại bộ chọn ngôn ngữ rồi nhấn Tab liên tiếp. Tiêu điểm đi qua “01 Trang chủ”, “02 Khám phá”, “03 Bản đồ” của menu ẩn. Ở 360 px, bấm mở menu rồi Tab thì tới logo phía sau. Nhấn Esc xong tiêu điểm ở `body`.
- Đặt `inert` khi đóng. Sau khi dựng lại đầu trang, chuyển tiêu điểm vào menu, giới hạn Tab trong vùng đang mở và trả về nút menu mới khi đóng.

## 04 · Vừa · Có thể kích hoạt nút và liên kết trong bảng Thông tin đã đóng

- `js/app/region.js:223–226,242–249`, `css/cinematic.css:808–817`.
- Mở `vung-dat.html?r=da-lat&p=xuanhuong`, bấm Thông tin rồi bấm dấu đóng trong bảng. Tab ba lần lần lượt tới tim, nút đánh dấu đã đến và “Đọc bài đầy đủ” khi bảng đã trong suốt. Enter mở trang Hồ Xuân Hương.
- Trước khi thoát khỏi `renderDrawer` ở dòng 226, đặt bảng thành `inert` và trả tiêu điểm về nút Thông tin. Bỏ `inert` khi mở.

## 05 · Vừa · Khi đang phóng ảnh, Tab vẫn đi tới trang phía sau

- `js/app/detail.js:19–23`, `js/app/shell.js:263–286`, `css/cinematic.css:938–946`.
- Trong `dia-danh.html?id=xuanhuong`, dùng Enter mở ảnh đầu tiên trong bài. Tiêu điểm vẫn ở nút mở ảnh phía sau. Tab chuyển tới liên kết “Đà Lạt” trong khi ảnh vẫn che trang.
- Dùng `dialog.showModal()` cho ảnh, đưa tiêu điểm tới nút đóng và khôi phục tiêu điểm tại ảnh vừa mở khi thoát.

## 06 · Vừa · Đổi ngôn ngữ làm mất nhóm địa danh đã chọn

- `js/app/region.js:168–175,357–360,392–394`.
- Tại `vung-dat.html?r=da-lat`, lọc “Dạo phố và không gian ven hồ” còn 1 thẻ. Đổi sang tiếng Anh. “All 23” được chọn và cả 23 thẻ xuất hiện.
- Lưu mã nhóm đang chọn bên ngoài hàm dựng trang. Dùng lại mã này cho `aria-pressed` và `hidden` khi đổi ngôn ngữ.

## 07 · Vừa · Số nơi đã lưu trên trang chủ không đổi theo nút tim

- `js/app/home.js:84–90,131,605–609`, `js/app/shell.js:537`.
- Bắt đầu với danh sách trống tại `index.html`. Bấm tim Hồ Xuân Hương rồi xem lại đầu trang. Chưa có liên kết xem lại. Tải lại thì thấy “1 địa danh”. Bỏ tim cuối cùng, danh sách lưu thành `[]` nhưng liên kết vẫn ghi “1 địa danh”.
- Để sẵn một vùng chứa cho `resumeHtml` và cập nhật riêng vùng này khi `favStore` thay đổi, kể cả khi số lượng về 0.

## 08 · Vừa · Esc đóng cả Tìm kiếm và Xem nhanh

- `js/app/explore.js:43–52`, `js/app/search.js:110–115,127–134`.
- Mở `kham-pha.html`, bấm Xem nhanh ở thẻ đầu, nhấn `/` mở Tìm kiếm. Nhấn Esc một lần ở ô trống. Cả hai bảng đều đóng, người đọc phải mở lại Xem nhanh.
- Chỉ xử lý Esc ở lớp trên cùng. Chặn sự kiện đi tiếp từ ô tìm kiếm và bỏ qua sự kiện đã được xử lý trong Xem nhanh.

## 09 · Nhẹ · Danh sách Đã đến không cập nhật giữa hai thẻ

- `js/app/personal.js:28–35,51–57,64–68`, `js/app/store.js:25–32`, `js/app/detail.js:162–168`.
- Mở `dia-danh.html?id=xuanhuong` và `yeu-thich.html` ở hai thẻ cùng trình duyệt khi chưa đánh dấu nơi nào. Bấm “Đánh dấu đã đến” ở thẻ đầu. Thẻ sau đọc được khóa `daoviet.v2.visited` đã chứa `xuanhuong`, nhưng danh sách chỉ hiện sau khi tải lại.
- Đăng ký cập nhật với `visitedStore` trên trang Yêu thích như đã làm với `favStore`.

## 10 · Nhẹ · Bảng tìm kiếm đang mở trộn hai ngôn ngữ

- `js/app/search.js:47–59,95–109,121–123`, `js/app/shell.js:539–546`.
- Tại `kham-pha.html` tiếng Việt, nhấn `/`, gõ `hue`. Ở thẻ khác cùng trình duyệt, đổi trang chủ sang tiếng Anh. Quay về thẻ đầu, kết quả vẫn ghi “10 địa danh”. Thay bằng `dalat` thì hiện “23 places” nhưng nhãn ô vẫn là “Tìm kiếm”. Xóa chữ sẽ thấy “Tên địa danh, vùng…” cho tới khi đóng và mở lại bảng.
- Khi bản dịch tải xong, nếu bảng đang mở thì cập nhật nhãn, gợi ý nhập và danh sách theo truy vấn hiện tại. Giữ nguyên tiêu điểm.

## 11 · Nhẹ · Nút thu phóng bản đồ luôn được đọc bằng tiếng Anh

- `js/app/map.js:312–321`, `js/app/trip.js:89`, `js/app/detail.js:174`, `js/app/basemap.js:80–87`.
- Mở bản tiếng Việt của `ban-do.html`, `chuyen-di.html?r=hue` hoặc `dia-danh.html?id=xuanhuong`. Rê chuột lên dấu cộng và trừ. Cả `title` và `aria-label` đều là “Zoom in” và “Zoom out”. Trang chi tiết vẫn vậy khi chọn Nhật, Hàn hoặc Trung.
- Dùng bản dịch cho `zoomInTitle` và `zoomOutTitle` khi khởi tạo điều khiển Leaflet dùng chung. Giữ vị trí nút theo chiều rộng bản đồ.

## Giới hạn kiểm tra

Đã kiểm tra cú pháp các mô-đun `js/app/*.js` và đọc 618 tệp ảnh cục bộ tham chiếu từ danh mục, thư viện ảnh và ghi công. Chưa phát hiện tệp thiếu hoặc lỗi khi đọc trong tập này. Ảnh nền bản đồ từ dịch vụ bên ngoài bị chặn trong phép thử cục bộ nên không tính lỗi tải các ô bản đồ. Kích thước điện thoại và máy tính bảng được mô phỏng trên Chromium. Lỗi 01 dùng mô phỏng hết dung lượng. Chưa thử trên thiết bị cảm ứng thật, Safari hay Firefox.
