# Vũng Tàu — rà soát định vị 14 địa danh và cân đối nhóm trải nghiệm (21/12/2026)

Nhánh `arena/64b563e4-daoviet`. Không thêm địa danh nào trong đợt này; mọi đề xuất nằm ở mục 5.

## 1. Ba khung ảnh đang có và mức phủ

| Khung ảnh | Kích thước | Quyền | Số địa danh định vị được |
| --- | --- | --- | --- |
| V6 (bàn giao của Dot) | 4000 × 2000 | **Chưa xác minh** — chưa có trong repo | **9/14** |
| Ảnh thử của chủ dự án (Lao Động, Ảnh: Sở Du lịch) | 1200 × 675 | Không có giấy phép tái sử dụng — ngoài git | **2/14** |
| Bản ba góc đang phát hành (`images/photo-map/*.webp`) | 3 ảnh 1920 × 1080 | Pexels | 5 ghim (3 góc) |

## 2. Rà soát 14 địa danh

| # | Địa danh | Trên V6 | Trên ảnh 16:9 | Trạng thái / lý do |
| --- | --- | --- | --- | --- |
| 1 | Bãi Sau | ✔ | ✔ | hai khung đều thấy rõ dải cát phía đông |
| 2 | Tháp và Quảng trường Tam Thắng | ✘ | ✘ | tháp khánh thành 02/09/2025, ảnh chụp trước đó không có tháp; quảng trường trống không đủ để ghim |
| 3 | Bạch Dinh | ✔ | ✘ | V6 thấy rõ toà trắng mái ngói; ảnh 16:9 chỉ vài điểm ảnh, không dám khẳng định |
| 4 | Bãi Trước | ✔ | ✔ | 16:9: cung cát cong có kè và phố liền sau |
| 5 | Hải đăng Vũng Tàu | ✔ | ✘ | nằm sau lưng máy ảnh ở ảnh 16:9 (phía nam Núi Nhỏ) |
| 6 | Mũi Nghinh Phong | ✔ | ✘ | cùng lý do — ngoài khung 16:9 |
| 7 | Tượng Chúa Kitô Vua | ✔ | ✘ | cùng lý do — ngoài khung 16:9 |
| 8 | Đình thần Thắng Tam | ✔ | ✘ | 16:9: công trình ~10 điểm ảnh giữa dải phố, không đủ căn cứ |
| 9 | Nhà Lớn Long Sơn (Đền Ông Trần) | ✘ | ✘ | bên kia vịnh Long Sơn, ngoài cả hai khung |
| 10 | Hồ Mây Park | ✘ | ✘ | trên Núi Lớn, bị tán cây và địa hình che |
| 11 | Thích Ca Phật Đài | ✘ | ✘ | sườn Núi Lớn, chưa nhận diện chắc trên ảnh |
| 12 | Bảo tàng Bà Rịa – Vũng Tàu | ✔ | ✘ | V6 thấy rõ; 16:9 chỉ vài điểm ảnh |
| 13 | Xóm chài Long Sơn | ✘ | ✘ | bên kia vịnh, ngoài khung |
| 14 | Hòn Bà | ✔ | ✘ | đảo nhỏ phía nam, ngoài khung 16:9 |

**Kết luận:** 9 địa danh chỉ thiếu vì ảnh V6 chưa có bản quyền, không phải vì thiếu toạ độ.
2 địa danh (Long Sơn ×2) và 2 điểm sườn Núi Lớn (Hồ Mây, Thích Ca) nằm ngoài khung V6 —
muốn có neo phải chụp thêm hoặc chấp nhận danh mục. Không ghim theo suy đoán.

## 3. Nhóm trải nghiệm trước và sau khi rà soát

| Khu | Nhóm | Trước | Sau | Ghi chú |
| --- | --- | --- | --- | --- |
| Đà Lạt | Thiên nhiên và ngoài trời | 10 | 10 | |
| Đà Lạt | Văn hóa, lịch sử và kiến trúc | 9 | 9 | |
| Đà Lạt | **Dạo phố và không gian ven hồ** | **1** | **3** | thêm Quảng trường Lâm Viên, Hồ Than Thở |
| Đà Lạt | **Ẩm thực và chợ đêm** | **1** | 1 | không có điểm nào khác đủ căn cứ để gắn |
| Vũng Tàu | Biển và dạo phố | 3 | 3 | |
| Vũng Tàu | Cảnh quan và khám phá | 4 | 4 | |
| Vũng Tàu | Văn hóa và di sản | 6 | 6 | |
| Vũng Tàu | **Vui chơi và giải trí** | **1** | 1 | chỉ Hồ Mây Park |
| Vũng Tàu | **Ẩm thực và đời sống địa phương** | **1** | 1 | chỉ Xóm chài Long Sơn |

