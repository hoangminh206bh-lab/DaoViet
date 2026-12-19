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
| 3 | xuanhuong | Đà Lạt | ⬜ |
| 4 | lamvien | Đà Lạt | ⬜ |
| 5 | langbiang | Đà Lạt | ⬜ |
| 6 | caudat | Đà Lạt | ⬜ |
| 7 | dinh | Đà Lạt | ⬜ |
| 8 | datanla | Đà Lạt | ⬜ |
| 9 | thunglungtinhyeu | Đà Lạt | ⬜ |
| 10 | tuyenlam | Đà Lạt | ⬜ |
| 11 | vuonhoa | Đà Lạt | ⬜ |
| 12 | nhathotho | Đà Lạt | ⬜ |
| 13 | linhphuoc | Đà Lạt | ⬜ |
| 14 | domainemarie | Đà Lạt | ⬜ |
| 15 | chodem | Đà Lạt | ⬜ |
| 16 | bach-dinh | Vũng Tàu | ⬜ |
| 17 | bai-sau | Vũng Tàu | ⬜ |
| 18 | bai-truoc | Vũng Tàu | ⬜ |
| 19 | dinh-than-thang-tam | Vũng Tàu | ⬜ |
| 20 | hai-dang-vung-tau | Vũng Tàu | ⬜ |
| 21 | mui-nghinh-phong | Vũng Tàu | ⬜ |
| 22 | thap-quang-truong-tam-thang | Vũng Tàu | ⬜ |
| 23 | tuong-chua-kito-vua | Vũng Tàu | ⬜ |

Địa danh chưa có bản dịch đầy đủ vẫn hiển thị khối tóm tắt biên tập (tên + mô tả + mẹo) và ghi chú
"phần nội dung dài bên dưới là bản gốc tiếng Việt" — không có chỗ nào giả vờ đã dịch.

## Quy trình thêm một địa danh

1. `node /tmp/extract.cjs <id>` (hoặc đọc trực tiếp `data/dalat.js` / `data/vung-tau.js`).
2. Dịch đủ các trường, giữ nguyên số liệu, tên riêng, giờ mở cửa, khoảng cách.
3. Ghi vào `data/place-content.js` theo đúng khoá là câu tiếng Việt gốc.
4. Kiểm tra: mở `dia-danh/<vùng>/<id>.html?lang=ja` — không còn câu tiếng Việt nào trong
   phần thân bài, và chuyển về `vi` phải khôi phục nguyên bản.
