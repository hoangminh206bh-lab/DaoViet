# Báo cáo kiểm tra ảnh gốc — Đợt B (các lô tiếp nhận)

**Ngày cập nhật:** 12/12/2026 UTC · **Phạm vi:** hai lô ảnh người dùng cung cấp (3 ảnh + 5 ảnh) · **Mục đích:** kiểm tra binary, nguồn/quyền và chuẩn bị preview; **chưa tích hợp**.

## Tổng trạng thái hai lô

- Lô 1 (3 ảnh): 3 ảnh giải mã được; Hồ Xuân Hương Commons SHA-1 MATCH, Ga 2022 MISMATCH (đang pending), Pexels Lâm Viên không có source checksum.
- Lô 2 (5 ảnh mới): 5/5 ảnh giải mã được. Commons Trúc Lâm, Dinh Bảo Đại (file chung, không xác định III) và Ga P. Hughes đều SHA-1 MATCH; hai Pexels khớp ID/nội dung/kích thước trang, không có source digest để checksum.
- Lô 2: **3 candidate đạt sơ bộ để duyệt** (Datanla, Trúc Lâm, Ga P. Hughes), **1 conditional** (Langbiang: cảnh vùng farms, đỉnh không nổi bật), **1 hold** (Dinh: source không định danh Dinh III cụ thể).
- Contact sheet lô 2: `anh-de-duyet/previews/ContactSheet-5-Anh-DotB.png`. Mọi original giữ nguyên; WebP chỉ là derivatives độc lập.

## Tóm tắt

- Ba attachment được sao chép nguyên byte vào `docs/handover/anh-de-duyet/candidates/originals/`, giữ đúng tên thực tế do attachment cung cấp.
- Chạy lại `kiem-tra-anh-goc.py` sau khi bổ sung SHA-1 Commons chính thức: Hồ Xuân Hương **MATCH**; Ga Đà Lạt **MISMATCH**; Pexels không có Commons checksum. Ba file giải mã JPEG thành công; nhưng script tổng kết 2/3 PASS vì Ga mismatch.
- WebP derivatives cho card/detail/texture 3D (Q84/Q88/Q82, method 6) được giữ nguyên, không tái tạo/ghi đè ở lượt rà soát nguồn này.
- Hồ Xuân Hương: trang Commons đúng file, tác giả Bún bòa, CC0 1.0, Date field 5 June 2025; SHA-1 local khớp chính thức byte-for-byte. Đủ xác nhận source/license và file đúng.
- Ga Đà Lạt: trang Commons đúng tác giả Huynhdat1909, CC BY-SA 4.0; local SHA-1 không khớp. Giữ binary hiện tại nguyên trạng, pending/unverified; direct-original fetch bằng `fetch_page` trả HTTP 500. Không chạy lại curl/wget/urllib theo chỉ dẫn dừng trước đó; chưa có công cụ browser download.
- Lâm Viên: giữ source Pexels Phi Long, photo 21250288, ngày 8 April 2024, 4000×2250, link license. Hash local chỉ là fingerprint; không có checksum Pexels để xác minh provenance bằng digest.
- Chưa sửa website, metadata/credit, texture hiện hữu; chưa thay/xóa asset; chưa commit/push.

## Kết quả script / originals nguyên bản

