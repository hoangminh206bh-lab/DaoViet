# Đợt 12 · Nguồn ảnh cho ba địa danh mới (18/12/2026)

**Trạng thái:** nội dung, toạ độ (nơi có), bản dịch năm ngôn ngữ và **đường dẫn ảnh gốc** của cả
ba địa danh đã tích hợp. Không có tệp ảnh nào được sao chép vào repo, vì chưa nguồn nào xác nhận
quyền đăng lại.

| Địa danh | Vùng | Nguồn ảnh gốc | Cơ chế trong repo |
|---|---|---|---|
| Chợ Xóm Lưới | Vũng Tàu | [Cổng du lịch TP. Hồ Chí Minh](https://hello.hochiminhcity.gov.vn/vi/discover/cho-hai-san-xom-luoi) (ảnh thực địa của cổng thông tin thành phố) | `photoReferenceId: hcm_cho_xom_luoi` |
| Sun World Vũng Tàu Aqua Adventure | Vũng Tàu | [Bài công bố của Sun Group](https://sungroup.com.vn/tin-tuc/cong-vien-dat-ky-luc-the-gioi-cua-sun-group-chinh-thuc-khai-truong-tai-vung-tau-9751) (đơn vị vận hành) | `photoReferenceId: sungroup_khai_truong_2026` |
| Bảo tàng Trà Long Đỉnh | Đà Lạt | [Trang chính thức của bảo tàng](https://baotang.longdinhtea.com/) (đơn vị vận hành) | `photoReference` trong `data/dalat.js` |

## Cơ chế hiển thị

- Trang chi tiết in dòng **“Xem ảnh tại nguồn: …”** trỏ thẳng tới bài ảnh gốc, mở tab mới, có
  `rel="noopener noreferrer"`. Nhãn và tiêu đề là hai nút văn bản riêng nên bộ dịch năm ngôn ngữ
  đổi được cả hai (`data/i18n-pages.js`, `data/place-content.js`).
- Khi địa danh chưa có tệp ảnh, trang **không dựng thẻ `<img>`** (không ảnh vỡ, không `src` rỗng);
  thẻ trong danh mục và thẻ gợi ý cá nhân hoá hiển thị liên kết “Xem ảnh tại nguồn ↗”.
- `scripts/check-personalization-data.cjs` và `scripts/test-personalization.cjs` bắt buộc ba ID này
  có `photoReference`/`photoReferenceId` hợp lệ (https, có tiêu đề, có nhà xuất bản) thay cho tệp.
- `scripts/qa-dot12-new-places-browser.cjs` chạy trong CI: mở ba trang chi tiết ở năm ngôn ngữ và
  bốn bề rộng, kiểm dòng dẫn ảnh gốc đã dịch, không có `<img>` rỗng, không tràn ngang.

## Nếu sau này có quyền đăng lại

1. Xin xác nhận bằng văn bản từ đơn vị vận hành/cổng thông tin (email hoặc điều khoản sử dụng).
2. Lưu bản gốc vào `images/originals/`, cắt một tỉ lệ ngang, xuất WebP vào `images/` và ghi
   `author`, `sourceUrl`, `license`, `licenseUrl`, `modification` đúng như ảnh CC BY hiện có.
3. Thay `photoReference(Id)` bằng `media[]` (`role: primary`, `rightsStatus: approved`) hoặc
   `image`/`imageCredit` với Đà Lạt, rồi chạy lại `node scripts/build-destinations.cjs` và
   `node scripts/check-image-licenses.cjs`.

## Ngoài phạm vi

- Không dùng ảnh Google Maps, OTA (Klook, Traveloka, Tiqets, Pelago…) hoặc ảnh trong `image-search/`.
- Không chờ khung hình video CC BY như bản kế hoạch 18/12 trước đó; yêu cầu đó đã được chủ dự án
  bỏ ngày 21/12 để ưu tiên tiến độ sản phẩm.
