# Báo cáo soát cuối website Dạo Việt (trước khi nộp) — Antigravity

- **Ngày kiểm tra:** 28/12/2026 (bản đang live trên GitHub Pages, deploy từ `main` `aa672c2`, `Last-Modified: Mon, 28 Dec 2026 09:46:00 GMT`).
- **Website kiểm tra:** https://hoangminh206bh-lab.github.io/DaoViet/
- **Cỡ màn hình đã kiểm tra:** Laptop `1366×768`, Laptop `1280×720`, Điện thoại `390×844`, Điện thoại nhỏ `360×800` (trình duyệt Chromium).
- **Phạm vi đã đi hết:** Trang chủ, Khám phá (gồm lọc **Miền Tây** và kiểm tra đủ 30/30 thẻ + 4 vùng mới Sa Đéc – Đồng Tháp, Cà Mau, Hà Tiên, Sóc Trăng – Bạc Liêu), Bản đồ (lọc Miền Tây + mở popup), Chuyến đi (bấm `Dùng mẫu này`), Yêu thích (bấm lưu tim), Nhật ký (thử lưu ghi chép), Liên hệ (**không bấm gửi mail**), trang vùng đất và trang chi tiết địa danh. Đã bấm thử hai nút **Noel** và **Tết**, nút **Toàn ảnh**, nút **Tìm kiếm**, và đổi đủ **5 ngôn ngữ** (`vi`, `en`, `zh-Hans`, `ko`, `ja`) kèm tải lại trang (`F5`).

---

## Tóm tắt nhanh

- **Không có lỗi nghiêm trọng chặn nộp bài:** `0` lỗi JavaScript console/pageerror, `0` lỗi mạng HTTP `>= 400`, `0` lỗi tràn ngang (`scrollWidth === innerWidth`) trên cả 4 cỡ màn hình, `30/30` ảnh địa danh Miền Tây hiển thị đầy đủ (không vỡ ảnh), tất cả nút tương tác (`Noel`, `Tết`, `Toàn ảnh`, `Tìm kiếm`, lọc Miền Tây, lưu Yêu thích, nạp mẫu Chuyến đi, lưu Nhật ký, mở popup Bản đồ) đều bấm ăn.
- **Phát hiện 6 lỗi giao diện / hiển thị mức trung bình – nhỏ** (chi tiết kèm link, cỡ màn hình, cách tái hiện và ảnh chụp bên dưới).

---

## Danh sách lỗi phát hiện

### 1. Chuyển sang tiếng Trung (`中文（简体）`) lần đầu có lúc bị lệch ngôn ngữ giữa thanh trên và nội dung trang
- **Mức độ:** Trung bình
- **Link trang:** https://hoangminh206bh-lab.github.io/DaoViet/index.html?lang=vi
- **Cỡ màn hình:** Laptop `1366×768`
- **Cách làm lại lỗi:**
  1. Mở trang chủ bằng trình duyệt mới (chưa có cache `dich-zh.js`).
  2. Đổi bộ chọn ngôn ngữ `#dv-lang-sel` sang `English`, sau đó đổi tiếp sang `中文（简体）`.
  3. Quan sát ngay sau khi chọn (trên mạng hơi chậm > 800 ms): thanh điều hướng trên cùng đã đổi ngay sang tiếng Trung (`首页 探索 地图 行程 收藏 日记 联系我们`, `圣诞 春节`, `减少动画`), nhưng toàn bộ phần thân hero và tiêu đề tab vẫn giữ tiếng Anh (`Go slowly, look closely.`, `Explore: Da Lat →`) cho đến khi `import('./dich-zh.js')` tải xong (vì `js/app/shell.js` gọi `renderHeader()` đồng bộ rồi mới chờ `loadTexts(lang).then(() => onLangChange())`, và không có kiểm tra hủy nếu khách đổi ngôn ngữ liên tiếp).
- **Ảnh chụp màn hình:** ![Lệch ngôn ngữ header và body khi đổi sang zh](soat-cuoi-antigravity/01-lang-zh-lech-header-body-1366.jpg)

---

### 2. Ô lọc miền và ô tìm kiếm bị cắt cụt chữ trên trang Khám phá (laptop)
- **Mức độ:** Trung bình
- **Link trang:** https://hoangminh206bh-lab.github.io/DaoViet/kham-pha.html?lang=vi
- **Cỡ màn hình:** Laptop `1366×768` và `1280×720`
- **Cách làm lại lỗi:**
  1. Mở trang Khám phá ở cỡ laptop `1366×768` hoặc `1280×720` với ngôn ngữ Tiếng Việt.
  2. Nhìn vào hàng bộ lọc đầu trang:
     - Ô chọn miền (dropdown thứ 2) bị cắt cụt giữa từ thành **`"Tất cả miền: Bắc, Trung, T"`** (mất chữ `"ây, Nam"`).
     - Ô tìm kiếm `#ex-q` ngay bên trái bị cắt cụt chữ gợi ý thành **`"Tìm địa danh, vùng đất (Hà Giang, Hội An, Đà"`**.