| Địa danh / file giữ nguyên | Format, dimensions, dung lượng thực | SHA-256 | SHA-1 local | Source / license status |
|---|---|---|---|---|
| Hồ Xuân Hương — `Phường_Xuân_Hương_-_Đà_Lạt.jpg` | JPEG · 2568×1926 · 1,240,025 B (local khớp metadata Commons) | `856abd7bb5d4aca31ff69b43b6fd04010a3e14e9a0acc8a7e5255e29c48644cd` | `341e08678b814622125781627e20ecba82130ece` · Commons `341e08678b814622125781627e20ecba82130ece` · **MATCH** | [Trang Commons đúng file](https://commons.wikimedia.org/wiki/File:Ph%C6%B0%E1%BB%9Dng_Xu%C3%A2n_H%C6%B0%C6%A1ng_-_Đ%C3%A0_L%E1%BA%A1t.jpg) · Bún bòa · CC0 1.0 · Commons Date field 5 June 2025 (không suy diễn thêm). Direct original: [upload.wikimedia.org](https://upload.wikimedia.org/wikipedia/commons/b/b8/Ph%C6%B0%E1%BB%9Dng_Xu%C3%A2n_H%C6%B0%C6%A1ng_-_Đ%C3%A0_L%E1%BA%A1t.jpg). SHA-1 confirms exact binary. Candidate meets source/license/content requirements, subject to user approval. |
| Ga Đà Lạt — `Ga_Đà_Lạt_2022.jpg` (file hiện tại, giữ nguyên) | JPEG · 4608×3456 · 4,028,155 B | `1c1b06ffa80fb53e71826f2a32c3d5163d09c8296116893281ae06c6aad9366b` | Local `13996ab0a4adfb6a566d106538c680e830fe2f85` · Commons `6cacecb528fbe625a70fb2703ccba3cccdf5500f` · **MISMATCH** | [Trang Commons đúng file](https://commons.wikimedia.org/wiki/File:Ga_%C4%90%C3%A0_L%E1%BA%A1t_2022.jpg) · Huynhdat1909 · CC BY-SA 4.0 · Commons Date field 28/05/2023. Direct original: [upload.wikimedia.org](https://upload.wikimedia.org/wikipedia/commons/7/79/Ga_%C4%90%C3%A0_L%E1%BA%A1t_2022.jpg). Filename includes “2022”, Commons Date says 28/05/2023, EXIF DateTime says 1980; actual capture date **unresolved**, do not assert 2023 as capture date. Direct original và Commons Special:Redirect đều trả HTTP 500 qua `fetch_page`; native Node `fetch` cũng lỗi `TypeError: fetch failed`. Không chạy curl/wget/urllib theo lệnh dừng trước. Local binary remains unverified, not cleared. |
| Quảng trường Lâm Viên — `pexels-longphoto-21250288.jpg` | JPEG · 4000×2250 · 2,238,576 B (agrees with Pexels page metadata) | `6c57de88a426bc14ea64dffea7712630d2d83cb4475374e252614d3e0a896457` | Local fingerprint `e940c124d5e4e17f859d3f5f5409536e93ff5aa8`; no source checksum | [Pexels photo 21250288](https://www.pexels.com/photo/aerial-view-of-the-lam-vien-square-in-da-lat-vietnam-21250288/) · Phi Long · [Pexels License](https://www.pexels.com/license/) · Pexels date 8 April 2024 · 4000×2250. Local SHA-1/SHA-256 are fingerprints only, not source-checksum verification. Credit: “Photo by Phi Long on Pexels” plus photo and license links. |

**Đối chiếu độc lập:** `sha1sum` được chạy lại trên Lake và Ga; kết quả trùng với SHA-1 trong báo cáo và script. Script chạy lại sau khi thêm map chính xác cho cả hai tên: Lake = **MATCH**, Ga = **MISMATCH**; Pexels giải mã thành công nhưng không có source digest. Kết quả cuối **2/3 PASS** (Ga trả mismatch/exit 1). PASS chỉ xác nhận giải mã và hash nguồn khi map có; không tự xác nhận địa danh/giấy phép.

## Kiểm tra hình ảnh trực quan

### Hồ Xuân Hương

Ảnh panorama 4:3 từ vị trí cao; hồ chiếm phần trung tâm, bờ hồ/đường phố, cây và phố Đà Lạt thể hiện rõ. Địa danh nhận diện hợp lý; trời âm u và giao thông dày, nhưng tạo được bối cảnh toàn cảnh. Có độ phân giải đủ cho card và ảnh chi tiết; card preview không cho thấy suy giảm khó chịu. Không thấy ngày tháng in/overlay trên ảnh, nên không có chữ ngày tháng cần crop. Nguồn là [đúng file Commons của Bún bòa](https://commons.wikimedia.org/wiki/File:Ph%C6%B0%E1%BB%9Dng_Xu%C3%A2n_H%C6%B0%C6%A1ng_-_Đ%C3%A0_L%E1%BA%A1t.jpg), CC0 1.0, Date field 5 June 2025. SHA-1 local khớp Commons nên đã xác nhận đúng binary của source này; không liên hệ/đánh giá với candidate Panoramio Lam Tr Th.

### Ga Đà Lạt

Ảnh chính diện, mặt tiền ga vàng, ba mái nhọn và đồng hồ dễ nhận ra; khu vườn phía trước chiếm phần lớn tiền cảnh. Độ phân giải gốc cao; ảnh hơi mềm/low-contrast khi xem lớn, chữ nhỏ trên mặt tiền không sắc, nhưng bố cục vẫn dùng được ở kích thước card và detail vừa. Trang Commons [đúng tên file](https://commons.wikimedia.org/wiki/File:Ga_%C4%90%C3%A0_L%E1%BA%A1t_2022.jpg) xác nhận tác giả Huynhdat1909 và CC BY-SA 4.0, nhưng binary local SHA-1 không khớp checksum nguồn. **Không coi file local hiện tại là ảnh của trang này và không cleared sử dụng** cho tới khi có đúng original.

### Quảng trường Lâm Viên

Ảnh aerial rộng thể hiện nụ atisô, quảng trường và hồ Xuân Hương; chủ thể nhận diện rõ, độ nét tốt. Màu xanh/độ tương phản khá rực nhưng vẫn hợp thẻ/ảnh giới thiệu nếu được duyệt. Dùng Pexels page và tác giả theo hồ sơ nguồn được cung cấp; hash source không có nên không thể xác minh binary bằng checksum nền tảng.

## WebP derivatives tạo riêng, không tích hợp

Tất cả derivative ở `docs/handover/anh-de-duyet/previews/webp/`. Nguyên tắc: RGB, giữ aspect ratio, resize Lanczos; card Q84, detail Q88, texture-3D Q82, WebP method 6. Đây là các bản preview/đề xuất dùng, chưa được website tham chiếu. Cột giảm dung lượng so với JPEG original.

| Original / mục đích | WebP derivative | Kích thước | Bytes | Giảm dung lượng |
|---|---|---:|---:|---:|
| Hồ Xuân Hương · card | `Ho_Xuan_Huong_card.webp` | 800×600 | 100,838 | 91.9% |
| Hồ Xuân Hương · detail | `Ho_Xuan_Huong_detail.webp` | 1800×1350 | 524,144 | 57.7% |
| Hồ Xuân Hương · texture 3D | `Ho_Xuan_Huong_texture-3d.webp` | 1024×768 | 149,536 | 87.9% |
| Ga Đà Lạt · card | `Ga_Da_Lat_2022_card.webp` | 800×600 | 79,090 | 98.0% |
| Ga Đà Lạt · detail | `Ga_Da_Lat_2022_detail.webp` | 1800×1350 | 374,822 | 90.7% |
| Ga Đà Lạt · texture 3D | `Ga_Da_Lat_2022_texture-3d.webp` | 1024×768 | 104,952 | 97.4% |
| Lâm Viên · card | `Lam_Vien_Pexels_21250288_card.webp` | 960×540 | 194,382 | 91.3% |
| Lâm Viên · detail | `Lam_Vien_Pexels_21250288_detail.webp` | 1920×1080 | 805,838 | 64.0% |
| Lâm Viên · texture 3D | `Lam_Vien_Pexels_21250288_texture-3d.webp` | 1024×576 | 210,754 | 90.6% |

Card WebP variants đã mở/soát trực quan: bố cục vẫn đọc được; không thấy artifact nén rõ ở cỡ card. Bản detail/texture là ảnh WebP riêng theo thông số ở trên; texture chỉ để so sánh thử nghiệm, chưa quyết định cần dùng hay không. Không có bước pixel edit/crop với ảnh gốc.

## Preview

- [Contact sheet duyệt ba ảnh và ghi chú nguồn](anh-de-duyet/previews/Preview-3-Anh-Goc-Moi.png).
- Ba originals giữ nguyên trong `anh-de-duyet/candidates/originals/`.
- Các derivative theo mục đích trong `anh-de-duyet/previews/webp/`.

## Kết luận nguồn và các điểm cần làm trước duyệt

1. **Hồ Xuân Hương:** source URL, Bún bòa, CC0 1.0, Date field 5 June 2025 đã ghi; Commons SHA-1 và local SHA-1 khớp. Nội dung ảnh đúng địa danh. Đủ điều kiện nguồn/quyền cho shortlist, chờ chủ dự án duyệt hình.
2. **Ga Đà Lạt:** source URL, Huynhdat1909, CC BY-SA 4.0 đã ghi. SHA-1 không khớp. Hai lần dùng `fetch_page` để mở direct Original và Commons Special:Redirect đều trả HTTP 500. Không chạy lại curl/wget/urllib theo lệnh dừng trước; công cụ browser download không có trong phiên. Cần đúng binary original từ source để so hash; giữ file hiện tại làm candidate chưa xác minh và không dùng derivatives của nó làm asset cleared. Đã thử tải đúng original vào tên file mới bằng Node native `fetch` (khác curl/wget/urllib), nhưng thất bại `TypeError: fetch failed`; `fetch_page` cho direct original và Special:Redirect cũng trả HTTP 500. Không có file tải dở/không ghi đè original cũ.
3. **Ngày Ga Đà Lạt:** tên file là `...2022.jpg`; Commons Date field ghi 28 May 2023; EXIF DateTime ghi 1980-01-01. Các thông tin này xung đột/không đủ căn cứ để xác định ngày chụp. Báo cáo không khẳng định chụp năm 2023.
4. **Lâm Viên:** Pexels page ghi Phi Long, photo 21250288, 08/04/2024, 4000×2250; source/license link và cách credit ở bảng. SHA-1/SHA-256 local chỉ là fingerprints, không có checksum Pexels để đối chiếu.
5. Chưa tích hợp bất kỳ original hay WebP nào. Ba ảnh chỉ được đưa vào shortlist duyệt theo trạng thái quyền/hash ở trên.

---

# Lô 2 — Kiểm tra 5 ảnh ứng viên mới

## File integrity và đối chiếu nguồn

Đã sao chép nguyên bytes từ năm attachment, giữ đúng filenames như đã nhận. Chạy script `kiem-tra-anh-goc.py`: **5/5 file JPEG mở và giải mã thành công**. Ba file Commons hash khớp; hai ảnh Pexels không có checksum Commons, nên SHA-1/SHA-256 của chúng chỉ là local fingerprints. Nguồn Pexels được đối chiếu theo photo ID, trang tác giả, mô tả địa danh, kích thước và nhìn ảnh; không tuyên bố hash-verified provenance.

| Địa danh / filename giữ nguyên | Định dạng, dimensions, bytes | SHA-256 local | SHA-1 local | Source SHA-1 / result |
|---|---|---|---|---|
| Langbiang — `pexels-tuongchopper-37715411.jpg` | JPEG · 6720×4480 · 3,743,050 B | `d4b75972d8bc7a8cc586bd2e4cac429119f06d01f62cfeafb70eb19c806a280a` | `dfa53598bd97466bddd6ecc57e4c73adde507235` | Pexels không cung cấp checksum; local hashes chỉ fingerprint. |
| Datanla — `pexels-sergk1-15388109.jpg` | JPEG · 6240×4160 · 5,361,661 B | `d85ab050432a0fe520f1d51da1d4b89bf9158cf0c166107b8f52a9cabf950442` | `76a62d8ae02f957bb865231a27e36d90505c95d2` | Pexels không cung cấp checksum; local hashes chỉ fingerprint. |
| Thiền viện Trúc Lâm — `Thiền_viện_Trúc_Lâm_(lầu_chuông_nhìn_thẳng)_(1).jpg` | JPEG · 3024×4032 · 4,754,776 B | `e54d62c5762e12b6fe18f5e0438df86cfef1e7116f74d8715e8ac645d412f4f4` | `d4c7e2f19a196e629b901365a742ea20abff15a7` | Commons `d4c7e2f19a196e629b901365a742ea20abff15a7` · **MATCH**. |
| Dinh Bảo Đại — `Dinh_Bảo_Đại_Đà_Lạt.jpg` | JPEG · 4416×3312 · 3,876,446 B | `67ef43adaecb6bb9c6beaa1d0dbf0ff215d6b164967d9f7489bee23b1585b43f` | `9ba4f5abab87c2fa9d5f15c63d648b335042588a` | Commons `9ba4f5abab87c2fa9d5f15c63d648b335042588a` · **MATCH**. |
| Ga Đà Lạt — `Da_Lat_-_Train_Station.jpg` | JPEG · 4288×2848 · 3,157,263 B | `6a7d59a60c1b1981b65e370d1a598eeabfcb16b9d89aa26bab48efc00368763a` | `989ec48b05645d67dc11ff0429e847a72b6dc90c` | Commons `989ec48b05645d67dc11ff0429e847a72b6dc90c` · **MATCH**. This is separate from the previous mismatching `Ga_Đà_Lạt_2022.jpg`. |

## Nguồn, metadata, credit và đánh giá từng candidate

### 1. Langbiang — conditional

- **Trang nguồn:** [Pexels photo 37715411 — Vibrant Landscape of Lang Biang](https://www.pexels.com/photo/vibrant-landscape-of-lang-biang-da-l-t-37715411/).
- **Original:** `https://images.pexels.com/photos/37715411/pexels-photo-37715411.jpeg?cs=srgb&dl=pexels-tuongchopper-37715411.jpg&fm=jpg`.
- **Tác giả / license:** Tường Chopper · Pexels Free License ([terms](https://www.pexels.com/license/)). Credit khuyến nghị: “Photo by Tường Chopper on Pexels” + link trang ảnh.
- **Ngày:** Pexels page date 22 May 2026; “Taken At” 30 Apr 2026 (matching user-provided capture date).
- **Kích thước nguồn/trang:** 6720×4480; local file matches. Pexels không công bố checksum để đối chiếu.
- **Nhìn ảnh:** cảnh cao nguyên, nhà kính/vườn và ngựa ở tiền cảnh, rõ và giàu màu; không có đỉnh Langbiang nổi bật. Pexels page mô tả địa điểm là “Lang Biang - Đà Lạt” và caption nói landscape of Lang Biang farms. **Conditional**: hợp ảnh cảnh quan vùng Lang Biang; nếu target cần đỉnh núi mang tính biểu tượng, chưa đủ trực quan để khẳng định.

### 2. Thác Datanla — candidate đạt sơ bộ

- **Trang nguồn:** [Pexels photo 15388109 — Waterfall Bao Dai, Lam Dong, Vietnam](https://www.pexels.com/photo/waterfall-bao-dai-lam-dong-vietnam-15388109/).
- **Original:** `https://images.pexels.com/photos/15388109/pexels-photo-15388109.jpeg?cs=srgb&dl=pexels-sergk1-15388109.jpg&fm=jpg`.
- **Tác giả / license:** Serg Alesenko · Pexels Free License ([terms](https://www.pexels.com/license/)). Credit khuyến nghị: “Photo by Serg Alesenko on Pexels” + link trang ảnh.
- **Ngày:** Pexels page date 1 Feb 2023; “Taken At” 30 Jan 2023 (matching user-provided capture date).
- **Kích thước:** 6240×4160 theo Pexels page, local khớp. Không có source checksum.
- **Nhìn ảnh:** thác lớn giữa tán rừng, rõ chủ thể và có khung lá tự nhiên; tương phản sáng-tối mạnh nhưng detail đủ. Pexels caption nêu Datanla Waterfall, Lâm Đồng. **Đạt sơ bộ về địa danh/nguồn/quyền**, chờ chủ dự án duyệt hình.

### 3. Thiền viện Trúc Lâm — candidate đạt sơ bộ

- **Trang nguồn:** [Commons file: Thiền viện Trúc Lâm (lầu chuông nhìn thẳng) (1).jpg](https://commons.wikimedia.org/wiki/File:Thi%E1%BB%81n_vi%E1%BB%87n_Tr%C3%BAc_L%C3%A2m_(l%E1%BA%A7u_chu%C3%B4ng_nh%C3%ACn_th%E1%BA%B3ng)_(1).jpg).
- **Original:** `https://upload.wikimedia.org/wikipedia/commons/2/2a/Thi%E1%BB%81n_vi%E1%BB%87n_Tr%C3%BAc_L%C3%A2m_%28l%E1%BA%A7u_chu%C3%B4ng_nh%C3%ACn_th%E1%BA%B3ng%29_%281%29.jpg`.
- **Tác giả / license:** Phương Huy · CC BY-SA 4.0 ([terms](https://creativecommons.org/licenses/by-sa/4.0/)). Credit: “Phương Huy, Wikimedia Commons, CC BY-SA 4.0” + source/license links; indicate derivative if modified. ShareAlike applies to adaptations.
- **Ngày theo Commons:** 20 Feb 2022, 15:00:43.
- **Kích thước:** 3024×4032 · Commons 4,754,776 B; local dimensions, size and SHA-1 match exactly.
- **Nhìn ảnh:** dọc, cổng/lầu chuông và chuông ở chính giữa; mái/cây che một phần hai bên nhưng kiến trúc vẫn rõ, sắc nét, hợp ảnh chi tiết dọc; card có thể cần contain thay vì crop. **Đạt sơ bộ** source, rights and content; chờ duyệt hình.

### 4. Dinh Bảo Đại — HOLD cho mục tiêu Dinh III

- **Trang nguồn:** [Commons file: Dinh Bảo Đại Đà Lạt.jpg](https://commons.wikimedia.org/wiki/File:Dinh_B%E1%BA%A3o_%C4%90%E1%BA%A1i_%C4%90%C3%A0_L%E1%BA%A1t.jpg).
- **Original:** `https://upload.wikimedia.org/wikipedia/commons/6/68/Dinh_B%E1%BA%A3o_%C4%90%E1%BA%A1i_%C4%90%C3%A0_L%E1%BA%A1t.jpg`.
- **Tác giả / license:** Huy Phương / Commons account Phương Huy · public-domain self-release by uploader (per Commons license statement). Credit không bắt buộc theo PD declaration, nhưng ghi tác giả/Commons link để truy nguyên là tốt.
- **Ngày:** Commons không có Date field. File upload 26 Jul 2011; embedded metadata generation date 7 Jun 2011. Không coi các mốc này là ngày chụp đã xác nhận.
- **Kích thước:** 4416×3312 · Commons 3,876,446 B; local SHA-1 khớp chính xác.
- **Nhìn ảnh:** tòa nhà màu be nhìn qua vườn, cây/đá che hai rìa; đủ rõ nhưng ánh sáng gắt và kiến trúc nhìn không giống rõ hình ảnh nhận diện của Dinh III. Trang chỉ mô tả “Dinh Bảo Đại tại Đà Lạt”, không định danh số III. Dù source/hash và public-domain statement match, **không đạt tiêu chí đúng địa danh cụ thể Dinh Bảo Đại III**; giữ HOLD, không đề xuất sử dụng cho target này.

### 5. Ga Đà Lạt — candidate đạt sơ bộ / thay thế cho file mismatch cũ

- **Trang nguồn:** [Commons file: Da Lat - Train Station.jpg](https://commons.wikimedia.org/wiki/File:Da_Lat_-_Train_Station.jpg).
- **Original:** `https://upload.wikimedia.org/wikipedia/commons/8/81/Da_Lat_-_Train_Station.jpg`.
- **Tác giả / license:** P. Hughes · CC BY 4.0 ([terms](https://creativecommons.org/licenses/by/4.0/)). Credit: “P. Hughes, Wikimedia Commons, CC BY 4.0” + source/license links; indicate changes if made.
- **Ngày theo Commons:** 2015. Local SHA-1 khớp đúng file Commons, không phải file `Ga_Đà_Lạt_2022.jpg` đã mismatch ở batch 1.
- **Kích thước:** 4288×2848 · Commons 3,157,263 B; local dimensions/bytes/hash match.
- **Nhìn ảnh:** mặt tiền Art Deco, ba mái và đồng hồ rõ; cảnh rộng chính diện, ánh sáng rõ, chi tiết tốt. Tiền cảnh có xe và bãi cỏ; bố cục đủ khoảng trống cho card/detail. **Đạt sơ bộ** source, rights and exact content; chờ duyệt hình.

## WebP previews — lô 2

Tạo 15 derivatives riêng trong `anh-de-duyet/previews/webp/` từ originals; không ghi đè originals. RGB, preserve aspect ratio, Lanczos resize; card Q84, detail Q88, texture-3D Q82, WebP method 6. Texture variants chỉ để đánh giá, chưa được dùng trong website.

| Địa danh / mục đích | File WebP | Pixel | Bytes | Giảm so original |
|---|---|---:|---:|---:|
| Langbiang · card | `Langbiang_TuongChopper_37715411_card.webp` | 800×533 | 86,910 | 97.7% |
| Langbiang · detail | `Langbiang_TuongChopper_37715411_detail.webp` | 1800×1200 | 467,304 | 87.5% |
| Langbiang · texture 3D | `Langbiang_TuongChopper_37715411_texture-3d.webp` | 1024×683 | 128,882 | 96.6% |
| Datanla · card | `Datanla_SergAlesenko_15388109_card.webp` | 800×533 | 131,614 | 97.5% |
| Datanla · detail | `Datanla_SergAlesenko_15388109_detail.webp` | 1800×1200 | 712,998 | 86.7% |
| Datanla · texture 3D | `Datanla_SergAlesenko_15388109_texture-3d.webp` | 1024×683 | 190,524 | 96.4% |
| Trúc Lâm · card | `TrucLam_PhuongHuy_BellTower_card.webp` | 450×600 | 85,900 | 98.2% |
| Trúc Lâm · detail | `TrucLam_PhuongHuy_BellTower_detail.webp` | 1012×1350 | 452,658 | 90.5% |
| Trúc Lâm · texture 3D | `TrucLam_PhuongHuy_BellTower_texture-3d.webp` | 768×1024 | 214,204 | 95.5% |
| Dinh Bảo Đại · card | `DinhBaoDai_HuyPhuong_2011_card.webp` | 800×600 | 104,228 | 97.3% |
| Dinh Bảo Đại · detail | `DinhBaoDai_HuyPhuong_2011_detail.webp` | 1800×1350 | 488,090 | 87.4% |
| Dinh Bảo Đại · texture 3D | `DinhBaoDai_HuyPhuong_2011_texture-3d.webp` | 1024×768 | 146,954 | 96.2% |
| Ga Đà Lạt · card | `GaDaLat_PHughes_2015_card.webp` | 800×531 | 108,658 | 96.6% |
| Ga Đà Lạt · detail | `GaDaLat_PHughes_2015_detail.webp` | 1800×1196 | 620,122 | 80.4% |
| Ga Đà Lạt · texture 3D | `GaDaLat_PHughes_2015_texture-3d.webp` | 1024×680 | 158,992 | 95.0% |

## Contact sheet, quality and delivery status

- Contact sheet gồm 5 ảnh thật, ghi rõ tên địa danh, tác giả/license và trạng thái candidate: [ContactSheet-5-Anh-DotB.png](anh-de-duyet/previews/ContactSheet-5-Anh-DotB.png). Preview hiển thị ảnh card WebP; originals được giữ nguyên.
- **Đạt sơ bộ:** Datanla (Serg Alesenko), Trúc Lâm (Phương Huy), Ga Đà Lạt (P. Hughes).
- **Conditional:** Langbiang (Tường Chopper) — ảnh vùng Lang Biang farms, không nổi bật đỉnh núi.
- **Hold / không đạt cho mục tiêu Dinh III:** ảnh Huy Phương xác định Dinh Bảo Đại ở Đà Lạt nhưng không chỉ ra Dinh III; nội dung mục tiêu chưa đủ chính xác.
- Nén WebP nhìn qua previews không lộ artifact rõ ở cỡ card; tỷ lệ giảm dung lượng cao vì kích thước derivative nhỏ hơn originals. Script xác nhận **15/15 WebP derivatives mở/giải mã được**. Đây là đánh giá thị giác ở preview, không phải phân tích master pixel hoặc browser rendering.
- Không tích hợp ảnh/WebP vào site; không sửa asset website, HTML/CSS/JS/data/texture; không xóa ảnh; không commit/push. Chờ duyệt.
