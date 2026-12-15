# Báo cáo ảnh Đợt 4 — Langbiang và Crazy House

**Cập nhật:** 12/12/2026 UTC · **Originals:** lưu nguyên byte trong `anh-de-duyet/candidates/originals/` · **Chưa tích hợp, chưa commit/push.**

## Kiểm tra binary / nguồn

Cả hai JPEG giải mã thành công; dimensions, bytes và SHA đã đo từ file local. Commons API `imageinfo` cho SHA-1 trùng với cả hai file local: **2/2 MATCH**.

| File attachment (giữ nguyên) | Định dạng · pixel · bytes | SHA-256 | SHA-1 local = Commons |
|---|---|---|---|
| `Langbiang_Mountain_(August_6,_2018)_(30157439748).jpg` | JPEG · 4160×3120 · 4,124,411 B | `5874e723c62529ba5e0d54828b3fc55ab417cdcab9d2ea5153d60474badfcf7b` | `56477477df31b3c904a9f9437eab966762b93002` — **MATCH** |
| `Crazy_House_in_Da_Lat_-_panoramio.jpg` | JPEG · 6153×4781 · 9,713,885 B | `2827ade2011789aa497d111cf4c3792a1f5a017e4138c87f8d80283ef4a0afb5` | `a2750e794fbc6ca5ace2be6bad0c11d30dec9fab` — **MATCH** |

### Langbiang — ĐẠT SƠ BỘ

