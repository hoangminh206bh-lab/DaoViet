# Bản dịch nội dung dài — 23 trang địa danh

Cơ chế: `data/place-content.js` giữ bản dịch dạng **câu tiếng Việt → bản dịch**, theo từng
địa danh và từng ngôn ngữ. `js/place-content.js` thay chữ trong trang đã render (dùng được cho
cả bộ render Đà Lạt lẫn Vũng Tàu) và **trả lại nguyên bản** khi người đọc quay về tiếng Việt.
Khi một địa danh đã có bản dịch đầy đủ, khối "Bản dịch biên tập" ngắn ở đầu trang tự ẩn đi để
không lặp nội dung (`js/detail-i18n.js`).

Mỗi địa danh cần dịch: câu dẫn (lead), các dòng "Thông tin nhanh", ghi chú trải nghiệm,
thông tin tham quan, toàn bộ tiêu đề + đoạn văn của các mục nội dung, chú thích và alt của
ảnh chính/phụ. Tên địa danh, tên tác giả ảnh, giấy phép và URL giữ nguyên.

## Tiến độ

| # | Địa danh | Vùng | Trạng thái |
|---|---|---|---|
| 1 | ga | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 2 | truclam | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 3 | xuanhuong | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 4 | lamvien | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 5 | langbiang | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 6 | caudat | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 7 | dinh | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 8 | datanla | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 9 | thunglungtinhyeu | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 10 | tuyenlam | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 11 | vuonhoa | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 12 | nhathotho | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 13 | linhphuoc | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 14 | domainemarie | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 15 | chodem | Đà Lạt | ✅ en · zh-Hans · ko · ja |
| 16 | bach-dinh | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 17 | bai-sau | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 18 | bai-truoc | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 19 | dinh-than-thang-tam | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 20 | hai-dang-vung-tau | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 21 | mui-nghinh-phong | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 22 | thap-quang-truong-tam-thang | Vũng Tàu | ✅ en · zh-Hans · ko · ja |
| 23 | tuong-chua-kito-vua | Vũng Tàu | ✅ en · zh-Hans · ko · ja |

Không còn địa danh nào ở trạng thái chưa dịch. Cơ chế cũ (khối tóm tắt biên tập + ghi chú
"phần nội dung dài bên dưới là bản gốc tiếng Việt") vẫn giữ trong mã để phòng trường hợp dữ liệu
chi tiết thiếu bản dịch, nhưng hiện không địa danh nào dùng tới.

## Trạng thái 21/12/2026 — đủ 23/23

- `data/place-content.js`: **23/23 địa danh**, mỗi địa danh **280 câu/ngôn ngữ**
  (en · ja · ko · zh-Hans) — tổng 25.760 cặp câu.
- Khoá là **nguyên văn câu tiếng Việt** trong `data/dalat.js` / `data/vung-tau.js`;
  tên riêng, giấy phép, URL, giờ mở cửa, giá, khoảng cách giữ nguyên số liệu.
- `js/place-content.js` dịch theo từng **text node** (không đụng cấu trúc HTML), dịch cả
  `alt` / `title` / `aria-label`, và **trả lại nguyên bản** khi quay về tiếng Việt.
- Trang chủ và trang vùng không nạp dữ liệu chi tiết, nên tên địa danh lấy từ
  `data/international-guide.js` (`places[id].vi[0]` cho tiếng Việt, `places[id][lang][0]` cho
  ngôn ngữ khác). Tên trong câu dẫn kiểu `"Tên · Ảnh tư liệu 2026"` dịch qua bảng `prefixNames`.
- Danh sách do JavaScript render sau khi trang tải xong được dịch nhờ `MutationObserver`
  + cờ `appliedLang` (chỉ áp lại khi ngôn ngữ thật sự đổi).

### Lỗi đã sửa: trang treo khi `?lang=en`

Triệu chứng: mọi trang có `?lang=en` không phản hồi (Playwright timeout), bỏ `js/i18n.js` thì
tải trong 185 ms. Nguyên nhân: `MutationObserver` + `translateText()` gán lại `nodeValue` **đúng
bằng chuỗi cũ** khi bản dịch trùng nguyên văn (khoá tự dịch như `"Bạch Dinh": "Bạch Dinh"`) →
sinh mutation mới → observer chạy lại vô hạn. Cách sửa hai lớp:

1. `js/i18n.js`: nếu `lead + bản dịch + tail === raw` thì `return` (không ghi lại DOM).
2. Bỏ hai khoá tự dịch `Bạch Dinh`, `Tam Thắng` khỏi `data/i18n-pages.js`.

Quy ước: **không** tạo mục từ điển `"X": "X"`. Hai mục còn lại trùng nguyên văn trong bản `en`
(`Email`, `DẠO VIỆT · HIGHLANDS`) là chuỗi tiếng Anh vốn có, và đã được lớp bảo vệ ở trên chặn.

## Quy trình thêm một địa danh

1. `node /tmp/extract.cjs <id>` (hoặc đọc trực tiếp `data/dalat.js` / `data/vung-tau.js`).
2. Dịch đủ các trường, giữ nguyên số liệu, tên riêng, giờ mở cửa, khoảng cách.
3. Ghi vào `data/place-content.js` theo đúng khoá là câu tiếng Việt gốc.
4. Kiểm tra: mở `dia-danh/<vùng>/<id>.html?lang=ja` — không còn câu tiếng Việt nào trong
   phần thân bài, và chuyển về `vi` phải khôi phục nguyên bản.
