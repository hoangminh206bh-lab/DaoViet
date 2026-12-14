# Báo cáo kiểm thử — bổ sung bố cục trang chi tiết địa danh

**Dự án:** Dạo Việt
**Branch:** `arena/6025a152-daoviet`
**Phạm vi:** card nội dung cuối hàng, khung Nguồn tham khảo, kiểm thử 3 trang mẫu.
**PR:** [#4 — Polish Dạo Việt homepage and public photo credits](https://github.com/hoangminh206bh-lab/DaoViet/pull/4), đang mở và chưa merge. Các thay đổi website được mô tả trong báo cáo hiện nằm trên branch `arena/6025a152-daoviet`; `main` chưa nhận các thay đổi code/ảnh này.

## Kết quả tóm tắt

- **Bố cục:** đã chỉnh trong `css/diadanh.css`. Card nội dung lẻ cuối hàng trải đủ hai cột; card phía trên giữ bố cục hai cột. Trên mobile, lưới nội dung vẫn một cột.
- **Nguồn tham khảo:** giữ nguyên vị trí cuối trang và dữ liệu. Khung có nền vàng ấm rất nhạt; danh sách xếp 2 cột trên desktop và 1 cột ở 720px trở xuống.
- **Gợi ý trải nghiệm:** ở sau phần hero (đoạn giới thiệu + ảnh chính), trước mục 01; nội dung nguyên vẹn. Template không sinh ô nếu thiếu ghi chú.
- **Cập nhật đợt ảnh bổ sung:** đã tích hợp ảnh phụ thứ hai đủ 9/9 địa danh: Hồ Xuân Hương, Quảng trường Lâm Viên, Langbiang, Cầu Đất, Ga Đà Lạt, Dinh Bảo Đại III, Datanla, Thung lũng Tình Yêu và Thiền viện Trúc Lâm. Ảnh chính và ảnh phụ thứ nhất được giữ nguyên.
- **Gallery:** template hiển thị đúng hai ảnh phụ trong một lưới; desktop hai cột, mobile một cột dưới 720px. Kích thước hiển thị hai ảnh bằng nhau, `object-fit: contain` tránh crop mạnh. Không hiện chuỗi kỹ thuật modification trong credit phụ. Đã chụp thêm 6 screenshot cụm ảnh cho ba trang mới ở desktop/mobile.
- **Ảnh 34 asset hiện hữu:** không mở lại nhiệm vụ rà soát, không thay hoặc xóa ảnh cũ.
- **Camera/tour 3D/data chữ:** không chỉnh sửa.

## Kiểm thử trình duyệt

Đã chạy trang chi tiết bằng Chromium headless thật, chụp viewport **390×844** và **1366×768**. Kiểm tra ba trường hợp được yêu cầu:

1. **LM-8 — Thung lũng Tình Yêu**.
2. **Thiền viện Trúc Lâm** — gợi ý trải nghiệm dài nhất trong dữ liệu hiện tại (286 ký tự).
3. **Quảng trường Lâm Viên** — ít nguồn tham khảo nhất (1 nguồn).

Kết quả browser assertions:

- Gợi ý nằm sau hero và trước mục 01, không chồng lên ảnh.
- Card cuối trải hàng khi số card nội dung là lẻ (đã xác nhận cho LM-8 và Quảng trường Lâm Viên); các trang có số card chẵn không bị áp dụng nhầm.
- Khung nguồn phủ toàn bộ chiều rộng nội dung; danh sách là 1 cột ở 390px và 2 cột ở 1366px.
- Không phát hiện tràn ngang ở các viewport đã chụp.
- Gợi ý rỗng không tạo ô trong kiểm tra render trước đó.
- Sáu screenshot của ba trang kiểm thử mẫu (mỗi trang desktop/mobile) có kích thước pixel đúng và mở được. Tổng bộ bàn giao hiện có **20 PNG** (12 screenshot cũ + 2 Cầu Đất + 6 gallery mới).

## Ảnh chụp thật

### LM-8 — Thung lũng Tình Yêu

- 390×844: [Mở/tải PNG](reports/screenshots/lm8-390x844.png)
- 1366×768: [Mở/tải PNG](reports/screenshots/lm8-1366x768.png)

### Gợi ý dài nhất — Thiền viện Trúc Lâm

- 390×844: [Mở/tải PNG](reports/screenshots/truclam-390x844.png)
- 1366×768: [Mở/tải PNG](reports/screenshots/truclam-1366x768.png)

### Ít nguồn nhất — Quảng trường Lâm Viên

- 390×844: [Mở/tải PNG](reports/screenshots/lamvien-390x844.png)
- 1366×768: [Mở/tải PNG](reports/screenshots/lamvien-1366x768.png)

## Ảnh chụp bổ sung — phần cuối trang

Các ảnh dưới đây được chụp thật bằng Chromium ở viewport đúng kích thước, đã cuộn đến card nội dung cuối và khung Nguồn tham khảo. Chúng được kiểm tra để xác nhận card cuối, nền nguồn và cách chia cột đều nhìn thấy trong khung hình.

- LM-8, 390×844: [PNG](reports/screenshots/lm8-bottom-390x844.png)
- LM-8, 1366×768: [PNG](reports/screenshots/lm8-bottom-1366x768.png)
- Thiền viện Trúc Lâm, 390×844: [PNG](reports/screenshots/truclam-bottom-390x844.png)
- Thiền viện Trúc Lâm, 1366×768: [PNG](reports/screenshots/truclam-bottom-1366x768.png)
- Quảng trường Lâm Viên, 390×844: [PNG](reports/screenshots/lamvien-bottom-390x844.png)
- Quảng trường Lâm Viên, 1366×768: [PNG](reports/screenshots/lamvien-bottom-1366x768.png)

## Tình trạng hoàn thành ảnh

Không còn địa danh nào thiếu ảnh phụ thứ hai trong đợt này. Ba ảnh mới cuối cùng — P. Hughes (Hồ Xuân Hương), Damian Vo (Quảng trường Lâm Viên) và Diane Selwyn (Thung lũng Tình Yêu) — được tích hợp từ các attachment gốc do người dùng cung cấp, không dùng thumbnail tìm kiếm.

## Ảnh đã tích hợp trong đợt này

Mỗi ảnh gốc giữ nguyên trong `images/source-attributions/`; WebP mới được tạo theo tỉ lệ gốc, giảm chiều dài tối đa xuống 1.400 px, không phóng nội suy. Alt, caption, tác giả, trang nguồn và license được ghi trong `data/dalat.js`.

| Địa danh | Tệp WebP phụ mới | Ảnh/tác giả | License | Trang nguồn |
|---|---|---|---|---|
| Hồ Xuân Hương | `images/detail-secondary-2/xuanhuong.webp` | `Da Lat - Xuan Huong Lake.jpg` · P. Hughes | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Da_Lat_-_Xuan_Huong_Lake.jpg) |
| Quảng trường Lâm Viên | `images/detail-secondary-2/lamvien.webp` | `Lâm Viên square (August 7, 2018) (29079784067).jpg` · Damian Vo | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:L%C3%A2m_Vi%C3%AAn_square_(August_7,_2018)_(29079784067).jpg) |
| Núi Langbiang | `images/detail-secondary-2/langbiang.webp` | Langbiang Mountain (2018) · Damian Vo | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Langbiang_Mountain_(August_6,_2018)_(30157439748).jpg) |
| Đồi chè Cầu Đất | `images/detail-secondary-2/caudat.webp` | `Che-cau-dat-da-lat.jpg` · Thebell1992 | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Che-cau-dat-da-lat.jpg) |
| Ga Đà Lạt | `images/detail-secondary-2/ga.webp` | `Da Lat - Train Station.jpg` · P. Hughes | CC BY 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Da_Lat_-_Train_Station.jpg) |
| Dinh Bảo Đại III | `images/detail-secondary-2/dinh.webp` | `Dinh Bao Dai III - 23047655302.jpg` · Sandra Cohen-Rose and Colin Rose | CC BY-SA 2.0 | [Commons](https://commons.wikimedia.org/wiki/File:Dinh_Bao_Dai_III_-_23047655302.jpg) |
| Thác Datanla | `images/detail-secondary-2/datanla.webp` | Waterfall Bao Dai, Lam Dong, Vietnam · Serg Alesenko | Pexels License | [Pexels](https://www.pexels.com/photo/waterfall-bao-dai-lam-dong-vietnam-15388109/) · [license](https://www.pexels.com/license/) |
| Thung lũng Tình Yêu | `images/detail-secondary-2/thunglungtinhyeu.webp` | `Valley of Love 02.jpg` · Diane Selwyn | Public Domain (PD-self) | [Commons](https://commons.wikimedia.org/wiki/File:Valley_of_Love_02.jpg) |
| Thiền viện Trúc Lâm | `images/detail-secondary-2/truclam.webp` | Lầu chuông · Phương Huy | CC BY-SA 4.0 | [Commons](https://commons.wikimedia.org/wiki/File:Thi%E1%BB%81n_vi%E1%BB%87n_Tr%C3%BAc_L%C3%A2m_(l%E1%BA%A7u_chu%C3%B4ng_nh%C3%ACn_th%E1%BA%B3ng)_(1).jpg) |

Cầu Đất dùng chính attachment đã nhận; gốc 600×397 px, WebP giữ nguyên 600×397 px (không crop/phóng). Ảnh mới không thay main hoặc ảnh phụ cũ. CC BY-SA/CC BY attribution hiển thị liên kết nguồn và license dưới từng caption.

## Kiểm thử đợt ảnh

- Chromium headless chạy cả 9 trang ở hai viewport (18 tổ hợp desktop/mobile): cả 18 gallery có đúng 2 ảnh, hai file đều tải được, alt/caption hiện đầy đủ; ảnh phụ mới có credit, trang nguồn và license link. Không còn chuỗi kỹ thuật `WebP derivative`, `upscaling` hay `crop` hiển thị trong caption phụ.
- Ảnh phụ có cùng kích thước hiển thị trong từng breakpoint; desktop 2 cột, mobile 1 cột; không có overflow ngang. Ảnh chính và ảnh phụ cũ được xác nhận giữ nguyên.
- `node --check js/diadanh.js`, `node --check data/dalat.js`, `git diff --check` và kiểm tra asset đều PASS.
- Giữ nguyên 12 ảnh đầu/cuối cũ và 2 screenshot Cầu Đất. Chụp thêm 6 screenshot gallery cho Hồ Xuân Hương, Quảng trường Lâm Viên và Thung lũng Tình Yêu ở 1366×768 và 390×844. Không thay nội dung chữ/thứ tự địa danh; không sửa 3D.

## Ảnh chụp cụm ảnh — ba trang mới hoàn thiện

- Hồ Xuân Hương: [desktop 1366×768](reports/images/xuanhuong-gallery-1366x768.png) · [mobile 390×844](reports/images/xuanhuong-gallery-390x844.png)
- Quảng trường Lâm Viên: [desktop 1366×768](reports/images/lamvien-gallery-1366x768.png) · [mobile 390×844](reports/images/lamvien-gallery-390x844.png)
- Thung lũng Tình Yêu: [desktop 1366×768](reports/images/thunglungtinhyeu-gallery-1366x768.png) · [mobile 390×844](reports/images/thunglungtinhyeu-gallery-390x844.png)

## Trạng thái bàn giao

Bộ bàn giao có **20 screenshot PNG**: 12 ảnh cũ (6 đầu trang, 6 cuối trang), 2 ảnh gallery Cầu Đất, và 6 ảnh gallery cho Hồ Xuân Hương, Quảng trường Lâm Viên, Thung lũng Tình Yêu (mỗi trang desktop/mobile). Ba ảnh mobile gallery mới nhất được chụp sau khi `img.decode()` hoàn tất và xác nhận `naturalWidth > 0`. Contact sheet `images/contact-sheet-anh-phu-tien-do.jpg` đủ 9 địa danh, không còn ô chờ. Cả 9 địa danh đã có hai ảnh phụ. **Lưu ý phiên bản:** thay đổi website được kiểm thử nằm trên branch `arena/6025a152-daoviet`; PR #4 vẫn mở, chưa merge; do đó không được hiểu rằng `main` đã có các thay đổi website này.