### Thay đổi đã áp dụng (có căn cứ, không gượng ép)

- `lamvien` (Quảng trường Lâm Viên) → thêm nhóm `urban`: quảng trường nằm ngay bờ hồ Xuân Hương,
  là chỗ dạo bộ ven nước; vẫn giữ `culture`.
- `ho-than-tho` (Hồ Than Thở) → thêm nhóm `urban`: hồ có đường dạo ven bờ; vẫn giữ `nature`.
- Cập nhật mô tả và danh sách `landmarks` của nhóm `urban` trong `data/dalat.js`.

### Đã cân nhắc nhưng **không** gắn (tránh gượng ép)

- `nha-lon-long-son` vào "Ẩm thực và đời sống địa phương": tuy gắn với cộng đồng chài Long Sơn nhưng
  đây là đền/kiến trúc tín ngưỡng, không phải điểm ẩm thực hay sinh hoạt thường ngày ⇒ giữ `van-hoa-di-san`.
- `chodem` (Chợ đêm Đà Lạt) vào `urban`: chợ đêm là điểm ẩm thực, thêm vào "dạo phố ven hồ" sẽ làm loãng nhóm.
- Bãi Trước/Bãi Sau vào "Vui chơi và giải trí": bãi biển đã nằm ở "Biển và dạo phố", gắn thêm là trùng lặp.

## 4. Nhóm còn thiếu và phương án

Ba nhóm vẫn chỉ có 1 địa danh sau khi rà soát dữ liệu hiện có:
`Ẩm thực và chợ đêm` (Đà Lạt), `Vui chơi và giải trí` (Vũng Tàu), `Ẩm thực và đời sống địa phương` (Vũng Tàu).
Với 35 địa danh cố định, không thể lấp ba nhóm này bằng cách gắn thẻ lại — cần địa danh mới (mục 5).

## 5. Đề xuất địa danh mới (chưa thêm, chờ duyệt)

Tiêu chí: ảnh có giấy phép tuyệt đối (CC BY / CC BY-SA / Pexels), ≥ 2 nguồn độc lập cho thông tin,
không bịa giờ mở cửa/giá vé, có mô tả thật.

### 5.1 Vũng Tàu — Ẩm thực và đời sống địa phương

| Địa danh | Vì sao chọn | Ảnh dự kiến | Nguồn cần đối chiếu |
| --- | --- | --- | --- |
| Chợ Xóm Lưới (chợ cá ven Bãi Trước) | chợ cá lâu đời nhất thành phố, sinh hoạt sáng sớm của cư dân ven biển | Commons: ảnh chợ cá Vũng Tàu, CC BY-SA; nếu không có ảnh đủ nét thì chụp mới có giấy phép | Cổng TTĐT TP Vũng Tàu; bài báo du lịch (Lao Động/Tuổi Trẻ) |
| Chợ Vũng Tàu (chợ trung tâm) | điểm mua hải sản khô, đặc sản; gắn với đời sống phố biển | Commons CC BY-SA hoặc Pexels (ảnh chợ) | Cổng TTĐT thành phố; VOV/VnExpress |
| Bánh khọt Gốc Vú Sữa | quán lâu năm, món bản địa tiêu biểu; phù hợp nhóm ẩm thực | ảnh quán/món: cần giấy phép rõ (Pexels/Unsplash nếu có), nếu không thì **không** dùng | 2 bài báo ẩm thực có nhắc địa chỉ |

### 5.2 Vũng Tàu — Vui chơi và giải trí

| Địa danh | Vì sao chọn | Ảnh dự kiến | Nguồn cần đối chiếu |
| --- | --- | --- | --- |
| Cáp treo Hồ Mây | tuyến cáp treo riêng, trải nghiệm ngắm cảnh; khác "Hồ Mây Park" ở hạng mục vé và lối vào | Commons CC BY-SA (toa cáp treo) | 2 nguồn về tuyến cáp treo |
| Công viên Bãi Trước | không gian vui chơi – dạo mát ven biển ngay trung tâm | Pexels (cảnh công viên ven biển) | Cổng TTĐT; báo du lịch |
| Bãi Dứa | bãi tắm nhỏ, lặn ngắm san hô, thể thao nước | Commons CC BY-SA | 2 nguồn về bãi Dứa |

