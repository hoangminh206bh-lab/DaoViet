# Dạo Việt — Đi chậm, nhìn kỹ từng vùng đất

Website giới thiệu các vùng đất Việt Nam qua trang tổng quan, trang chi tiết và tour 3D.
Hiện có hai vùng đất: **Đà Lạt** (15 địa danh, 4 nhóm) và **Vũng Tàu** (8 địa danh, 3 nhóm).
Tổng cộng 23 địa danh. Hà Giang chưa mở.

Website là trang tĩnh HTML/CSS/JavaScript thuần, không có bước đóng gói. Các trang chi tiết
được sinh từ dữ liệu bằng script; khi đổi dữ liệu cần chạy lại script (xem bên dưới).

## Cấu trúc

```
index.html               Trang chủ Dạo Việt
dalat.html               Tổng quan Đà Lạt (nhóm và thẻ địa danh)
vung-tau.html            Tổng quan Vũng Tàu
diadanh.html             Khung trang chi tiết dùng chung (đọc ID từ URL)
dia-danh/dalat/*.html    15 trang chi tiết Đà Lạt (sinh tự động)
dia-danh/vung-tau/*.html 8 trang chi tiết Vũng Tàu (sinh tự động)
dalat-3d.html            Tour 3D Đà Lạt (15 điểm)
vung-tau-3d.html         Tour 3D Vũng Tàu (8 điểm)
vung-tau-diem-den.html   Trang điểm đến Vũng Tàu
lienhe.html              Liên hệ (form gửi qua dịch vụ bên thứ ba)
lienhe-thanhcong.html    Trang cảm ơn sau khi gửi

data/dalat.js            Dữ liệu 15 địa danh Đà Lạt, ảnh và ghi công
data/vung-tau.js         Dữ liệu 8 địa danh Vũng Tàu (VUNG_TAU_DATA), ảnh và nguồn
js/                      Logic giao diện, tour 3D (main.js, dalat-tour.js), trang tổng quan
css/                     Giao diện: brand, typography, navigation, experience, vung-tau, diadanh, style
libs/three.min.js        Three.js bản local (chạy không cần mạng)
images/                  Ảnh WebP đã tối ưu, nền 3D, ảnh chính/phụ, ảnh Vũng Tàu
scripts/                 Script sinh trang và kiểm tra dữ liệu
robots.txt, sitemap.xml  Cấu hình tìm kiếm
docs/                    Hồ sơ bàn giao (xem mục Hồ sơ)
```

## Chạy cục bộ

```bash
python3 -m http.server 8000
```

Mở <http://localhost:8000>. Cần chạy qua máy chủ, không mở bằng `file://`,
vì tour 3D và dữ liệu được tải bằng JavaScript.

## Kiểm tra và sinh trang

```bash
node scripts/check-vung-tau-data.js       # kiểm dữ liệu Vũng Tàu (8 địa danh, nguồn, ghi công)
node scripts/check-destinations-count.cjs # đếm 23 địa danh và nhóm từ dữ liệu thật
node scripts/build-destinations.cjs       # sinh lại 23 trang chi tiết sau khi đổi dữ liệu
```

Sau khi sửa `data/*.js`, chạy `build-destinations.cjs` rồi kiểm tra lại hai script kiểm dữ liệu.

## Ảnh và ghi công

- Mỗi ảnh có tác giả, nguồn, giấy phép và điều kiện chỉnh sửa trong dữ liệu; trang chi tiết và
  chân trang chỉ hiện nguồn của ảnh dùng trên trang đó.
- Ảnh tìm thấy trên Google hoặc mạng xã hội không được dùng nếu chưa xác định được giấy phép.
- Trường `useContext` trong dữ liệu Vũng Tàu là quy định nội bộ của Dạo Việt về phạm vi sử dụng,
  không phải điều kiện của giấy phép ảnh.
- Quyền tác giả của công trình kiến trúc và tác phẩm tạo hình xuất hiện trong ảnh được ghi chú riêng.

## Hồ sơ

`docs/handover/`, `images/originals/` và `images/source-attributions/` là hồ sơ bàn giao nội bộ (báo cáo, bảng nguồn và giấy phép, ảnh gốc, bằng chứng ghi công).
Các thư mục này vẫn nằm trong repo vì chủ dự án chưa có bản lưu riêng để truy cập; kế hoạch chuyển sang kho lưu trữ riêng được ghi trong báo cáo bàn giao.

## Đã gỡ khỏi phiên bản hiện tại

Các tệp sau không còn được trang nào tham chiếu và đã được gỡ khỏi phiên bản hiện tại:
bản sao ảnh và CSS/JS ở thư mục gốc (`main.js`, `style.css`, `brand.css`, `home.css`, `home.js`,
`dao-viet.js`, `three.min.js`), thư mục `UPLOAD/`, các thư mục ảnh cũ `images/sub/` và `images/tex/`, cùng các ảnh trùng hoặc không dùng ở thư mục gốc và `images/`.
Lịch sử vẫn còn trong Git; tag `backup-main-7fb9842-dot-h` giữ bản trước khi dọn.

## Giấy phép

Mã nguồn do Hoàng Văn Minh thực hiện. Ảnh theo giấy phép ghi trên từng ảnh và trong chân trang
của từng trang.
