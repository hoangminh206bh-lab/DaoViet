# Báo cáo rà soát ảnh — Đợt 3 (3 ảnh mới)

**Ngày:** 12/12/2026 UTC · **Phạm vi:** ba attachment mới; original giữ nguyên · **Trạng thái:** chỉ rà soát/preview, chưa tích hợp, không commit/push.

## Kết luận nhanh

- **Langbiang (Bem photography): CONDITIONAL.** Commons source, ngày, license và exact binary đều được xác minh. Hình panorama sáng, màu rực; hồ và vùng cao nguyên nổi bật hơn đỉnh Langbiang, nên chỉ phù hợp nếu nội dung nhắm cảnh quan khu vực, không phải ảnh biểu tượng đỉnh.
- **Đồi chè Cầu Đất (Nhat Tien Huynh): CONDITIONAL.** Tìm được đúng trang Unsplash và ảnh trùng nội dung; trang xác nhận vị trí Cầu Đất, tác giả và Unsplash License. Trang hiện hiển thị ngày đăng **15 Nov 2025 UTC**, lệch một ngày so với khai báo 16/11/2025. Không có checksum nền tảng để chứng minh local binary là byte-for-byte của Unsplash; không tự động accept. Hình hoàng hôn rất giàu không khí, turbine rõ nhưng vùng đồi tối, tiêu đề “sunset” trong khi caption nói sunrise.
- **Dinh Bảo Đại III (Sandra Cohen-Rose & Colin Rose): ĐẠT SƠ BỘ.** Commons xác định Dinh Bảo Đại III, tác giả, ngày và CC BY-SA 2.0; local SHA-1 khớp nguồn. Ảnh ngang, tòa nhà nhận diện rõ và đủ nét, nhưng ánh nắng mạnh, bầu trời sáng; nếu chỉnh sửa/biến đổi cần tôn trọng ShareAlike và credit.

“Đạt sơ bộ” không đồng nghĩa được tích hợp; cần người phụ trách duyệt ảnh cuối. Không ảnh nào được đưa vào site.

## Binary và checksum

Cả ba file JPEG mở/giải mã thành công. Kích thước/bytes/hash local được tính lại; SHA-1 Commons lấy từ API `imageinfo` (với hai file Commons). SHA-1 của Unsplash là local fingerprint, không phải source checksum.

| File gốc (không đổi) | JPEG · pixel · bytes | SHA-256 local | SHA-1 local | So với nguồn |
|---|---|---|---|---|
| `Trên_Đỉnh_Langbiang_(9264489773).jpg` | 4288×2848 · 7,942,143 B | `af43ed27f034846b698a3bee558e86ea8bcd49849065a437e45625081e33c721` | `2d029d58d0138f8a6ee1b320daaefc4c6dc2a561` | Commons `2d029d58d0138f8a6ee1b320daaefc4c6dc2a561` — **MATCH** |
| `nhat-tien-huynh--gam7biOODM-unsplash.jpg` | 7952×4472 · 3,155,810 B | `cef26cc78d11916ac9765d2d47998250053dec149e0fc4e7f5d41bba2bd1a0c1` | `7a5039d9ade26a445916aef7c2e037e3ac8d36d8` | Unsplash không cung cấp checksum đối chiếu trong trang; chỉ local fingerprint |
| `Dinh_Bao_Dai_III_-_23047655302.jpg` | 3856×2094 · 1,688,201 B | `5e2331f600d9e28fea66893e004b981f729127c690ba5b8952c2983988cf6cd4` | `b7319f5daf910ddd53e20e238e5e24a0341a4499` | Commons `b7319f5daf910ddd53e20e238e5e24a0341a4499` — **MATCH** |

Kết quả kiểm tra JPEG: **3/3 passed**. Exact hash chỉ xác nhận binary khớp file Commons; không tự xác nhận tính phù hợp ảnh.

## Nguồn, quyền và đánh giá

### 1. Langbiang — CONDITIONAL

