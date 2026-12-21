# Dạo Việt — Đi chậm, nhìn kỹ từng vùng đất

Website giới thiệu các vùng đất Việt Nam qua trang tổng quan, trang chi tiết và tour 3D.
Hiện có hai vùng đất: **Đà Lạt** (23 địa danh, 4 nhóm) và **Vũng Tàu** (16 địa danh, 5 nhóm).
Tổng cộng 39 địa danh; 15 điểm trong tour 3D Đà Lạt và 11 điểm trên bản đồ ảnh Vũng Tàu giữ nguyên. Hà Giang chưa mở.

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
vung-tau-3d.html         Tour 3D Vũng Tàu (8 điểm; đường dẫn trực tiếp, không còn CTA điều hướng chính)
prototype-vung-tau-photo-map/  Bản thử Panorama V6 (noindex): một không gian, 9 neo, vuốt/mũi tên đổi điểm
vung-tau-diem-den.html   Trang điểm đến Vũng Tàu
lap-ke-hoach.html        Lập lịch trình, nhập yêu thích và dự chi (lưu cục bộ)
prototype-trip-planner/  Mã planner, CSS và tài liệu QA
lienhe.html              Liên hệ (gửi trực tiếp qua EmailJS Browser SDK)
lienhe-thanhcong.html    Thông tin trạng thái (biểu mẫu hiện xác nhận ngay trên trang)

