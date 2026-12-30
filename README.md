# Dạo Việt — Đi chậm, nhìn kỹ từng vùng đất

Website khám phá du lịch Việt Nam kết hợp trải nghiệm thị giác điện ảnh (Cinematic Editorial Travel), bản đồ tương tác và công cụ lập kế hoạch chuyến đi — **xây dựng 100% thuần HTML, CSS và Vanilla JavaScript (ES Modules), không dùng framework và không cần bước build**.

- **Website công khai:** https://hoangminh206bh-lab.github.io/DaoViet/
- **Tác giả:** Hoàng Văn Minh
- **Kế hoạch, cách tính, bảng việc:** nhánh [`bao-cao`](https://github.com/hoangminh206bh-lab/DaoViet/tree/bao-cao), đọc `KE-HOACH.md` trước khi nhận việc

## Quy mô dữ liệu & tính xác thực

- **35 vùng đất**, **267 địa danh** trải dài Bắc – Trung – Tây – Nam.
- **35 / 35 vùng đất (100%)** có ảnh bìa cảnh quan thật đã xác minh.
- **267 / 267 địa danh (100%)** có ảnh WebP cục bộ tối ưu dung lượng (368 dòng ghi công tác giả, giấy phép và link nguồn gốc Wikimedia Commons, Flickr, YouTube, Pexels, Unsplash trong [`data/credits.json`](data/credits.json)); 6 điểm dùng ảnh khu vực gần đó, trang của từng điểm ghi rõ ở phần Lưu ý.
- **266 địa danh có tọa độ** trên bản đồ tương tác Leaflet (xem xa là nền địa hình Natural Earth có sẵn trong `img/ban-do/`, phóng gần là đường phố từ OpenFreeMap; hiển thị rõ nhãn chủ quyền **Quần đảo Hoàng Sa (Việt Nam)**, **Quần đảo Trường Sa (Việt Nam)** và **Biển Đông**).
- **5 ngôn ngữ giao diện đồng bộ:** Tiếng Việt (`vi`), English (`en`), 简体中文 (`zh-Hans`), 한국어 (`ko`), 日本語 (`ja`).

## Danh sách các trang HTML độc lập

| Trang | Vai trò |
| --- | --- |
| `index.html` | Trang chủ điện ảnh: Hero chuyển cảnh vòng cung thumbnail, thanh tìm kiếm kính mờ, Lời dẫn sáng chữ theo cuộn, Hành trình xuyên Việt 7 vùng `clip-path`, lưới Bento `01–03`, La bàn cá nhân hóa và Mục lục 31 vùng |
| `kham-pha.html` | Tìm kiếm không dấu & lọc 267 địa danh theo miền, vùng, sở thích, kèm ngăn **Xem nhanh (Quick Preview Drawer)** |
| `vung-dat.html` | Không gian **Panorama Stage** toàn màn hình từng vùng (điều hướng nút / bàn phím / vuốt), cẩm nang mùa đẹp, ẩm thực và danh mục địa danh |
| `dia-danh.html` | Trang chi tiết địa danh, Lightbox ảnh phóng lớn, thông tin thực tế, bản đồ nhỏ và điểm lân cận |
| `ban-do.html` | Bản đồ du lịch Việt Nam tương tác (Leaflet cục bộ + Natural Earth + OpenFreeMap + nhãn Hoàng Sa / Trường Sa / Biển Đông) |
| `chuyen-di.html` | 125 lịch trình gợi ý: mỗi vùng vài kiểu đi (đi trong ngày, thong thả, đi cùng trẻ nhỏ, ngày mưa...) và 20 cung nối nhiều vùng từ 2 tới 14 ngày; mỗi buổi ghi đi đâu, ăn món gì ở khu nào, chặng kế tiếp đi bằng gì và mất khoảng bao lâu; bản đồ đánh số theo ngày, mở đường đi trên Google Maps và in được |
| `di-doan.html` | Đi đông người: chọn vùng, số người, ngày đi rồi chép phiếu hỏi giá gửi công ty du lịch, có 5 thứ tiếng |
| `ve-dao-viet.html` | Ai làm trang, giá và ảnh lấy từ đâu, công ty du lịch muốn giới thiệu tour thì gửi gì |
| `yeu-thich.html` | Danh sách địa danh yêu thích và các điểm đã ghé thăm |
| `ghi-cong.html` | Trang nguồn dữ liệu và danh sách đầy đủ tác giả, giấy phép hình ảnh |
| `lienhe.html` | Trang liên hệ gửi góp ý / phản hồi |

## Chạy trực tiếp trên máy cá nhân

Không cần cài đặt thư viện hay biên dịch. Chỉ cần mở bằng Live Server trong VS Code hoặc chạy máy chủ tĩnh bất kỳ:

```bash
python3 -m http.server 8080
```

Sau đó truy cập <http://localhost:8080/index.html>.

### Kiểm tra cú pháp JavaScript

```bash
for f in js/app/*.js js/lienhe.js; do node --check --input-type=module < "$f" || exit 1; done
```

### Dịch nội dung sang tiếng khác

Mọi câu chưa có bản dịch nằm trong ba tệp, mỗi thứ tiếng một tệp: `js/app/dich-zh.js` (Trung), `js/app/dich-ko.js` (Hàn), `js/app/dich-ja.js` (Nhật). Trang web đọc thẳng các tệp này và chỉ tải khi khách chọn thứ tiếng đó.

```js
"câu tiếng Việt": "bản dịch",   // chỉ điền vế phải, giữ nguyên vế trái
```

Sửa nội dung tiếng Việt hoặc điền bản dịch xong thì chạy lệnh dưới. Nó thêm câu mới, giữ câu đã dịch, báo câu còn trống và câu bị sai con số:

```bash
node scripts/dich.mjs
```

Muốn máy điền giúp phần còn trống thì đặt khóa DeepL hoặc Google trong biến môi trường, không ghi khóa vào tệp nào trong repo:

```bash
DEEPL_KEY=... node scripts/dich.mjs ko
GOOGLE_KEY=... node scripts/dich.mjs zh ko ja
```

## Cấu trúc thư mục chính

```text
index.html, kham-pha.html, vung-dat.html, dia-danh.html,
ban-do.html, chuyen-di.html, yeu-thich.html,
ghi-cong.html, lienhe.html     Các trang HTML độc lập tại gốc
css/cinematic.css              Hệ thống giao diện & animation thuần CSS
js/app/                        Các ES module thuần JS (data, store, reco, shell, dict, home, explore, region, detail, map, basemap, trip, lich-trinh, lich-trinh-them, personal, credits, festive)
data/                          Dữ liệu 35 vùng, 267 địa danh & bảng ghi công JSON
img/h/, img/t/                 Ảnh hero và thumbnail WebP tối ưu cục bộ
libs/                          Thư viện cục bộ (Leaflet, EmailJS)
```