- **Ảnh chụp màn hình:** ![Cắt chữ ô lọc và ô tìm kiếm trang Khám phá](soat-cuoi-antigravity/02-kham-pha-cat-chu-bo-loc-1366.jpg)

---

### 3. Ô tìm kiếm trên trang Bản đồ bị cắt cụt chữ gợi ý
- **Mức độ:** Nhỏ
- **Link trang:** https://hoangminh206bh-lab.github.io/DaoViet/ban-do.html?lang=vi
- **Cỡ màn hình:** Laptop `1366×768` và Điện thoại `390×844`
- **Cách làm lại lỗi:**
  1. Mở trang Bản đồ với ngôn ngữ Tiếng Việt.
  2. Nhìn vào ô tìm kiếm `#mp-q` ở cột trái (laptop) hoặc phía trên danh sách (điện thoại): placeholder bị cắt ngay giữa chữ `Đ` thành **`"Tìm địa danh, vùng đất (Hà Giang, Hội An, Đ"`**.
- **Ảnh chụp màn hình:** ![Cắt chữ ô tìm kiếm trang Bản đồ](soat-cuoi-antigravity/03-ban-do-cat-chu-tim-kiem-1366.jpg)

---

### 4. Ô tìm kiếm chính trên Trang chủ (điện thoại) cắt cụt chữ gợi ý giữa từ
- **Mức độ:** Nhỏ
- **Link trang:** https://hoangminh206bh-lab.github.io/DaoViet/index.html?lang=vi (cũng gặp ở `lang=ja`)
- **Cỡ màn hình:** Điện thoại `390×844` và `360×800`
- **Cách làm lại lỗi:**
  1. Mở Trang chủ trên điện thoại cỡ `390×844` hoặc `360×800`.
  2. Nhìn vào ô tìm kiếm `#hero-q` trên ảnh mở đầu: chữ gợi ý bị cắt thành **`"Tìm địa danh, vùng đấ..."`** (ở `390px`) và **`"Tìm địa danh, vùn..."`** (ở `360px`).
- **Ảnh chụp màn hình:** ![Cắt chữ gợi ý ô tìm kiếm trên trang chủ điện thoại](soat-cuoi-antigravity/04-home-mobile-cat-placeholder-390.jpg)

---

### 5. Tiêu đề chính bản tiếng Hàn (`한국어`) bị bẻ đôi giữa từ `자세히`
- **Mức độ:** Nhỏ – Trung bình (dễ thấy nếu giám khảo thử tiếng Hàn)
- **Link trang:** https://hoangminh206bh-lab.github.io/DaoViet/index.html?lang=ko
- **Cỡ màn hình:** Laptop `1366×768`
- **Cách làm lại lỗi:**
  1. Mở Trang chủ trên laptop `1366×768`.
  2. Đổi ngôn ngữ sang `한국어`.
  3. Nhìn vào tiêu đề lớn `h1`: từ `자세히` ("kỹ") bị cắt làm đôi qua hai dòng thành **`"천천히 걷고, 자"`** / **`"세히 보세요."`** (do chưa có `word-break: keep-all` cho ngôn ngữ `ko`).
- **Ảnh chụp màn hình:** ![Ngắt dòng giữa từ tiếng Hàn ở h1](soat-cuoi-antigravity/05-home-ko-gay-tu-h1-1366.jpg)

---

### 6. Thanh hành động dính trên trang chi tiết địa danh bị rớt 3–4 dòng khi tên vùng dài (điện thoại)
- **Mức độ:** Nhỏ
- **Link trang:** https://hoangminh206bh-lab.github.io/DaoViet/dia-danh.html?id=nha-cong-tu-bac-lieu&lang=vi
- **Cỡ màn hình:** Điện thoại `390×844` và `360×800`
- **Cách làm lại lỗi:**
  1. Mở trang chi tiết Nhà Công tử Bạc Liêu (thuộc vùng `Sóc Trăng – Bạc Liêu`) ở cỡ điện thoại `360×800` hoặc `390×844`.
  2. Nhìn vào thanh màu kem ngay dưới ảnh đầu trang: tên vùng quay lại bên trái bị ép hẹp nên rớt xuống 3 dòng (`390px`) đến 4 dòng (`Sóc / Trăng / – Bạc / Liêu` ở `360px`), làm thanh cao và hơi chật so với nút `Thêm vào lịch trình`.