data/dalat.js            Dữ liệu 15 địa danh Đà Lạt, ảnh và ghi công
data/vung-tau.js         Dữ liệu 8 địa danh Vũng Tàu (VUNG_TAU_DATA), ảnh và nguồn
js/                      Logic giao diện, tour 3D, trang tổng quan và catalog/gợi ý trang chủ
css/                     Giao diện: brand, typography, navigation, experience, personalization, vung-tau, diadanh, style
libs/                    Three.js và Leaflet bản local (planner không tải thư viện từ CDN)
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
node scripts/check-vung-tau-data.js       # kiểm dữ liệu Vũng Tàu (16 địa danh, nguồn, ghi công)
node scripts/check-destinations-count.cjs # đếm 39 địa danh và nhóm từ dữ liệu thật
node scripts/check-personalization-data.cjs # kiểm 39 lý do, ảnh và bảy ID sở thích chung
node scripts/test-personalization.cjs    # oracle 189 tổ hợp + kiểm lưu trạng thái cục bộ
node scripts/test-personalization-history.cjs # Back/Forward, reload, menu mobile, yêu thích và focus theo từng entry
node scripts/test-home-region-fallback.cjs # JS tắt + chặn riêng từng tệp dữ liệu vùng đất
node scripts/test-favorites-integration.cjs # đồng bộ yêu thích, dữ liệu cũ, storage bị chặn, 23 URL SEO
node scripts/test-personal-card-layout.cjs # hồi quy flex card, nút wrap và cache CSS
node scripts/check-trip-planner-integration.cjs # entry lập kế hoạch, handoff, 23 trang chi tiết và Pages
node scripts/build-destinations.cjs       # sinh 23 trang chi tiết, entry planner và sitemap
node scripts/test-panorama-v6-source.cjs  # hồ sơ Panorama V6: checksum, một không gian, 9 neo, 5 ngôn ngữ
DV_BASE_URL=http://127.0.0.1:4189/ node scripts/test-personalization-i18n-browser.cjs # bấm chọn sở thích → Xem gợi ý, kiểm chuỗi sinh động ở 5 ngôn ngữ, khôi phục localStorage và nút Bản đồ ảnh
```

Sau khi sửa `data/*.js`, chạy `build-destinations.cjs` rồi kiểm tra lại hai script kiểm dữ liệu.

### Gợi ý theo sở thích

`js/personalization-core.js` xếp hạng 39 địa danh theo số sở thích khớp (phép OR, giữ nguyên thứ tự dữ liệu khi bằng điểm).
Khi chọn **từ hai sở thích trở lên**, `groupByMatchTier` tách kết quả thành hai tầng — khớp đủ mọi sở thích đã chọn và khớp một phần —
và trang chủ hiện tầng khớp đủ trước, tầng khớp một phần sau (8 thẻ đầu, nút "Xem thêm" mở dần, `aria-expanded` theo trạng thái).
Kết quả sau khi bấm **Xem gợi ý** là nội dung do JavaScript sinh ra, nên mọi câu ở đó
("N địa danh có ít nhất một sở thích được chọn…", "Sở thích khớp (n)", "Ảnh:", mô tả từng địa danh)
đều phải có bản dịch trong `data/i18n-pages.js` hoặc `data/place-content.js`;
`js/i18n.js` tra thêm từ điển theo địa danh và dịch từng phần của cụm "Tên · Vùng" để nhãn aria-label cũng đổi ngôn ngữ.
Chọn một sở thích hoặc chỉ có kết quả ở một tầng thì lưới giữ phẳng như trước; ID địa danh và thứ tự trong mỗi tầng không đổi.

### Kiểm thử trình duyệt

Ba script dưới đây cần Playwright và một Chromium cài **ngoài** repository (không thêm dependency vào dự án).
Chạy server tĩnh ở cổng 4189 rồi trỏ biến môi trường vào đúng bản chạy:

```bash
python3 -m http.server 4189 --bind 127.0.0.1 &
DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/duong/dan/chromium node scripts/qa-dalat-3d-browser.cjs
DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/duong/dan/chromium node scripts/qa-site-browser.cjs
DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=/duong/dan/chromium node scripts/qa-coastal-browser.cjs
```

`qa-panorama-v6-browser.cjs` kiểm tra bản thử Panorama V6 (một không gian, 9 neo) ở 320/390/430/1366: vuốt và
mũi tên đổi điểm, pinch/pan không đổi điểm, hover, 5 ngôn ngữ, khôi phục góc nhìn;
vì ảnh nguồn chưa được phép phát hành, script chèn một ảnh 4000 × 2000 cùng khung qua route interception và không
ghi tệp ảnh nào vào repo. Chi tiết bàn giao xem `docs/handover/PanoramaV6-TiepNhan-20261220.md`.

`qa-dalat-3d-browser.cjs` kiểm tra tour 3D (15 địa danh, chấm/`aria-current`/bộ chọn, bấm chấm, cuộn tay, phím mũi tên, vuốt cảm ứng, reduced-motion, WebGL và nhánh không WebGL, tắt JavaScript, bốn nhóm, sáu kích thước màn hình). `qa-site-browser.cjs` mở toàn bộ 46 URL trong sitemap ở desktop và mobile, kiểm tra lỗi JavaScript, 404 nội bộ, tràn ngang, planner 39 địa danh, handoff và luồng yêu thích. `qa-detail-i18n-browser.cjs` mở trang chi tiết Cà phê Tùng ở cả năm ngôn ngữ và hai bề rộng, kiểm tra bản dịch tên, dòng dẫn, ba dòng thông tin nhanh, nội dung mục, chú thích ảnh và gợi ý trải nghiệm; khối “Nguồn ảnh & giấy phép” phải ghi Diane Selwyn, CC BY-SA 3.0 kèm liên kết nguồn và liên kết giấy phép; câu gốc tiếng Việt không được lọt vào bản dịch. `qa-bai-truoc-ghe-ve-browser.cjs` kiểm gợi ý “Buổi sớm nhìn ghe về” ở Bãi Trước bằng trình duyệt: 5 ngôn ngữ × 2 bề rộng, trích dẫn nguồn SGGP, ảnh chính không đổi, không thêm ảnh và không còn câu tiếng Việt trên bản dịch. Kết quả kiểm thử tĩnh không thay thế các script này.

## Biểu mẫu liên hệ

`lienhe.html` dùng EmailJS Browser SDK chính thức, bản 5.0.3 được lưu cục bộ ở `libs/emailjs-browser-5.0.3.min.js` (giấy phép BSD-3-Clause đi kèm). Mã gửi chỉ truyền các biến template `name`, `email`, `title`, `message`; chỉ dùng public key, không có private key. Biểu mẫu kiểm tra dữ liệu, dùng honeypot và giới hạn tốc độ của SDK, khóa gửi đồng thời và không tự động thử lại. Cơ chế phía trình duyệt chỉ giảm spam cơ bản; hãy giới hạn origin được phép trong EmailJS Dashboard. Thông báo từ EmailJS không thay thế việc xác nhận thư đến hộp thư Gmail.

## Ảnh và ghi công

- Mỗi ảnh có tác giả, nguồn, giấy phép và điều kiện chỉnh sửa trong dữ liệu; trang chi tiết và
  chân trang chỉ hiện nguồn của ảnh dùng trên trang đó.
- Ảnh tìm thấy trên Google hoặc mạng xã hội không được dùng nếu chưa xác định được giấy phép.
- Trường `useContext` trong dữ liệu Vũng Tàu là quy định nội bộ của Dạo Việt về phạm vi sử dụng,
  không phải điều kiện của giấy phép ảnh.
- Quyền tác giả của công trình kiến trúc và tác phẩm tạo hình xuất hiện trong ảnh được ghi chú riêng.
- Địa danh chưa xác nhận được quyền đăng lại ảnh thì **không sao chép tệp vào repo**: dữ liệu dùng
  `photoReference` (Đà Lạt) hoặc `photoReferenceId` (Vũng Tàu) trỏ tới đúng bài ảnh gốc, trang chi tiết
  in dòng “Xem ảnh tại nguồn” và không dựng thẻ `<img>` rỗng. Ba địa danh đợt 12 đang ở trạng thái này
  (Chợ Xóm Lưới, Aqua Adventure, Bảo tàng Trà Long Đỉnh).
- Ảnh trong `image-search/` chỉ là bản thử cục bộ (phần lớn từ OTA/trang tin) — thư mục này bị
  `.gitignore` chặn, không commit và không đăng.

## Hồ sơ

`docs/handover/`, `images/originals/` và `images/source-attributions/` là hồ sơ bàn giao nội bộ (báo cáo, bảng nguồn và giấy phép, ảnh gốc, bằng chứng ghi công).
Các thư mục này vẫn nằm trong repo vì chủ dự án chưa có bản lưu riêng để truy cập; kế hoạch chuyển sang kho lưu trữ riêng được ghi trong báo cáo bàn giao.

## Dung lượng

- Tệp Git theo dõi: 172 tệp, khoảng 77,8 MB (`images/` 47,6 MB, `docs/` 29,1 MB, `libs/` 0,6 MB, phần còn lại dưới 1 MB).
- Tài nguyên tải xuống theo trang (đo cục bộ, không tính cache): trang chủ khoảng 1,9 MB; tổng quan Đà Lạt khoảng 3,7 MB; tổng quan Vũng Tàu khoảng 2,3 MB; tour 3D Đà Lạt khoảng 7,3 MB; tour 3D Vũng Tàu khoảng 0,4 MB; trang chi tiết khoảng 0,5–0,7 MB.
- Bản sao lưu cục bộ không nằm trong repo và không được tính ở đây.

## Giấy phép

Mã nguồn do Hoàng Văn Minh thực hiện. Ảnh theo giấy phép ghi trên từng ảnh và trong chân trang
của từng trang.

### Kiểm tra bộ tệp phát hành Pages

Chạy `node scripts/build-destinations.cjs`, sau đó chạy `python3 scripts/stage-pages.py`.
Để kiểm thử đúng tập tệp phục vụ web, truyền thêm một thư mục mới **bên ngoài** checkout, chẳng hạn
`python3 scripts/stage-pages.py /tmp/daoviet-release/DaoViet`. Lệnh không thay đổi cấu hình GitHub hay triển khai.
Giữ `lap-ke-hoach.html` và các tệp JS/CSS nó dùng trong `prototype-trip-planner/`;
trang prototype, fixture và ảnh QA không cần đưa lên Pages.

`_config.yml` chỉ loại tài liệu bàn giao, ảnh gốc, ảnh QA và công cụ kiểm định khỏi **website được build**.
Nó không hạn chế quyền đọc kho GitHub, các nhánh hoặc lịch sử commit.
Khi GitHub Pages chạy chính thức, xem kết quả build và kiểm tra lại URL công khai trước khi chốt.