Ghi chú: "Cáp treo Hồ Mây" và "Công viên Bãi Trước" cần kiểm lại ranh giới với các điểm đã có
để không trùng lặp; nếu trùng thì chỉ còn Bãi Dứa là ứng viên độc lập.

### 5.3 Đà Lạt — Ẩm thực và chợ đêm

| Địa danh | Vì sao chọn | Ảnh dự kiến | Nguồn cần đối chiếu |
| --- | --- | --- | --- |
| Chợ Đà Lạt (chợ trung tâm ban ngày) | khác Chợ đêm; nơi bán rau, mứt, đặc sản; nhịp chợ ban ngày | Commons CC BY-SA (chợ Đà Lạt) | Cổng TTĐT Đà Lạt; 2 bài báo |
| Phố ẩm thực đường Nguyễn Thị Minh Khai | tuyến ăn đêm tập trung, đi bộ được | ảnh đường phố: Pexels/Commons | 2 nguồn về tuyến phố ẩm thực |
| Tiệm bánh mì xíu mại Hoà | quán lâu năm, món đặc trưng Đà Lạt | ảnh món: cần giấy phép rõ | 2 bài báo ẩm thực |

## 6. Ảnh V6 4000 × 2000 — ứng viên thay thế có giấy phép

Đã rà Commons. Ba ứng viên CC (đều **CC BY-SA 4.0**, cần ghi công + chia sẻ tương tự cho ảnh phái sinh):

| Ứng viên | Kích thước | Góc chụp | Đánh giá |
| --- | --- | --- | --- |
| `File:Vũng Tàu skyline 10-01-2023 (4).jpg` (Xuanphuocle) | **8083 × 1922** | từ Hồ Bàu Sen, hướng 146° (đông-nam) | panorama thật, độ phân giải cao; **không thấy Bãi Trước**; phù hợp không gian "Bãi Sau – Núi Nhỏ" với ~5–6 neo |
| `File:Vũng Tàu skyline 10-01-2023 (2).jpg` (Xuanphuocle) | 4032 × 3024 | từ Núi Nhỏ, hướng 349° (bắc), cao 151 m | đúng hướng nhìn của ảnh tạm; thấy Bãi Sau + trung tâm + Núi Lớn, **không thấy Bãi Trước**; tỉ lệ 4:3 |
| `File:Vung Tau mount Nho panorama.jpg` | 5381 × 1720 | từ Núi Nhỏ | thấy hai bãi nhưng tiền cảnh che Bãi Trước (đã loại trước đây) |

**Kết luận:** không có ảnh CC nào vừa đủ 4000 × 2000 vừa thấy trọn hai bãi.
Hai hướng khả thi:

1. **Dùng (4) làm không gian V6 thay thế** — có giấy phép rõ, panorama thật, nhưng chỉ phủ nửa đông-nam
   (Bãi Sau, Núi Nhỏ, Hòn Bà?, Mũi Nghinh Phong?, Tượng Chúa?) và phải đối chiếu lại từng neo trên ảnh thật.
2. **Giữ ảnh 16:9 hiện tại với 2 neo** (chưa có giấy phép ⇒ chỉ preview, không phát hành).

**Chặn kỹ thuật:** sandbox chỉ ra ngoài được `github.com`, `codeload.github.com`, `api.github.com`,
`registry.npmjs.org`, `pypi.org`; `upload.wikimedia.org` bị chặn (`curl` → `http=000`,
`urllib` → `TLS/SSL connection has been closed (EOF)`). Vì vậy tệp CC đã chọn cần được đưa vào workspace
một lần (kéo tệp vào khung chat hoặc push lên nhánh handoff); phần kiểm SHA-256 và đối chiếu neo làm tại đây.

## 7. Kiểm thử sau thay đổi

- 24 script `check-*`/`test-*`: PASS.
- `qa-panorama-v6-browser.cjs`: PASS 320/390/430/1366 (+ nhánh ảnh 16:9).
- `qa-site-browser.cjs`: PASS 42 URL, 35 địa danh, 14 trang chi tiết, 15 điểm tour 3D.
- `check-page-meta.cjs`: PASS 48 trang.