- **Ảnh chụp màn hình:** ![Thanh hành động dính rớt 4 dòng ở 360px](soat-cuoi-antigravity/06-dia-danh-mobile-thanh-dinh-4-dong-360.jpg)

---

## Ghi nhận thêm về trải nghiệm (không phải lỗi hỏng chức năng)

1. **Thanh chuyển chương ở đáy trang vùng đất trên điện thoại (`390×844`):** Tại `vung-dat.html?r=soc-trang-bac-lieu&lang=vi`, mục `02 Cánh đồng điện gió B` bị cắt ngang ở mép phải và không có dấu hiệu mờ/mũi tên báo cuộn ngang nên khách dùng điện thoại dễ không nhận ra còn mục `03 Nhà Công tử Bạc Liêu` khi vuốt sang phải.
   - Ảnh tham khảo: ![Thanh chương trang vùng trên điện thoại](soat-cuoi-antigravity/07-vung-dat-mobile-thanh-chuong-390.jpg)
2. **Hai nút `Noel` và `Tết` trên laptop `1280×720`:** Do breakpoint hiện chữ đặt ở `1340px`, trên màn hình laptop `1280px` hai nút trên thanh điều hướng chỉ hiện biểu tượng cây thông và bông mai (ẩn chữ `"Noel"` / `"Tết"`). Bấm vẫn ăn bình thường và vẫn có tooltip khi rê chuột, nhưng khách mới có thể không nhận ra ngay là nút đổi giao diện mùa lễ.
   - Ảnh tham khảo: ![Nút Noel Tết chỉ còn icon ở 1280px](soat-cuoi-antigravity/08-laptop-1280-nut-noel-tet-khong-chu.jpg)

---

## Những mục đã kiểm tra đạt tốt

- **Trang chủ + Hai nút `Noel` và `Tết`:** Trên cả laptop (`1366px`, `1280px`) và điện thoại (`390px`, `360px`, bấm từ thanh trên/hero và trong menu điện thoại), đổi qua lại giữa Noel, Tết và Tắt đều hoạt động mượt, không làm tràn ngang hay che chữ.
- **Nút `Toàn ảnh`:** Hoạt động tốt trên cả trang chi tiết (`#dt-fit`) lẫn trang vùng đất (`#st-fit`) ở cả laptop và điện thoại; ảnh hiện trọn khung trên nền mờ, bấm lại để tắt gọn gàng.
- **Nút `Tìm kiếm`:** Mở hộp tìm kiếm đẹp trên cả laptop và điện thoại; gõ không dấu `"bac lieu"` trả ngay vùng `Sóc Trăng – Bạc Liêu` và đủ 3 địa danh (`Cánh đồng điện gió Bạc Liêu`, `Nhà Công tử Bạc Liêu`, `Chùa Dơi`).
- **Khám phá — Lọc Miền Tây:** Lọc ra đúng `30 địa danh` thuộc `7 vùng` (bao gồm 4 vùng mới: Sa Đéc – Đồng Tháp, Cà Mau, Hà Tiên, Sóc Trăng – Bạc Liêu); đã cuộn kiểm tra toàn bộ `30/30` ảnh, không có ảnh vỡ hay cắt méo.
- **Bản đồ:** Hiện rõ nhãn **`★ Quần đảo Hoàng Sa (Việt Nam)`**, **`★ Quần đảo Trường Sa (Việt Nam)`**, **`BIỂN ĐÔNG`**; lọc Miền Tây hiển thị `22/30` điểm có tọa độ xác minh và mở popup tốt.
- **Chuyến đi, Yêu thích, Nhật ký, Liên hệ:** Bấm `Dùng mẫu này` nạp lịch trình 3 ngày + bản đồ lộ trình theo ngày; bấm tim Yêu thích cập nhật ngay badge trên header; Nhật ký lưu ghi chép thực tế và nút in ghi đúng `In nhật ký`; trang Liên hệ bố cục gọn trên cả laptop và điện thoại (không bấm gửi mail).
- **Đa ngôn ngữ (5 thứ tiếng) & giữ ngôn ngữ sau `F5`:** Đổi qua lại đủ 5 ngôn ngữ cập nhật đúng `?lang=` trên URL và giữ nguyên ngôn ngữ sau khi bấm `F5`; các vùng/địa danh Miền Tây mới đều đã có tên bản địa hóa cho cả 5 ngôn ngữ.