- [Commons file page](https://commons.wikimedia.org/wiki/File:Langbiang_Mountain_(August_6,_2018)_(30157439748).jpg) xác nhận ảnh Langbiang Mountain; nguồn Flickr `khangggtheincred`/Damian Vo, tác giả **Damian Vo**.
- Commons Date: **6 August 2018, 15:51**; kích thước và dung lượng trang khớp local.
- License [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Credit: **“Damian Vo, Wikimedia Commons, CC BY-SA 2.0”**, cùng link nguồn/license; nêu rõ thay đổi nếu có. Remix/adaptation phải được phát hành theo cùng hoặc license tương thích.
- Quan sát: vùng nhìn rộng từ cao điểm, thung lũng/đồi phủ nhà kính phía dưới, biển chữ LANGBIANG rất rõ nhận diện điểm đến. Hình 4:3, trời mây sáng lớn và tương phản hơi phẳng; nội dung đúng, độ phân giải cao, đủ cho card và detail. **Đạt sơ bộ**, không xóa cảnh quan đô thị/nông nghiệp thành giả định đỉnh núi hoang sơ.

### Crazy House — CONDITIONAL, không tự động HOLD

- [Commons file page](https://commons.wikimedia.org/wiki/File:Crazy_House_in_Da_Lat_-_panoramio.jpg) xác nhận Crazy House ở Đà Lạt; tác giả ảnh **Michael Karavanov**, Panoramio source được Commons ghi nhận; Date **8 January 2015**.
- Local khớp API Commons 6153×4781, 9,713,885 B và SHA-1. License ảnh nhiếp ảnh gia: [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Credit: **“Michael Karavanov, Wikimedia Commons, CC BY-SA 3.0”**, link source/license, ghi thay đổi. Nếu derivative được xem là adaptation, ShareAlike yêu cầu cùng hoặc tương thích license.
- Quan sát: ảnh góc cao/panorama bao gồm lối đi, các khối tạo hình dạng hang/cành cây, phần công trình và thành phố phía sau; rất dễ nhận diện Crazy House, độ phân giải lớn, bố cục nhiều chi tiết. Góc cạnh và một số vùng sáng gắt nhưng hợp ảnh giới thiệu địa danh.

#### Phân tích riêng hai lớp quyền đối với Crazy House (không phải tư vấn pháp lý)

1. **Ảnh chụp:** Commons ghi CC BY-SA 3.0 cho tác phẩm nhiếp ảnh Michael Karavanov. Đây là quyền của nhiếp ảnh gia; phải ghi credit/license và tuân thủ ShareAlike nếu bản sử dụng/biến đổi thuộc phạm vi điều khoản.
2. **Công trình kiến trúc:** license của ảnh không tự cấp quyền của tác giả/chủ thể quyền đối với kiến trúc. Người dùng xác định website chỉ cung cấp thông tin/giới thiệu địa danh, không bán dịch vụ, quảng cáo, kiếm tiền hoặc tiếp thị sản phẩm. Theo Điều 25 khoản 1 điểm h Luật SHTT sửa đổi 2022, ngoại lệ được nêu cho chụp ảnh/truyền hình tác phẩm kiến trúc trưng bày tại nơi công cộng nhằm giới thiệu hình ảnh, không nhằm mục đích thương mại; khoản 2 yêu cầu không mâu thuẫn khai thác bình thường và không gây thiệt hại bất hợp lý cho lợi ích hợp pháp. Mục đích phi thương mại do người dùng mô tả là yếu tố có lợi, nhưng không tự quyết định tất cả điều kiện.
3. **Điểm cần thận trọng:** khoản 3 Điều 25 nói việc sao chép theo khoản 1 không áp dụng đối với tác phẩm kiến trúc. Mối quan hệ giữa điểm h (chụp ảnh/giới thiệu) và giới hạn sao chép ở khoản 3, cùng việc lưu trữ/đăng một ảnh độ phân giải cao lên web, có thể cần diễn giải pháp lý cụ thể; không thể khẳng định ngoại lệ bao trùm mọi hành vi sao chép/đăng tải hay miễn toàn bộ quyền kiến trúc. Cũng không đồng nhất việc chụp tại nơi công cộng với việc tái sử dụng ảnh từ nguồn khác.
4. **Đề xuất trạng thái:** **Conditional / cần xác nhận phạm vi quyền kiến trúc trước tích hợp**. Không gắn nhãn HOLD chỉ vì có kiến trúc; cũng không tuyên bố đã được miễn quyền. Trước phát hành, lưu lại cơ sở xác nhận rằng ảnh chụp/đăng trong phạm vi giới thiệu phi thương mại tại nơi công cộng phù hợp Điều 25(1)(h), hoặc xin phép chủ thể quyền kiến trúc/ý kiến pháp lý. Thực hiện đúng CC BY-SA của nhiếp ảnh gia trong mọi trường hợp.

Căn cứ tham khảo: [Luật số 07/2022/QH15, Điều 25 (toàn văn)](https://vanban.vcci.com.vn/luat-so-huu-tri-tue-sua-doi-2022); [văn bản Điều 25 hiển thị trên Cục Quản lý thị trường Lạng Sơn](https://langson.dms.gov.vn/en/tin-chi-tiet/-/chi-tiet/mot-so-%C4%91iem-moi-cua-luat-so-huu-tri-tue-sua-%C4%91oi-2022-48099-2503.html). Cần xác minh văn bản hợp nhất/hiệu lực hiện hành và xin tư vấn phù hợp nếu quyết định phát hành.

## WebP preview và contact sheet

Tạo riêng từ original, không ghi đè binary. RGB, giữ tỉ lệ, resize Lanczos; card Q84, detail Q88, texture-3D Q82, WebP method 6. Chuyển đổi/resize là thay đổi kỹ thuật; chưa tích hợp.

| Mục đích | Langbiang | Kích thước / bytes | Crazy House | Kích thước / bytes |
|---|---|---:|---|---:|
| Card | `Langbiang_DamianVo_2018_card.webp` | 960×720 · 117,432 B | `CrazyHouse_MichaelKaravanov_2015_card.webp` | 960×746 · 185,920 B |
| Detail | `Langbiang_DamianVo_2018_detail.webp` | 1920×1440 · 487,756 B | `CrazyHouse_MichaelKaravanov_2015_detail.webp` | 1920×1492 · 728,218 B |
| Texture 3D | `Langbiang_DamianVo_2018_texture-3d.webp` | 1024×768 · 118,030 B | `CrazyHouse_MichaelKaravanov_2015_texture-3d.webp` | 1024×796 · 188,762 B |

Hai ảnh: [ContactSheet-2-Anh-Dot4.png](anh-de-duyet/previews/ContactSheet-2-Anh-Dot4.png). Tổng quan chín địa danh: [ContactSheet-9-Dia-Danh.png](anh-de-duyet/previews/ContactSheet-9-Dia-Danh.png). Contact sheet 9 giữ trạng thái conditional/hold như hồ sơ trước, không biến thành quyết định tích hợp.

## Kiểm tra sơ bộ bộ 9 / không phát hành thay đổi site

| Địa danh | Asset hiện đang trỏ trong `data/dalat.js` | Đường dẫn tồn tại? | Candidate/hồ sơ được rà hiện tại |
|---|---|---|---|
| Hồ Xuân Hương | `images/xuanhuong.webp` | Có | Bún bòa · CC0 1.0 · exact Commons SHA-1 match; đạt sơ bộ |
| Quảng trường Lâm Viên | `images/lamvien.webp` | Có | Phi Long/Pexels 21250288 · không có source digest; đạt sơ bộ source/content, chưa digest-verified |
| Langbiang | `images/langbiang.webp` | Có | Damian Vo 2018 · CC BY-SA 2.0 · exact Commons SHA-1 match; đạt sơ bộ. Pexels Tường Chopper vẫn conditional, không nâng trạng thái |
| Đồi chè Cầu Đất | `images/caudat.webp` | Có | Nhat Tien Huynh/Unsplash conditional: không có source checksum, lệch ngày đăng giữa thông tin gửi và trang |
| Ga Đà Lạt | `images/ga.webp` | Có | P. Hughes 2015 · CC BY 4.0 candidate có hash match; **không dùng file `Ga_Đà_Lạt_2022.jpg` mismatch** |
| Dinh Bảo Đại III | `images/dinh.webp` | Có | Sandra Cohen-Rose & Colin Rose · CC BY-SA 2.0 · exact Commons SHA-1 match; đạt sơ bộ |
| Thác Datanla | `images/datanla.webp` | Có | Serg Alesenko/Pexels conditional/pass sơ bộ theo source, không có source digest |
| Crazy House | `images/crazy.webp` | Có | Michael Karavanov · CC BY-SA 3.0 · exact photo hash; conditional riêng quyền công trình kiến trúc |
| Thiền viện Trúc Lâm | `images/truclam.webp` | Có | Phương Huy · CC BY-SA 4.0 · exact Commons SHA-1 match; đạt sơ bộ |

Đã kiểm tra tồn tại của 9 đường dẫn asset đang khai báo, không sửa site/data hay binary. Kiểm tra này **không** xác nhận ảnh trong từng asset webp là candidate tương ứng; cần đối chiếu hash/ảnh hiện hữu từng asset. Chưa chạy browser desktop/mobile trong lượt này, chưa thay metadata/credit trong site. Không thể báo “sẵn sàng phát hành” cho tới khi Crazy House được giải quyết quyền công trình, các mapping asset được đối chiếu hình/hash, và kiểm thử desktop/mobile thực tế hoàn tất. Không commit/push; chờ báo cáo cuối và xác nhận người dùng.
