# Báo cáo bấm thử đêm cuối — Dạo Việt (Antigravity)

- **URL kiểm thử:** https://hoangminh206bh-lab.github.io/DaoViet/
- **Bản đang chạy trên `main` lúc kiểm thử:** commit `332a29b` (*"Đêm cuối: nhãn 'Miền' tiếng Anh dễ hiểu hơn; bài thử tuyết và cánh hoa đo lâu hơn cho khỏi báo nhầm"*), đã deploy thành công lên GitHub Pages lúc 2026-12-28 19:42 UTC (02:42 sáng 29/12 giờ VN).
- **Thời điểm bấm thử:** 29/12/2026, ~06:03–06:29 giờ VN.
- **Hai cỡ màn hình đã thử:** Laptop `1366×768` và điện thoại `390×844`.
- **Ba chế độ trang trí đã thử:** `Noel`, `Tết`, `Tắt cả hai`.
- **Năm ngôn ngữ đã thử:** Tiếng Việt (`vi`), Tiếng Anh (`en`), Tiếng Trung giản thể (`zh-Hans`), Tiếng Hàn (`ko`), Tiếng Nhật (`ja`).

---

## 1. Tóm tắt kết quả

- **Không phát hiện lỗi nặng** (không trang trắng, không lỗi JavaScript/console, không vỡ ảnh hiển thị, không tràn ngang ở cả `1366×768` lẫn `390×844` trên cả 5 ngôn ngữ và 3 chế độ trang trí).
- **1 lỗi giao diện mức vừa** (bản đồ nhỏ ở cột dính bên phải trang chi tiết địa danh bị thanh phụ dính trên đầu che mất nút `+` khi cuộn ở `1366×768`).
- **1 lỗi sót đa ngôn ngữ mức vừa** (`<title>` tab trình duyệt giữ nguyên tiếng Việt ở 6 trang chính khi chuyển sang EN/ZH/KO/JA).
- **Một số câu sót tên tiếng Việt / dịch chưa tự nhiên mức nhẹ** ở tiếng Trung, Nhật, Anh, Hàn (liệt kê đầy đủ câu đang có + câu nên thay ở mục 3).

---

## 2. Các lỗi giao diện & kỹ thuật tận mắt thấy

### Lỗi 1 — Cột bản đồ nhỏ dính (sticky) trên trang chi tiết bị thanh phụ dính che mất nút `+` khi cuộn
- **Trang:** `dia-danh.html?id=ho-hoan-kiem` (cột phụ bên phải trang chi tiết địa danh)
- **Cỡ màn hình:** `1366×768`
- **Kiểu trang trí:** Tắt cả hai (cũng xảy ra tương tự khi cuộn trang chi tiết vì thanh dính cố định)
- **Ngôn ngữ:** Tiếng Việt (`vi`)
- **Bấm gì / làm gì thì thấy:** Mở `dia-danh.html?id=ho-hoan-kiem` ở `1366×768`, cuộn xuống phần nội dung bài viết (ngay dưới ảnh chính). Cột phải chứa bản đồ nhỏ Leaflet trượt dính (sticky) theo cuộn, nhưng mép trên của khung bản đồ bị tụt dưới thanh dính `< Hà Nội · Xem trong hành trình · Đã yêu thích · Lịch trình Hà Nội`, khiến nút phóng to **`+`** góc trên trái của bản đồ bị che khuất, chỉ còn nhìn thấy nút **`−`** ở sát mép trên.
- **Ảnh chụp:** [`anh/dia-danh-sticky-map-1366x768.png`](anh/dia-danh-sticky-map-1366x768.png)
- **Mức độ:** **Vừa** *(người dùng vẫn lăn chuột phóng to/thu nhỏ được nhưng nút `+` bị khuất khi cuộn)*

