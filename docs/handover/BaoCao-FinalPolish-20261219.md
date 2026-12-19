# Dạo Việt — Final Polish & Stability

Ngày: 19/12/2026 (giờ Việt Nam) · Nhánh: `arena/64b563e4-daoviet` (nhánh Arena ghim cho PR #33)
Nền: `main` tại **`d440633`** (đã `git merge --ff-only` vào nhánh làm việc, không sửa `main`)
Checkpoint tích hợp từ nhánh rà soát: **`ab9817d`** (`review/vung-tau-spatial-direct-20261219`)

## 0. Tóm tắt

- Bản đồ Vũng Tàu đã chuyển từ **sơ đồ địa hình xám** sang **ba ảnh thật** (flycam Pexels + hai ảnh Wikimedia Commons), có tác giả – giấy phép – liên kết gốc.
- **Năm địa danh** được đối chiếu trực tiếp trên ảnh; **ba địa danh** không nhận diện được trên các góc ảnh hiện có nên **không đặt ghim**, mở từ danh sách với ghi chú rõ ràng. Không có ghim giả.
- **Chuyển cảnh xuyên không gian** hai chiều chạy trên trang thật (không iframe): bấm ghim → camera tiến → không gian mở → trang chi tiết → nút trở về → không gian thu lại → bản đồ khôi phục đúng góc nhìn, điểm đang chọn và vị trí cuộn.
- **Animation trang chủ chạy lại sau reload** và khi quay lại bằng history; đã bỏ điều kiện `sessionStorage`.
- **Ngôn ngữ được ghi nhớ** và nói rõ phần chưa dịch; **chưa hoàn tất dịch 5 ngôn ngữ cho toàn bộ website** — xem mục 6.

## 1. Tiếp quản mã nguồn

- `git fetch`, xác nhận `origin/main = d440633`; nhánh làm việc nhanh chóng tua lên đúng `d440633` (fast-forward, không ghi đè lịch sử, không rebase).
- Tích hợp từ `ab9817d`: ba ảnh đã kiểm giấy phép, toạ độ điểm đã đối chiếu, ý tưởng “đến nơi bằng không gian ảnh”. **Không** dùng lại kiến trúc iframe của bản thử.
- Không xoá `prototype-vung-tau-photo-map/` (giữ làm nghiên cứu) nhưng loại khỏi bản phát hành bằng `_config.yml` → `prototype-vung-tau-photo-map`.
- Backup/tag, 23 địa danh, tour 3D Đà Lạt, planner, yêu thích, liên hệ, dữ liệu và nguồn ảnh cũ giữ nguyên. `origin/main` không bị đụng.

## 2. Bản đồ ảnh Vũng Tàu

### 2.1 Ảnh nền

| Góc nhìn | Tệp | Nguồn | Giấy phép |
|---|---|---|---|
| Bãi Sau nhìn về Núi Nhỏ | `images/photo-map/bai-sau-flycam.webp` | Pexels 33769104, Toàn BDS | Giấy phép Pexels |
| Bãi Trước từ Bạch Dinh | `images/photo-map/bai-truoc-tu-bach-dinh.webp` | Wikimedia Commons, Hoangvantoanajc (2010) | CC BY-SA 3.0 |
| Bạch Dinh | `images/photo-map/bach-dinh-flycam.webp` | Wikimedia Commons, Khanhngujen (2018) | Phạm vi công cộng |

Chi tiết nguồn, ảnh gốc và cách đối chiếu: `docs/handover/Nguon-Anh-Ban-Do-Vung-Tau.md`.

**Vì sao không phải một ảnh 4K duy nhất:** môi trường soạn thảo chỉ tải được ảnh qua công cụ tìm ảnh (không mở được `images.pexels.com`/`upload.wikimedia.org` bằng lệnh), nên không lấy được khung 4K gốc; các ứng viên Getty/Shutterstock không dùng được vì giấy phép, ảnh flycam thương mại Việt Nam chưa có văn bản cho phép. Vì vậy chọn phương án đã được chỉ thị cho phép: **một không gian thống nhất, nhiều góc nhìn thật, một chạm cho cả tám địa danh**, ghi rõ giới hạn.

### 2.2 Ghim và đối chiếu

- Ghim: Bãi Sau (0.348, 0.565); Mũi Nghinh Phong (0.305, 0.049); Bãi Trước (0.171, 0.472); Hải đăng Vũng Tàu (0.545, 0.253); Bạch Dinh (0.496, 0.494) — toạ độ ảnh tính theo tỉ lệ 0–1 của đúng khung ảnh.
- Đối chiếu **hướng và thứ tự** với `location.coordinates` trong `data/vung-tau.js` (ví dụ Mũi Nghinh Phong 10.3205/107.0837 nằm nam–tây nam Bãi Sau 10.3427/107.0960; Hải đăng 10.3341/107.0777 đông nam Bãi Trước). Không dùng toạ độ để nội suy điểm ảnh.
- Ba địa danh **không** có ghim: Tháp – Quảng trường Tam Thắng, Tượng Chúa Kitô Vua, Đình thần Thắng Tam. Lý do ghi ngay trong bảng chọn.
- Chọn từ danh sách mà điểm nằm ở góc nhìn khác thì **tự chuyển góc nhìn và tự đưa camera tới điểm** — không phải đổi góc rồi tìm ghim lần hai.

### 2.3 Giao diện

- Khung ảnh là trung tâm; camera tiến 2.05× (máy tính) / 1.42× (điện thoại) tới điểm đang chọn, có nút “⤢ Toàn cảnh”.
- Thanh bên: lọc theo 3 nhóm chủ đề, thẻ thông tin (ảnh, nhóm, mô tả ngắn, ghi chú định vị), nút “Bước vào không gian”, “Thêm vào lịch trình”, nút yêu thích dùng chung `DAO_VIET_FAVORITES`, liên kết chi tiết thường (chạy khi tắt JavaScript).
- Ghi công ảnh nằm ngay trên ảnh, có liên kết giấy phép; không che chủ thể.

## 3. Chuyển cảnh xuyên không gian

### 3.1 Kiến trúc

- `js/spatial-transition.js` + `css/spatial.css`, **không iframe**, không thư viện ngoài, không WebGL.
- Một lớp phủ duy nhất dùng chính ảnh của góc nhìn đang xem (nên hai chiều liền mạch, không có ảnh lạ).
- Trạng thái `phase` (`idle`/`forward`/`back`) chặn bấm lặp; mọi hẹn giờ bị huỷ khi rời trang; lớp phủ tự xoá.
- Ảnh và trang đích được **tải trước** (`new Image()` + `decode()`, `prefetch`), quá hạn 1,1 s vẫn đi tiếp và để trang chi tiết xử lý lỗi mạng của chính nó.

### 3.2 Luồng

1. Bấm ghim (hoặc “Bước vào không gian”).
2. Camera tiến vào điểm; lớp phủ mở rộng từ đúng vị trí ghim; tiêu đề địa danh hiện lên — **1,95 s**.
3. Trang chi tiết đã sơn sẵn lớp nền tối, hiện ra trong 0,5 s, tiêu đề nhận focus cho trình đọc màn hình (không vẽ viền).
4. Nút “← Các địa danh Vũng Tàu”: **1,75 s** ngược lại rồi `history.back()` → bản đồ khôi phục góc nhìn, điểm chọn, bộ lọc, vị trí cuộn.
5. Khi về, ghim vừa xem giữ trạng thái “đang xem” (viền sáng, `aria-current`), thẻ thông tin và mức phóng vẫn đúng như lúc rời.
6. `prefers-reduced-motion`: đi thẳng (đo 206 ms đi, 171 ms về), không dựng lớp phủ.
7. Back/Forward của trình duyệt và reload trang chi tiết đều khôi phục đúng trạng thái; `pageshow` dọn lớp phủ khi trang được lấy từ bfcache.

## 4. Trang chủ

- **Bỏ hoàn toàn** điều kiện `sessionStorage.getItem('dv-journey-20261219')`. Animation 3,8 s chạy ở lần mở đầu, **mỗi lần reload**, và khi quay lại trang chủ bằng history (`pageshow.persisted` phát lại).
- Nút vẫn bấm được ngay trong lúc animation chạy; không khoá cuộn, không loader.
- Tinh chỉnh giao diện tĩnh: nút chuyển sang dạng viên thuốc, phân cấp rõ (vàng đặc = chính, viền mờ = phụ); tiêu đề và slogan cân lại cỡ/chữ; dòng “23 địa danh · 2 vùng đất” thành nhãn nhỏ; đường nối sương–biển thu hẹp, làm mờ, chỉ còn ánh sáng; thêm dải chuyển màu ở đáy khung để nối xuống mục gợi ý.
- Header trang tổng quan: ô chọn ngôn ngữ không còn đè lên breadcrumb (đẩy sang phải, breadcrumb co lại có dấu ba chấm).

## 5. Đa ngôn ngữ — hiện trạng

### 5.1 Đã có

- Năm ngôn ngữ: vi / en / zh-Hans / ko / ja, chọn từ mọi trang chính.
- Bản hướng dẫn dịch `international.html` + `js/international-guide.js` + `data/international-guide.js`: trang chủ, hai trang tổng quan theo vùng, **23 địa danh** (tên, mô tả, mẹo), yêu thích, nút mở planner, liên hệ.
- `international.html?lang=vi` (đường dẫn không hợp lệ cho bản dịch) tự chuyển về đúng trang tiếng Việt tương ứng thay vì hiện tiếng Anh.
- Lựa chọn ngôn ngữ **được ghi nhớ** (`localStorage['dao-viet.language']`), phản ánh đúng trong ô chọn, mang theo `?lang` khi sang trang khác; chọn “Tiếng Việt” thì xoá ghi nhớ.
- Trang tiếng Việt **chưa dịch xong** hiện ghi chú đúng ngôn ngữ đang chọn + liên kết mở bản dịch (không giả vờ đã dịch).
- Bộ chữ dự phòng CJK theo `:lang()` (PingFang/Microsoft YaHei/Noto Sans SC, Apple SD Gothic Neo/Malgun Gothic, Hiragino/Yu Gothic) để tránh ô vuông trên thiết bị thật.

### 5.2 Chưa có (nói rõ, không tuyên bố hoàn thành)

| Phạm vi | Trạng thái |
|---|---|
| Trang chủ, 2 trang tổng quan, 23 địa danh (bản dịch nội dung) | Có trong `international.html` (không phải bản sao giao diện tiếng Việt) |
| 23 trang chi tiết tiếng Việt | **Chưa dịch**; có ghi chú + liên kết bản dịch |
| Bản đồ ảnh, tên pin, ghi chú định vị | **Chưa dịch** |
| Tour 3D Đà Lạt | **Chưa dịch** giao diện |
| Planner (trường, lọc, lỗi, trạng thái, nút, chú thích chi phí) | **Chưa dịch**; chỉ có thông báo ngôn ngữ + lối quay lại |
| Liên hệ, thông báo gửi thành công/thất bại | **Chưa dịch** giao diện |
| Alt text, chú thích ảnh, title | Tiếng Việt (riêng bản dịch có alt riêng cho ảnh dùng lại) |

Lý do: khối lượng dịch thật (không dùng máy dịch ngoài) cho 23 trang chi tiết + planner + tour 3D + liên hệ là rất lớn; theo đúng chỉ thị, phần chưa xong được ghi rõ thay vì tuyên bố khống.

## 6. Kiểm thử

| Hạng mục | Kết quả |
|---|---|
| 20 lượt vào–ra liên tiếp, phủ đủ 8 địa danh | 20/20 đúng: đi ~2,03–2,10 s, về 1,86–1,98 s, trang chi tiết đúng tên, bản đồ khôi phục đúng điểm, không còn lớp phủ, 0 lỗi JS |
| Bấm nhanh 5 lần vào cùng ghim | Chỉ **một** điều hướng; không chồng animation |
| Cache lạnh (context mới) / cache nóng | Đều chạy animation hai chiều |
| Reload trang chi tiết rồi trở về | Đúng địa danh, bản đồ khôi phục |
| Nút Back của trình duyệt | Về bản đồ, khôi phục đúng điểm, không còn lớp phủ |
| `prefers-reduced-motion` | Đi 206 ms / về 171 ms, không dựng lớp phủ |
| Trang chủ: mở, reload, quay lại history | Animation chạy cả ba trường hợp |
| 320/360/390/768/1366/1920 px (index, vung-tau, chi tiết, planner, dalat) | Không tràn ngang, không ảnh hỏng |
| axe-core 390/1440: index, vung-tau (mở bản đồ), chi tiết, international ko | **0 vi phạm** |
| `scripts/qa-site-browser.cjs` (30 URL sitemap × 390/1440) | **PASS** — không lỗi JS, không 404, không tràn ngang |
| `scripts/check-*.cjs` + `test-*.cjs` | PASS toàn bộ |
| `scripts/stage-pages.py` | PASS — 159 tệp runtime, 30 URL sitemap |

Video (Chromium thật, quay màn hình thật, không dựng lại; thời lượng khớp thời gian thực):
`docs/handover/media/home-desk.mp4` (mở + reload, 7,8 s), `home-mob.mp4` (8,2 s), `spatial-desk.mp4` (15,4 s: bản đồ → camera tiến → trang chi tiết → cuộn → trở về → bản đồ khôi phục), `spatial-mob.mp4` (10,6 s, chọn từ danh sách); mỗi cảnh có bản `.webm`.

## 7. Lỗi đã sửa trong đợt này

1. Trang chủ chỉ chạy animation một lần trong phiên (`sessionStorage`) → chạy mọi lần mở/reload/quay lại.
2. Bản đồ cũ là mô hình địa hình xám, không phải ảnh thật → ba ảnh thật có giấy phép.
3. Chuyển cảnh cũ dựa trên iframe/`load` của ảnh, dễ lỡ nhịp → kiến trúc một trang, tải trước, khoá trạng thái.
4. Nút trở về đưa về danh sách chứ không về bản đồ → nay về đúng bản đồ và khôi phục trạng thái.
5. Ghim sát mép trên bị cắt chữ; ghim phình to khi camera tiến → nhãn tự xuống dưới, ghim giữ nguyên kích thước.
6. Ô chọn ngôn ngữ đè lên breadcrumb ở trang tổng quan.
7. `aside` trong `section` vi phạm landmark (axe) → `role="group"`.
8. Viền focus hiện trên tiêu đề sau khi “đến nơi”.
9. Thiếu bộ chữ CJK dự phòng → thêm `:lang()` stack.
10. Quay lại bản đồ không đánh dấu ghim vừa xem → thêm trạng thái “đang xem”.
11. `?lang=vi` rơi về tiếng Anh → chuyển về trang tiếng Việt.

## 8. Chưa xác minh / giới hạn

- **Chưa có ảnh flycam 4K duy nhất bao quát cả bán đảo**: ba địa danh chưa có ghim, ba góc nhìn thay vì một. Cần chủ dự án cung cấp ảnh/video 4K có quyền dùng để nâng cấp.
- Vị trí ghim được đối chiếu thủ công trên ảnh gốc; chưa có phép chiếu địa lý (không cần cho mục đích khám phá).
- Planner còn **10 nút/nhãn chữ dưới 4,5:1** (màu của giao diện planner đã duyệt, không tự đổi). Chi tiết: `.hero-copy > .eyebrow`, `#active-day-kicker`, `#day-visit-summary`, `#missing-costs`, `#budget-details > summary`, `.privacy-card p`, footer.
- Trong sandbox không có font CJK và bị chặn Google Fonts, nên ảnh chụp tiếng Hàn/Nhật/Trung hiện ô vuông; nội dung UTF-8 đúng, thiết bị thật có font hệ thống.
- Chưa kiểm trên Safari/Firefox thật (chỉ Chromium trong sandbox).

## 9. Bàn giao

- Nhánh: `arena/64b563e4-daoviet`; commit cuối của đợt: xem `git log --oneline -1` (các commit: `f270cf5` bản đồ + chuyển cảnh + trang chủ + ngôn ngữ, `3caf9b3` a11y + font CJK, commit tài liệu này).
- Không merge `main`; `origin/main` vẫn là `d440633`.
- Preview: `python3 -m http.server 4189 --bind 0.0.0.0 --directory /home/user/DaoViet` → `/vung-tau.html#ban-do`, `/index.html`, `/dia-danh/vung-tau/bai-sau.html`.
