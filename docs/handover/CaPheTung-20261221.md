# Cà phê Tùng — hồ sơ ảnh, ghi công và phạm vi tích hợp (21/12/2026)

**Trạng thái:** đã tích hợp vào danh mục Đà Lạt, nhóm **Ẩm thực và chợ đêm**. Không thay thế Bảo tàng Trà Long Đỉnh và không thêm vào tour 3D (15 điểm).

## 1. Ảnh

| Trường | Giá trị |
|---|---|
| Tệp trong repo | `images/detail-photos/ca-phe-tung-2011.webp` |
| Kích thước | 1440 × 1082 |
| Dung lượng | 166.404 B |
| SHA-256 | `c3fbc6359d3e85870e7985cdc7fcdf8c98aea57e08800f94259ad19e0b90138b` |
| Bản gốc | [File:Cafe Tùng 4.jpg](https://commons.wikimedia.org/wiki/File:Cafe_T%C3%B9ng_4.jpg) — 2770 × 2081 |
| Tác giả | Diane Selwyn |
| Giấy phép | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| Ngày chụp | 25/11/2011 |
| Biến đổi | Thu nhỏ và chuyển sang WebP từ bản gốc; **không cắt**, không thêm chữ, không chỉnh màu |

**Bắt buộc khi hiển thị:** chú thích phải ghi rõ **“ảnh tư liệu năm 2011”** — ảnh chỉ mô tả quán ở thời điểm đó, không khẳng định nội thất hiện nay. Không suy ra giờ mở cửa, giá hoặc năm mở quán từ ảnh.

Ghi công hiển thị trong khối “Nguồn ảnh & giấy phép” ở chân trang chi tiết: tác giả Diane Selwyn · Wikimedia Commons · CC BY-SA 3.0 · liên kết trang file và liên kết giấy phép. Giấy phép của mã nguồn (nếu có) không áp dụng cho ảnh này và ngược lại.

## 2. Vị trí

- Địa chỉ: 6 Khu Hòa Bình, phường Xuân Hương – Đà Lạt.
- Toạ độ tham khảo: `11.9438650, 108.4358513`, `pointType: area_reference`, nguồn [OSM node 6152520385](https://www.openstreetmap.org/node/6152520385) (source id `osm_ca_phe_tung`), © OpenStreetMap contributors.
- Đây là **pin tham khảo khu vực**, không phải cổng, bãi gửi xe hay lối vào; không dùng để dẫn đường chính xác. Ghi chú này nằm trong `prototype-trip-planner/COORDINATE-AUDIT.md` và trong trường `verification.note` của dữ liệu.

## 3. Nguồn tham khảo

| Nguồn | Dùng cho | Không dùng cho |
|---|---|---|
| [visitlamdong.vn/vi/caphetungdl](https://visitlamdong.vn/vi/caphetungdl) | Giới thiệu điểm đến trong khu Hòa Bình | Giờ mở cửa, giá, năm mở quán |
| [Thanh Niên, 23/10/2026](https://thanhnien.vn/da-lat-khong-thieu-quan-ca-phe-dep-sao-ca-phe-tung-van-dong-khach-185261023104929051.htm) | Bối cảnh quán đông khách | Giá, giờ mở cửa |

Vì các nguồn chưa thống nhất, hồ sơ **không** ghi giờ mở cửa, giá đồ uống hay năm mở quán; trang chi tiết nói rõ “hỏi trực tiếp tại quán”.

## 4. Phạm vi thay đổi

- Thêm `ca-phe-tung` (`stop: lm-22`) vào `data/dalat.js`, `tour: false`; `GROUPS.food.landmarks = ['chodem','ca-phe-tung']`.
- Giữ nguyên ID, dữ liệu, ảnh và thứ tự của 21 địa danh Đà Lạt trước đó và 14 địa danh Vũng Tàu.
- Nội dung 5 ngôn ngữ: `data/place-content.js` (16 khoá × 4 bản dịch) và `data/international-guide.js`.
- Trang chi tiết `dia-danh/dalat/ca-phe-tung.html` sinh bằng `node scripts/build-destinations.cjs`; sitemap 43 URL.
- Kiểm thử mới: `scripts/qa-detail-i18n-browser.cjs` (5 ngôn ngữ × 2 bề rộng: bản dịch, ghi công ảnh, nguồn, ảnh tải được, không còn câu tiếng Việt, không tràn ngang).

## 5. Phạm vi loại trừ

- Lotte Mart Đà Lạt và quán bánh khọt trong hồ sơ không thuộc lượt này.
- Không đưa Cà phê Tùng vào tour 3D hiện tại; tour vẫn 15 điểm.