### Lỗi 2 — Tiêu đề tab trình duyệt (`document.title`) vẫn là tiếng Việt ở 6 trang chính khi đổi sang EN / ZH / KO / JA
- **Trang:** `index.html`, `kham-pha.html`, `ban-do.html`, `chuyen-di.html`, `yeu-thich.html`, `lienhe.html`
- **Cỡ màn hình:** `390×844` (độc lập với cỡ màn hình)
- **Kiểu trang trí:** Tắt cả hai
- **Ngôn ngữ:** `en`, `zh-Hans`, `ko`, `ja`
- **Bấm gì thì thấy:** Mở từng trang trên, đổi ngôn ngữ qua bộ chọn sang English / 中文 / 한국어 / 日本語 (hoặc tải lại trang sau khi đã đổi), kiểm tra `document.title` sau khi trang tải xong (>500ms):
  - `index.html`: vẫn là `"Dạo Việt — Đi chậm, nhìn kỹ"`
  - `kham-pha.html`: vẫn là `"Khám phá địa danh — Dạo Việt"`
  - `ban-do.html`: vẫn là `"Bản đồ du lịch Việt Nam — Dạo Việt"`
  - `chuyen-di.html`: vẫn là `"Lịch trình từng vùng — Dạo Việt"`
  - `yeu-thich.html`: vẫn là `"Địa danh yêu thích — Dạo Việt"`
  - `lienhe.html`: vẫn là `"Liên hệ Dạo Việt"`
  *(Ghi nhận: hai trang động `vung-dat.html` và `dia-danh.html` ĐÃ đổi `document.title` đúng theo ngôn ngữ sau khi tải dữ liệu, ví dụ `"Hoi An — Dạo Việt"`, `"茶师白千层林 — Dạo Việt"`, `"짜스 멜라루카 숲 — Dạo Việt"`, `"チャースー・メラルーカ林 — Dạo Việt"`.)*
- **Ảnh chụp:** Kiểm chứng trực tiếp qua `document.title` trong DOM trình duyệt (không chụp được thanh tab trình duyệt trong khung viewport).
- **Mức độ:** **Vừa** *(lộ tiếng Việt ngay trên tiêu đề tab trình duyệt ở 6/8 loại trang)*

---

## 3. Lỗi sót tiếng Việt & câu dịch gượng / chưa chuẩn ở 4 ngôn ngữ (EN, ZH, KO, JA)

*(Kiểm tra trên `390×844` ở cả 8 loại trang: `index.html`, `kham-pha.html`, `ban-do.html`, `chuyen-di.html` đơn vùng & nhiều vùng, `yeu-thich.html`, `lienhe.html`, `vung-dat.html?r=hoi-an`, `dia-danh.html?id=pho-co-hoi-an` và `dia-danh.html?id=rung-tram-tra-su`; đổi ngôn ngữ qua menu và xác nhận F5 giữ nguyên ngôn ngữ.)*

### A. Sót từ tiếng Việt

| # | Ngôn ngữ | Trang | Câu đang có | Câu nên thay | Mức độ |
|---|---|---|---|---|---|
| 1 | `zh-Hans` | `ban-do.html` (danh sách địa danh) | `Xóm Lưới 市场` | `网村海鲜市场（Xóm Lưới）` | Nhẹ |
| 2 | `ko` | `ban-do.html` (danh sách địa danh) | `Xóm Lưới 시장` | `솜르어이 시장(Xóm Lưới)` | Nhẹ |
| 3 | `ja` | `ban-do.html` (danh sách địa danh) | `Xóm Lưới 市場` | `ソムルオイ市場` | Nhẹ |
| 4 | `zh-Hans` | `chuyen-di.html?c=ha-noi-ninh-binh-ha-long` (Ngày 4) | `前往下龙，办好入住后到 Bãi Cháy 海边走走。` | `前往下龙，办好入住后到拜寨（Bãi Cháy）海边走走。` | Nhẹ |

*(Ghi chú: dòng chú thích chủ quyền trên `ban-do.html` bản tiếng Hàn `"Hoàng Sa, Trường Sa, Biển Đông은 베트남 이름으로 표시합니다."` giữ đúng tên Việt là chủ đích tốt, có thể cân nhắc thêm phiên âm Hangul trong ngoặc để khách Hàn dễ đọc.)*

### B. Câu dịch sai nghĩa / dịch gượng / lệch quy ước

