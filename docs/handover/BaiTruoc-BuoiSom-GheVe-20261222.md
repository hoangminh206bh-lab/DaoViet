# Bãi Trước — gợi ý “Buổi sớm nhìn ghe về” (22/12/2026)

**Trạng thái:** đã tích hợp vào trang chi tiết Bãi Trước (`bai-truoc`), 5 ngôn ngữ. Không tạo ID mới, không thay ảnh chính, không đổi bản đồ 7 ghim hay tour 3D.

## 1. Nội dung đã thêm

| Vị trí trên trang | Câu tiếng Việt (nguồn của bản dịch) |
|---|---|
| “Gợi ý trải nghiệm từ Dạo Việt” | Buổi sớm nhìn ghe về: có hôm ghe nhỏ cập bờ Bãi Trước và ngư dân gỡ cá khỏi lưới trước khi đưa ra chợ. Đây là hoạt động tự phát của ngư dân, không có giờ cố định cho khách. |
| “Lưu ý chuẩn bị (gợi ý Dạo Việt)” | Quan sát cảnh ghe về từ lối dạo công cộng; không bước vào chỗ kéo lưới hoặc bốc cá. |
| “Tìm hiểu thêm” (có trích dẫn) | Phóng sự SGGP ngày 13/11/2026 ghi cảnh ghe nhỏ ở Bãi Trước ra khơi khoảng 4–5 giờ và về bờ khoảng 6 giờ trong mùa cá trích trái vụ; lịch thay đổi theo ngày và theo mùa. |

Bản dịch en / zh-Hans / ko / ja nằm trong `data/place-content.js` (khoá là nguyên câu tiếng Việt, đúng quy ước của tệp).

## 2. Nguồn

| Nguồn | Dùng cho | Không dùng cho |
|---|---|---|
| [Rộn ràng mùa cá trích trái vụ ở biển Vũng Tàu](https://www.sggp.org.vn/ron-rang-mua-ca-trich-trai-vu-o-bien-vung-tau-post881565.html) — SGGP, 13/11/2026 | Ghe nhỏ ra khơi khoảng 4–5 giờ, về bờ khoảng 6 giờ, ngư dân kéo lưới/gỡ cá rồi đưa ra chợ | Hứa hẹn giờ tàu, số lượng cá, giá bán |
| [Pexels 36798880](https://www.pexels.com/photo/vietnamese-fishermen-pulling-seafood-cart-on-beach-36798880/) — Thien Le Duy, chụp 22/01/2026 tại Vũng Tàu, 7340 × 4894, Pexels License | Chỉ đối chiếu bối cảnh nghề chài ven bờ | **Không dùng làm ảnh trong repo** |

Bản ghi nguồn trong dữ liệu: `sggp_bai_truoc_ghe_ve_2026` (đã thêm vào `data.sources` và `places[bai-truoc].sources`, có `publishedOn` và `scope`).

Hoạt động này là việc của ngư dân, thay đổi theo ngày và theo mùa; trang không hẹn giờ, không mô tả như hoạt động có tổ chức cho khách.

## 3. Ảnh bổ sung: không đưa vào repo

Đề xuất có nhắc ảnh Thien Le Duy (Pexels). Lượt này **không** thêm ảnh vì:

- Môi trường làm việc không tải được binary từ `images.pexels.com` (TLS bị chặn), nên không thể kiểm tra kích thước/SHA-256 của đúng tệp trước khi đưa vào repo.
- Nếu dùng, chú thích bắt buộc là **“Nghề chài ven bờ Vũng Tàu”**, ghi tác giả Thien Le Duy · Pexels · Pexels License, và **không** được ghi ảnh chụp tại Bãi Trước hay Xóm Lưới vì nguồn chỉ xác nhận “Vũng Tàu”.

Trang Bãi Trước vì vậy giữ đúng hai ảnh đã duyệt trước đó: ảnh chính `images/vung-tau/bai-truoc-2022.webp` (NDTK08, CC BY 4.0) và ảnh phụ `images/vung-tau/bai-truoc-tu-lieu.webp` (Hữu Sơn, public domain).

## 4. Phạm vi giữ nguyên

- 14 địa danh Vũng Tàu, không ID mới; `bai-truoc` vẫn nhóm `bien-do-pho`.
- Bản đồ ảnh 7 ghim và tour 3D 15 điểm không đổi.
- Ảnh chính, ảnh phụ, toạ độ tham khảo và trạng thái xác minh của Bãi Trước không đổi.

## 5. Kiểm thử

`scripts/qa-bai-truoc-ghe-ve-browser.cjs` mở trang ở 5 ngôn ngữ × 390/1366 và kiểm:

- gợi ý buổi sớm nằm trong mục trải nghiệm, câu lưu ý nằm trong mục chuẩn bị, thông tin SGGP nằm trong “Tìm hiểu thêm” kèm trích dẫn `#nguon-sggp_bai_truoc_ghe_ve_2026` và liên kết nguồn cuối trang;
- ảnh chính không đổi, thư viện vẫn một ảnh phụ (không thêm ảnh);
- không còn câu tiếng Việt trên bản dịch, không tràn ngang, không lỗi JavaScript;
- dữ liệu vẫn 14 địa danh và đúng hai ảnh đã duyệt.

Đã chứng minh test “cắn” bằng hai phép phá (để nguyên câu tiếng Việt ở bản ja; đổi ảnh chính sang ảnh phụ) rồi phục hồi.
