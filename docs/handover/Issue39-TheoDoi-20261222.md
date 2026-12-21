# Theo dõi Issue #39 — ba hồ sơ ảnh còn mở (cập nhật 22/12/2026)

**Nền ổn định:** `8ab06d3` (sau PR #46). **Lượt này:** chỉ rà soát và ghi lại trạng thái; **không** thay đổi dữ liệu, giao diện, ảnh, bản đồ ảnh hay tour 3D.

Đã đọc toàn bộ 25 bình luận của Issue #39. Hai bình luận mới nhất từ Dot là `7900737631` (“4 việc còn mở: đối chiếu ảnh và quyền tái sử dụng”) và `7900758402` (“Aqua Adventure: đã xác minh hai nguồn video CC BY, chưa có tệp ảnh để tích hợp”). Không có bình luận nào mới sau `7901017528`.

## Điều kiện chung để một hồ sơ được tích hợp

1. Có **tệp ảnh đúng địa điểm** trong repo, mở được, có kích thước/SHA-256 ghi lại.
2. Có **quyền tái sử dụng đã xác minh** (CC hoặc giấy phép cho phép phân phối lại), kèm tác giả, nguồn, liên kết giấy phép và mô tả biến đổi.
3. Chú thích **không khẳng định** điều nguồn không xác nhận (ví dụ: ảnh chụp ở bãi nào, năm chụp, hiện trạng sau chỉnh trang).
4. Nội dung **đủ 5 ngôn ngữ** (vi + en + zh-Hans + ko + ja) và có test hồi quy.
5. Không phá bất biến hiện tại: **15 điểm tour 3D**, **7 ghim bản đồ ảnh Vũng Tàu**, Panorama V6 phát triển độc lập.

## Trạng thái từng hồ sơ

### 1. Aqua Adventure (Vũng Tàu) — **chưa đủ điều kiện**

| Hạng mục | Trạng thái |
|---|---|
| Có trong danh mục? | **Không** (`data/vung-tau.js` có 14 địa danh, không có `aqua-adventure`) |
| Ảnh | Chưa có tệp. Dot xác minh hai **video CC BY** của kênh Đông Tà (23/08/2026), luồng 3840 × 2160, nhưng chưa có khung hình tĩnh do chính tác giả quay được trích hợp lệ |
| Nguồn bị loại | Ảnh dự án ProSlide, ảnh WhiteWater, ảnh khai trương TTXVN — không có quyền phân phối lại |
| Còn thiếu | (a) một ảnh tĩnh hợp lệ từ video CC BY, không có người nhận diện được; (b) quyết định của Minh về việc thêm **ID mới** cho công viên (sẽ đổi tổng địa danh) |

### 2. Bảo tàng Trà Long Đỉnh (Đà Lạt) — **chưa đủ điều kiện**

| Hạng mục | Trạng thái |
|---|---|
| Có trong danh mục? | **Không** (`data/dalat.js` có 22 địa danh, không có Long Đỉnh) |
| Ảnh | Chưa có tệp. Ảnh pha trà/khuôn viên trên Nhân Dân và ảnh từ Facebook của bảo tàng (qua cổng du lịch nông thôn) **không** thấy quyền đăng lại |
| Ghi chú biên tập đã thống nhất | Có thể ghi “cây trà cổ trong khuôn viên”, **không** khóa số tuổi hay diện tích vì nguồn khác nhau |
| Còn thiếu | (a) ảnh có giấy phép; (b) quyết định thêm **ID mới**; (c) nội dung 5 ngôn ngữ cho một bảo tàng tư nhân |

### 3. Chợ Xóm Lưới (Vũng Tàu) — **đang có mặt bằng ảnh cũ, chưa có ảnh chợ đủ quyền**

| Hạng mục | Trạng thái |
|---|---|
| Có trong danh mục? | **Có** — `xom-chai-long-son` (nhóm ẩm thực/đời sống, vẫn giữ nguyên ID) |
| Ảnh hiện tại | `images/vung-tau/xom-chai-long-son.webp` — Bùi Thụy Đào Nguyên, *Bè cá Long Sơn.jpg*, CC BY-SA 3.0, chụp 18/08/2013; ghi rõ **chỉ là bè nuôi cá**, không phải nhà hàng, không đại diện hiện trạng 2026 |
| Ảnh chợ | Chưa có bản CC. Phóng sự Hoàng Lê / Tuổi Trẻ có ảnh sạp và phố chợ nhưng không có quyền tái đăng; ảnh cận hải sản không nhận diện được chợ |
| Nguồn đã đối chiếu | Cổng du lịch TP.HCM ghi lối phố chợ thông sang Trương Công Định; toạ độ hồ sơ vẫn là **điểm tham khảo**, không định danh cổng |
| Còn thiếu | ảnh chợ (không phải bè cá) có giấy phép và xác nhận đúng vị trí sạp/phố chợ |

## Việc sẽ làm ngay khi Dot bàn giao đủ

1. Kiểm tra tệp: mở ảnh, xác nhận kích thước, ghi SHA-256, soát người/vật thể nhận diện được.
2. Ghi công: tác giả, tên tác phẩm, nguồn, giấy phép, liên kết giấy phép, biến đổi (thu nhỏ/WebP, có cắt hay không).
3. Chú thích trung tính theo đúng điều nguồn xác nhận; không suy ra bãi, năm hay hiện trạng.
4. Thêm nội dung 5 ngôn ngữ vào `data/place-content.js` (khoá là câu tiếng Việt) và, nếu là địa danh mới, `data/international-guide.js`.
5. Chạy toàn bộ `check-*`/`test-*` + bộ QA trình duyệt, thêm test riêng cho trang mới, rồi mới mở PR.
6. Kiểm lại bất biến: 15 điểm tour 3D, 7 ghim bản đồ ảnh, Panorama V6 không đổi.

## Ghi chú

- Aqua Adventure và Long Đỉnh **chưa có ID**; thêm hai mục này sẽ đổi tổng số địa danh (36 → 38) và cần quyết định riêng của Minh, không tự thêm trong lượt theo dõi.
- V6 (Panorama) vẫn phát triển độc lập; không thay ảnh V6 bằng ảnh một bờ và không ghim thêm.