| # | Ngôn ngữ | Trang | Câu đang có | Câu nên thay | Lý do | Mức độ |
|---|---|---|---|---|---|---|
| 1 | `zh-Hans` | `dia-danh.html?id=rung-tram-tra-su` (và thẻ trên `kham-pha`, `vung-dat`) | `茶师白千层林` | `茶苏白千层林` | Dịch chữ `Trà Sư` thành `茶师` ("thầy pha trà"); tiếng Trung thường phiên âm là `茶苏` | Nhẹ |
| 2 | `zh-Hans` | `chuyen-di.html?r=da-lat` (tab phương án lịch trình) | `整行程` | `完整行程` | `整行程` nghe cộc, không tự nhiên trong tiếng Trung phổ thông | Nhẹ |
| 3 | `zh-Hans` | `chuyen-di.html?r=da-lat` (bữa trưa Ngày 1) | `Tăng Bạt Hổ 街的鸡杂湿米皮` | `Tăng Bạt Hổ 街的鸡杂蒸粉皮（Bánh ướt lòng gà）` | `湿米皮` ("bánh gạo ướt") dịch sát từ, kém gợi vị | Nhẹ |
| 4 | `ja` | Thanh điều hướng / đầu trang mọi trang (nút trang trí) | `Xmas` (đặt cạnh `テト`) | `クリスマス` (nếu đủ chỗ nút) | Nút Tết đã sang Katakana `テト` nhưng Noel còn là `Xmas` tiếng Anh | Nhẹ |
| 5 | `ja` | `dia-danh.html?id=pho-co-hoi-an` (mục giá vé) | `ダナン市人民評議会決議 02/2026/NQ-HĐND［11/02/2026］に基づく...` | `ダナン市人民評議会決議 02/2026/NQ-HĐND（2026年2月11日）に基づく...` | Ngày theo chuẩn `DD/MM/YYYY` trong câu tiếng Nhật dễ gây hiểu nhầm tháng/ngày | Nhẹ |
| 6 | `en` | `index.html` (màn hình đầu) | Nút tìm ghi `Explore` và ngay dưới nút phụ ghi `Explore: Da Lat` | Đổi nút phụ thành `Start in Da Lat` hoặc `View: Da Lat` | Hai nút đặt sát nhau lặp chữ `Explore` | Nhẹ |
| 7 | `en` | `vung-dat.html?r=hoi-an` | `See in Explore` | `View in Explore` | Tự nhiên hơn trong tiếng Anh UI | Nhẹ |
| 8 | `en` | `dia-danh.html` (nút đánh dấu đã đi) | `I have been here` | `Mark as visited` | Ngắn gọn, đúng ngôn ngữ nút bấm hơn | Nhẹ |
| 9 | `ko` | `chuyen-di.html?r=da-lat` | `달랏 더 보기` | `달랏 지역 보기` | Dịch sát `"Xem trang Đà Lạt"`, tránh hiểu nhầm thành "xem thêm danh sách" | Nhẹ |
| 10 | `ko` | `dia-danh.html` | `다녀옴 표시` | `방문 완료` | Tự nhiên hơn khi làm nhãn trạng thái nút | Nhẹ |

---

## 4. Các mục đã bấm thử và ĐẠT

### Laptop `1366×768` (`vi`, `Noel` / `Tết` / `Tắt cả hai`)
- **Trang chủ (`index.html`):** Cuộn chậm hết trang (`9660px`), 0 lỗi console, 0 ảnh vỡ, không tràn ngang (`1351px`), 2 khối theo mùa (*"Noel này ghé nhà thờ nào?"* và *"Xuân này mình đi đâu?"*) hiển thị ổn, không che chữ/nút.
- **Khám phá (`kham-pha.html`):** 260 địa danh / 35 vùng, thử tìm `"Hội An"`, lọc `"Miền Tây"`, lọc `"Ẩm thực"`, nút `"Đặt lại"`, mở ngăn `"Xem nhanh"` (`Hồ Hoàn Kiếm`), thử 3 chế độ trang trí đều ổn.
- **Bản đồ (`ban-do.html`):** Nền bản đồ tải đủ, 258 ghim/cụm ghim hoạt động, nhãn chủ quyền **`★ Quần đảo Hoàng Sa (Việt Nam)`**, **`★ Quần đảo Trường Sa (Việt Nam)`** và **`BIỂN ĐÔNG`** rõ ràng; bấm chọn `Hồ Xuân Hương` mở popup gọn gàng; dây trang trí Noel/Tết không che nút zoom hay popup.
- **Lịch trình (`chuyen-di.html`):**
  - **5 vùng đơn:** Đà Lạt, Hà Giang, Hội An, Phú Quốc, Huế (đã thử chuyển tab phương án `&v=1`).
  - **5 cung nhiều vùng (`Nối nhiều vùng`):** Củ Chi – Tây Ninh, Hà Nội – Ninh Bình – Hạ Long, Huế – Đà Nẵng – Hội An, Một vòng miền Tây, Xuyên Việt hai tuần.
  - Tất cả hiển thị đủ ngày, điểm dừng, bản đồ tuyến, liên kết địa danh, không vỡ ảnh, không lỗi console.