- Nguồn: [Wikimedia Commons — Trên Đỉnh Langbiang (9264489773).jpg](https://commons.wikimedia.org/wiki/File:Tr%C3%AAn_%C4%90%E1%BB%89nh_Langbiang_(9264489773).jpg) · ảnh Flickr gốc được liên kết từ Commons.
- Tác giả: Bem photography. Commons ghi ngày **10 July 2013, 09:13**; EXIF cũng ghi 10/07/2013.
- License: [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Credit cần tên tác giả, link nguồn/license và ghi nhận thay đổi nếu có.
- Trang/API Commons: 4288×2848, 7,942,143 B; SHA-1 match chính xác file local.
- Quan sát ảnh gốc: panorama rộng, trời mây chiếm diện tích lớn; rừng núi, hồ và đất canh tác vùng Đà Lạt trải phía dưới. Màu sáng/rực, chi tiết tổng thể tốt. Đỉnh cụ thể không tách bạch thành chủ thể. **Conditional** cho nội dung cảnh quan Langbiang, không khuyến nghị làm ảnh nhận diện đỉnh núi.

### 2. Đồi chè Cầu Đất — CONDITIONAL

- Nguồn xác định được: [Unsplash — Wind turbines on rolling hills at sunset](https://unsplash.com/photos/wind-turbines-on-rolling-hills-at-sunset-Wr_E3cac-_M). Trang mô tả “Wind turbines at Cau Dat Tea Hill…”, vị trí Đồi Chè Cầu Đất, Xuân Trường, Đà Lạt, Lâm Đồng, Việt Nam.
- Tác giả: Nhat Tien Huynh (như trang Unsplash và kết quả tìm kiếm Unsplash). License: [Unsplash License](https://unsplash.com/license/).
- **Ngày đăng:** trang ảnh mở trực tiếp hiện hiển thị **November 15, 2025 UTC**, trong khi thông tin người gửi ghi 16/11/2025. Ghi nhận sai khác, không tự chọn ngày khai báo làm metadata.
- Ảnh trang có cùng cảnh turbine/đồi chè và tỷ lệ 16:9, nhưng Unsplash không công bố SHA-1/SHA-256 của original trên trang. Do không tải lại binary (theo giới hạn), không xác nhận checksum byte-for-byte. Nguồn và nội dung khớp theo trang/caption, binary local vẫn chỉ được fingerprint.
- Quan sát: ba turbine nổi bật trên đường chân trời, hàng luống chè và đường cong tạo chiều sâu; hoàng hôn tím-cam đẹp, nhưng tiền cảnh/đồi khá tối, tương phản cao. Hợp ảnh card có chủ đề cảnh quan Cầu Đất/điện gió hơn ảnh minh họa “đồi chè” thuần túy. Caption trên trang nói calm sunrise, title nói sunset — không dùng thời điểm trong ảnh làm khẳng định độc lập.

### 3. Dinh Bảo Đại III — ĐẠT SƠ BỘ

- Nguồn: [Wikimedia Commons — Dinh Bao Dai III - 23047655302.jpg](https://commons.wikimedia.org/wiki/File:Dinh_Bao_Dai_III_-_23047655302.jpg); source Flickr được trang Commons dẫn.
- Tác giả: Sandra Cohen-Rose và Colin Rose. Commons ghi ngày **15 November 2015, 00:13:53**; EXIF ghi 15/11/2015.
- License: [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Credit cả hai tác giả, link nguồn/license; chỉ dẫn thay đổi. Adaptation/remix phải phân phối theo cùng hoặc license tương thích.
- Commons/API ghi 3856×2094, 1,688,201 B; SHA-1 match chính xác local.
- Quan sát: mặt tiền và hình khối Dinh rõ, cổng tròn bên phải là chi tiết nhận diện tốt; ảnh ngang, sắc nét. Ánh sáng ban ngày gắt và vùng trời sáng, mặt tiền màu vàng-be nổi bật. **Đạt sơ bộ về nội dung/nguồn/quyền**, cần người duyệt chấp thuận aesthetic.

## WebP derivatives độc lập

Tạo mới từ các bản gốc vào `anh-de-duyet/previews/webp/`, không sửa/ghi đè original. RGB, giữ tỷ lệ, Lanczos; card Q84, detail Q88, texture-3D Q82, method 6. Texture-3D chỉ là preview phục vụ đánh giá, chưa được sử dụng.

| Candidate · loại | WebP | Pixel | Bytes |
|---|---|---:|---:|
| Langbiang · card | `Langbiang_Bem_2013_card.webp` | 960×638 | 67,758 |
| Langbiang · detail | `Langbiang_Bem_2013_detail.webp` | 1920×1275 | 257,064 |
| Langbiang · texture-3D | `Langbiang_Bem_2013_texture-3d.webp` | 1024×680 | 68,156 |
| Cầu Đất · card | `CauDat_NhatTienHuynh_2025_card.webp` | 960×540 | 32,396 |
| Cầu Đất · detail | `CauDat_NhatTienHuynh_2025_detail.webp` | 1920×1080 | 133,102 |
| Cầu Đất · texture-3D | `CauDat_NhatTienHuynh_2025_texture-3d.webp` | 1024×576 | 31,928 |
| Dinh III · card | `DinhBaoDaiIII_SandraColin_2015_card.webp` | 960×521 | 91,352 |
| Dinh III · detail | `DinhBaoDaiIII_SandraColin_2015_detail.webp` | 1920×1043 | 369,922 |
| Dinh III · texture-3D | `DinhBaoDaiIII_SandraColin_2015_texture-3d.webp` | 1024×556 | 93,776 |

Contact sheet: [ContactSheet-3-Anh-Dot3.png](anh-de-duyet/previews/ContactSheet-3-Anh-Dot3.png), gồm đủ ba ảnh cùng tác giả/license/trạng thái. Originals ở `anh-de-duyet/candidates/originals/`.

## Ranh giới công việc

Không sửa HTML/CSS/JavaScript/dữ liệu địa danh; không tích hợp hoặc thay/xóa asset hiện tại; không tải lại ảnh gốc; không commit/push. Crazy House không thuộc batch này và vẫn giữ trạng thái tham khảo/hold như đã thống nhất.
