# Rà soát ba điểm Giai đoạn 1 còn treo (20/12/2026)

Ba việc dưới đây được nêu trong báo cáo Giai đoạn 1 nhưng chưa có kết luận. Giai đoạn này chốt
từng việc, **không làm lại phần đã đạt** (kiến trúc, sitemap, 404, manifest, QA…).

## 1. `<h1>` cho `diadanh.html` — đã sửa

Trước: `diadanh.html` không có `<h1>` nào ở HTML tĩnh; tiêu đề chỉ xuất hiện sau khi JS dựng trang.
Hệ quả: người đọc không chạy JS (hoặc trình đọc màn hình đọc trước khi JS chạy) gặp trang không có
tiêu đề cấp 1.

Sau: khối dự phòng tĩnh có `h1` “Thông tin địa danh Đà Lạt” + một câu dẫn + nhãn vùng. Khi JS chạy,
`js/diadanh.js` thay toàn bộ `main` bằng nội dung thật (một `h1` duy nhất), nên **không bao giờ có
hai `h1`**. `vung-tau-diem-den.html` cũng được điền chữ dự phòng cho `#detail-title` thay vì để rỗng.

Chống tái phát: `scripts/build-destinations.cjs` đổi mẫu dò khối dự phòng từ
`<!-- static-intro -->\s*<noscript>` sang `<!-- static-intro -->[\s\S]*?</noscript>` để vẫn thay được
khối có `h1` bên trong; 26 trang chi tiết sinh lại vẫn đúng.

## 2. `international.html` không nạp `js/i18n.js` — giữ nguyên, có lý do

Quyết định: **không nạp** `js/i18n.js` cho trang quốc tế.

- Trang quốc tế dùng bộ từ điển riêng `data/international-guide.js` (`DV_INTERNATIONAL.ui`) và bộ
  render riêng `js/international-guide.js`; ngôn ngữ mặc định là `en`, có `select` riêng.
- `js/i18n.js` được viết để dịch **nguyên văn trang tiếng Việt** sang 4 ngôn ngữ, dựa trên việc quét
  text node và khôi phục bản gốc. Nạp thêm vào trang quốc tế sẽ có hai bộ cùng ghi vào cùng cây DOM,
  dễ tạo vòng thay chữ và làm sai thứ tự khôi phục — đúng loại lỗi đã gặp ở Giai đoạn 1 (`"X": "X"`).
- Hai bộ dùng chung một khoá ngôn ngữ (`dao-viet.language`), nên lựa chọn ngôn ngữ vẫn liền mạch khi
  người đọc đi từ trang quốc tế sang trang khác. Điều này đã được kiểm tra trong `qa-site-browser`.

Chống tái phát: `scripts/check-page-meta.cjs` **cố ý** bỏ qua `international.html` và `404.html` khi
kiểm gói script dịch, và ghi chú ngay trong mã nguồn là bỏ qua có chủ đích — để lần sinh trang sau
không ai “sửa” nhầm.

## 3. Bốn từ điển dịch rời rạc — thêm một cửa truy xuất chung

Hiện trạng: `data/i18n-strings.js` (nhãn ngắn), `data/i18n-pages.js` (chuỗi theo trang, tên nhóm, số
đếm), `data/place-content.js` (bài dài theo địa danh), `data/international-guide.js` (bản rút gọn
quốc tế). Không tệp nào biết tệp khác, nên trang chi tiết **không dịch được** những chuỗi nằm ở
`i18n-pages.js` (ví dụ tên nhóm) dù chuỗi đó đã có bản dịch.

Đã làm: thêm `js/i18n-registry.js` (khoảng 110 dòng, không chứa bản dịch) mở ra
`window.DV_TRANSLATIONS` với `lookup(text, placeId)`, `merged(placeId)`, `lang()`, `coverage()`.
Thứ tự ưu tiên: bản dịch riêng của địa danh → `i18n-pages` → `i18n-strings`; `vi` trả `null` để giữ
nguyên gốc. `js/place-content.js` dùng registry khi có mặt (nếu không có thì chạy y như trước), nên
**bốn từ điển giữ nguyên định dạng, không tệp nào bị viết lại**.

Nạp ở 34 tài liệu (5 khung trang + 26 trang chi tiết + trang quốc tế không đổi): `<script>` đặt sau
các tệp `data/*` và **trước** `js/place-content.js`.
`scripts/check-page-meta.cjs` thêm `js/i18n-registry.js` vào gói bắt buộc và kiểm thứ tự nạp, để lần
sinh trang sau không làm mất.

## 4. Việc khác đã chốt trong cùng lượt

- Nới số đếm 15/8/23 → 17/9/26 ở 9 script kiểm tra, 4 trang HTML và 5 ngôn ngữ trong `data/i18n-pages.js`.
- `scripts/qa-site-browser.cjs` kiểm thêm 2 trang động mới và số đếm 26.
- `scripts/test-favorites-integration.cjs` bỏ ghim mã cache `?v=…` (chỉ cần kiểm có nạp đúng tệp), để
  lần đổi cache sau không làm đỏ kiểm thử vì lý do không liên quan hành vi.