- **Yêu thích (`yeu-thich.html`):** Thêm yêu thích từ `dia-danh.html?id=ho-hoan-kiem` cập nhật huy hiệu đầu trang, hiện đúng trên `yeu-thich.html` và giữ nguyên sau khi tải lại trang.
- **Liên hệ (`lienhe.html`):** Bố cục và các trường bắt buộc hiển thị sạch ở cả 3 chế độ trang trí (không bấm gửi mail).
- **3 trang vùng (`vung-dat.html`):** `ha-giang`, `hoi-an`, `phu-quoc` — ảnh, chuyển chương, liên kết đều chạy tốt.
- **8 trang địa danh thuộc 4 miền (`dia-danh.html`):** Bắc (`ho-hoan-kiem`, `ban-cat-cat`), Trung (`pho-co-hoi-an`, `ba-na-hills`), Tây (`cho-noi-cai-rang`, `rung-tram-tra-su`), Nam (`landmark-81`, `bai-sao`) — ảnh, chế độ `Toàn ảnh`, lightbox ảnh, bản đồ nhỏ, giờ/vé, nút `Trước`/`Tiếp` hoạt động ổn (trừ lỗi dính nút `+` bản đồ nhỏ ghi ở Mục 2).

### Điện thoại `390×844` (`vi` + 4 ngôn ngữ `en`/`zh-Hans`/`ko`/`ja`, `Noel` / `Tết` / `Tắt cả hai`)
- Không tràn ngang (`htmlW = 375px` trên `390px` có thanh cuộn) ở toàn bộ 8 loại trang trên cả 5 ngôn ngữ và 3 chế độ trang trí; 0 lỗi console, 0 ảnh hiển thị bị vỡ.
- Menu hamburger mở/đóng mượt; bản đồ mobile mở popup gọn trong khung (`316px`); `chuyen-di.html` thu gọn thành hộp chọn `Chọn vùng` / `Chọn cung đường` thao tác tốt.
- Đổi ngôn ngữ giữ nguyên sau khi F5 (`reload`), thuộc tính `html[lang]` đổi khớp (`en`, `zh-Hans`, `ko`, `ja`).
- Ảnh chụp đối chứng mobile tiếng Anh trang vùng Hội An: [`anh/vung-dat-hoi-an-en-390x844.png`](anh/vung-dat-hoi-an-en-390x844.png)

---

## 5. Các mục chưa kiểm thử được / phạm vi giới hạn

1. **Gửi form Liên hệ (`lienhe.html`):** Không bấm gửi mail theo đúng yêu cầu đề bài.
2. **Chi tiết trên `390×844` của 3/8 địa danh:** Trong 8 địa danh thuộc 4 miền, cả 8 địa danh đều đã kiểm tra trên laptop `1366×768`; riêng trên điện thoại `390×844` đã kiểm tra 5 địa danh đại diện đủ 4 miền (`ho-hoan-kiem`, `pho-co-hoi-an`, `cho-noi-cai-rang`, `rung-tram-tra-su`, `landmark-81`), chưa mở riêng lại 3 địa danh còn lại (`ban-cat-cat`, `ba-na-hills`, `bai-sao`) ở cỡ `390×844`.
3. **Bản 4 ngôn ngữ ở cỡ laptop `1366×768`:** Đợt quét toàn bộ 4 ngôn ngữ (`en`, `zh-Hans`, `ko`, `ja`) trên cả 8 loại trang được thực hiện ở cỡ `390×844` (không lặp lại lần hai trên `1366×768`).
4. **Liên kết ngoài & trình duyệt khác:** Không bấm mở liên kết ra ngoài tên miền (Google Maps, OpenStreetMap, nguồn ảnh) và chưa thử riêng trên Safari/Cốc Cốc thật (chỉ thử trên Chromium tích hợp).
5. **Ảnh chụp màn hình cho từng lỗi dịch chữ nhỏ:** Môi trường chỉ trích xuất ảnh chụp cuối mỗi phiên trình duyệt vào thư mục bằng chứng (`dia-danh-sticky-map-1366x768.png` và `vung-dat-hoi-an-en-390x844.png`), nên các lỗi dịch chữ nhỏ và `document.title` ở Mục 2–3 được ghi nguyên văn từ DOM hiển thị thay vì ảnh chụp riêng từng lỗi.
