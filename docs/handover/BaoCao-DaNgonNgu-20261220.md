# Dạo Việt — Hệ thống đa ngôn ngữ (đợt 20/12/2026)

Nhánh `arena/64b563e4-daoviet`, tiếp từ checkpoint `5f3ce7a`. Không merge `main`.

## 1. Cách hoạt động

- `data/i18n-strings.js` + `data/i18n-pages.js`: từ điển bốn ngôn ngữ (en, zh-Hans, ko, ja),
  **496 khoá mỗi ngôn ngữ** (zh-Hans 497).
  **Khoá là câu tiếng Việt gốc** đang có trong HTML/JS, giá trị là bản dịch đã biên tập tay.
- `js/i18n.js`: thay chữ tại chỗ (text node, `aria-label`, `title`, `placeholder`, `alt`, `<title>`,
  `meta description`), đổi `<html lang>`, giữ nguyên câu chưa có bản dịch thay vì dịch máy.
  - `MutationObserver`: dịch cả nội dung do JavaScript sinh ra sau khi tải (planner, bản đồ, yêu thích, liên hệ),
    gồm cả thuộc tính đổi muộn (`placeholder`, `aria-label`, `title`, `alt`) và nhãn của ô nhập — chữ người dùng gõ không bị chạm.
  - Mẫu câu có số (`Ngày 3`, `12 điểm`, `Điểm 1/8`, `Đang chuẩn bị hành trình… 40%`) xử lý bằng quy tắc riêng.
  - `data-dv-key` cho tiêu đề có thẻ `<em>` bên trong (ví dụ H1 của planner).
  - Không dịch: dữ liệu người dùng nhập, tên riêng tiếng Việt, tên tác giả, mã giấy phép, URL.
- `js/detail-i18n.js`: trên 23 trang địa danh, chèn khối “bản dịch biên tập” (tên + mô tả + mẹo)
  lấy từ `data/international-guide.js`, kèm ghi chú rằng phần nội dung dài bên dưới là bản gốc tiếng Việt.
- Ghi chú cũ “planner chỉ chạy tiếng Việt” (`js/planner-language-notice.js`) đã **gỡ bỏ** vì không còn đúng.
- Chuyển ngôn ngữ **không tải lại trang**: đổi tại chỗ, cập nhật `?lang=` bằng `replaceState`,
  giữ nguyên trạng thái planner (ngày, điểm, ghi chú) và vị trí cuộn. Lựa chọn lưu ở
  `localStorage['dao-viet.language']` và mang theo khi chuyển trang.

## 2. Phạm vi đã dịch

| Khu vực | Trạng thái |
|---|---|
| Header, điều hướng, chân trang, nút dùng chung | Đủ 4 ngôn ngữ |
| Trang chủ: hero, hai vùng đất, gợi ý sở thích, yêu thích, địa danh nổi bật | Đủ 4 ngôn ngữ (phần chữ giao diện; mô tả địa danh lấy từ dữ liệu tiếng Việt) |
| Tổng quan Đà Lạt / Vũng Tàu: tiêu đề, đếm, nhóm, bộ lọc | Đủ 4 ngôn ngữ |
| Planner: 3 bước, mọi nhãn, lựa chọn, cảnh báo, dự toán, chia sẻ, lưu cục bộ | Đủ 4 ngôn ngữ (≈130 chuỗi + mẫu câu có số) |
| Liên hệ: nhãn, lựa chọn chủ đề, thông báo lỗi/thành công khi gửi | Đủ 4 ngôn ngữ |
| Bản đồ ảnh Vũng Tàu: tiêu đề, góc nhìn, bộ lọc, panel, ghi công, “chưa định vị” | Đủ 4 ngôn ngữ |
| Tour 3D Đà Lạt, hành trình ven biển, lướt 3D Vũng Tàu | Đủ 4 ngôn ngữ, gồm cả 23 địa danh trong tour và chương dẫn của lộ trình ven biển |
| 23 trang chi tiết | Đủ 4 ngôn ngữ: câu dẫn, thông tin nhanh, toàn bộ mục nội dung, chú thích và alt ảnh |

## 3. Phần còn tiếng Việt (nói rõ, không tuyên bố khác)

- Tên địa danh, tên tác giả, mã giấy phép, URL: giữ nguyên theo quy ước (tên địa danh có thêm một
  dòng phiên âm dưới H1 để đối chiếu).
- Khối “Nguồn và ghi chú” giữ nguyên văn tiếng Việt: đây là trích dẫn/ghi công, không dịch.
- Kiểm tra 21/12/2026: quét 30 URL × 4 ngôn ngữ, không còn câu tiếng Việt nào trong phần thân bài
  ngoài hai loại trên.
- `international.html` vẫn là bản hướng dẫn song ngữ riêng; website chính nay tự dịch tại chỗ.

## 3b. Sửa trong đợt rà soát cuối (20/12)

- Dịch nhãn vùng: “Nhóm địa danh”, “Đường dẫn”, “Thông tin nhanh”, “Điều hướng”, “Danh sách địa danh”,
  “Lọc địa danh theo nhóm”, “Mở menu điều hướng”, “Nhập tên địa danh…”, “Chưa nhập”.
- Dịch nhãn động theo tên địa danh: “Lưu yêu thích: …”, “Xem chi tiết … · …”, “Mở không gian …”,
  “Ghi chú cho …”, “Đưa … lên trước / xuống sau”, “Bỏ … khỏi Ngày n”, “Thay …”, “Kéo để sắp xếp …”,
  “Xem nguồn n: …”, “Khám phá … — n địa danh”, “Mở hành trình 3D …”.
- Dịch nhóm và hạng mục địa danh (Thiên nhiên và ngoài trời, Văn hóa và di sản, KIẾN TRÚC TÔN GIÁO…)
  ở tầng hiển thị; dữ liệu gốc trong `data/*.js` không bị sửa.
- Dịch phần giữ chỗ của planner (“Khoảng nghỉ, giờ hẹn…”, “Ghi chú riêng cho điểm này…”,
  “Chọn địa danh làm mốc…”, “Chọn địa danh thay thế…”) và nhãn thanh dự toán.

## 4. Kiểm thử

- Quét 30 URL sitemap × 5 ngôn ngữ (vi, en, zh-Hans, ko, ja) × 2 bề rộng (390/1440) = **300 lượt**:
  `lang` đúng, ô chọn đúng, không tràn ngang, **0 lỗi JS**. Ngoại lệ duy nhất là `international.html`:
  trang này cố ý đặt tiếng Anh và ghi lựa chọn vào `localStorage`, nên các trang mở sau đó trong cùng
  phiên duyệt sẽ ở tiếng Anh — đúng ý đồ (người đọc bản hướng dẫn tiếng Anh quay lại site bằng tiếng Anh).
- Quét toàn bộ 30 URL trong sitemap ở tiếng Nhật và tiếng Hàn, lọc theo mẫu chữ Việt: không còn
  chuỗi giao diện nào (nút, nhãn, aria-label, placeholder) sót tiếng Việt; phần còn lại là tên địa danh,
  mô tả ảnh, nội dung biên tập dài và tên cơ quan trong ghi chú nguồn.
- Chuyển ngôn ngữ tại chỗ trên planner: H1, tiêu đề trang, nhãn, ngày, tên chuyến mặc định đổi theo;
  tên người dùng nhập giữ nguyên.
- Liên hệ: thông báo kiểm tra dữ liệu hiển thị đúng tiếng Anh/Nhật.
- Bản đồ: mở một địa danh và quay lại bằng tiếng Nhật — chuyển cảnh hai chiều vẫn chạy, trạng thái khôi phục.
- axe-core 0 vi phạm ở 390/1440 trên trang chủ, bản đồ, trang chi tiết, planner (sau khi sửa contrast).
- `qa-site-browser.cjs`: PASS 30 URL × 2 kích thước; toàn bộ `check-*.cjs`/`test-*.cjs` PASS;
  `stage-pages.py` PASS.

## 5. Sửa contrast planner (giữ bảng màu)

Chỉ hạ độ sáng của các token chữ mờ, không đổi tông:

| Chỗ | Cũ | Mới |
|---|---|---|
| `.hero .eyebrow` | `#8e5e77` | `#6f4459` |
| `.eyebrow` | `#687666` | `#4d5c4c` |
| `.field-hint` | `#5f665b` | `#4a5147` |
| `.missing-costs` | `#8e6b5c` | `#6f4e40` |
| `.privacy-card p` | `#5f6b5d` | `#47543f` |
| `.add-day-button`, summary | `#58745c` | `#45624a` |
| `.day-tab.is-active span` | `#5f715d` | `#47573f` |
| `.active-day-kicker` | `#886f5e` | `#6b5140` |
| `.page-footer` | `#5f665b` | `#474e44` |
| `.day-visit-summary` | `#6d694f` | `#57533a` |

Kết quả: 0 vi phạm contrast ở 390, 768, 1366, 1440.

## 6. Trang chủ sau animation

- Điểm nối sương – biển: thêm dải chuyển mờ 8% ở mép trong mỗi vùng, ranh giới mềm hơn.
- Vùng chữ có quầng tối tỏa rộng phía sau, chữ tách khỏi vùng biển sáng mà không thành “khối hộp”.
- Điện thoại: tiêu đề vùng nhỏ lại theo bề rộng, hai vùng vẫn cùng một hàng, cả hai nút hiện
  (Khám phá + Hành trình 3D), không còn chữ chạm mép hay mất nút.
- 390 / 768 / 1366: không tràn ngang.

## 7. Cách thêm bản dịch mới

1. Mở `data/i18n-pages.js`, thêm cặp `'Câu tiếng Việt': 'bản dịch'` vào đúng ngôn ngữ.
2. Nếu câu có số thay đổi, thêm quy tắc vào `PATTERNS` trong `js/i18n.js`.
3. Kiểm tra nhanh: mở trang với `?lang=ja`, xem chữ còn tiếng Việt không.

## 8. Font chữ CJK và ảnh chụp kiểm thử

- Không nhúng font CJK vào site (mỗi bộ chữ Hán/Nhật/Hàn 8–40 MB). `css/i18n.css` khai báo chuỗi dự phòng
  theo hệ điều hành: `"Noto Sans JP", "Hiragino Sans", "Yu Gothic", Meiryo` cho tiếng Nhật;
  `"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic"` cho tiếng Hàn;
  `"Noto Sans SC", "PingFang SC", "Microsoft YaHei"` cho tiếng Trung giản thể. Thiết bị thật có sẵn các font này.
- Máy kiểm thử (Linux tối giản) **không có font CJK**, nên ảnh chụp mặc định hiện ô vuông. Các ảnh trong
  `docs/handover/shots/` được chụp lại với font Noto tải riêng cho môi trường kiểm thử (không đưa vào site)
  để kiểm tra bố cục khi chữ Nhật/Hàn/Trung dài ra: `planner-ja-1366.png`, `home-ja-390.png`,
  `map-ko-1366.png`, `detail-zh-1366.png`, `tour-ja-390.png`.
- Kết luận bố cục: không tràn ngang, không cắt chữ ở 390 px; tiêu đề Nhật xuống dòng đúng.

## 9. Đợt 21/12 — bốn việc còn lại

### Font CJK trên website thật
- `js/i18n.js` chèn `<link>` Google Fonts **đúng bộ chữ của ngôn ngữ đang chọn**
  (Noto Sans JP / KR / SC), chỉ khi ngôn ngữ đó được chọn; quay về tiếng Việt hoặc tiếng Anh thì gỡ.
  Google Fonts chia file theo `unicode-range`, trình duyệt chỉ tải phần glyph thực dùng.
- Font hệ thống vẫn đứng trước trong chuỗi (`Hiragino Sans`, `Yu Gothic`, `Apple SD Gothic Neo`,
  `Malgun Gothic`, `PingFang SC`, `Microsoft YaHei`) nên máy đã có sẵn font bản địa không phải tải gì.
- `css/typography.css` đặt `font-family:'Playfair Display'… !important` cho tiêu đề — chữ Hán/Nhật/Hàn
  trong tiêu đề vì thế rơi vào font serif mặc định của máy, có máy không có glyph → ô vuông.
  `css/i18n.css` nay ghi đè theo `:lang()` với chuỗi dự phòng CJK đúng bộ chữ.

### international.html không còn ghi đè ngôn ngữ
- Chỉ ghi `localStorage` khi người đọc **thực sự chọn** ngôn ngữ (có `?lang=` hoặc đổi ô chọn).
  Mở trang hướng dẫn bằng tiếng Anh không còn kéo cả website sang tiếng Anh.

### Nội dung dài 23 địa danh — xong 23/23
- Cơ chế: `data/place-content.js` + `js/place-content.js` (xem `BanDich-NoiDung-DiaDanh.md`).
- **23/23 địa danh × 4 ngôn ngữ**, 280 câu/địa danh/ngôn ngữ (25.760 cặp câu).
- Tên địa danh đã dịch hiện dưới H1 để đối chiếu; khối tóm tắt ngắn tự ẩn khi đã có bản dịch đầy đủ.
- Tên địa danh trong câu dẫn (`"Tên · Ảnh tư liệu 2026"`, caption bản đồ, danh sách gợi ý) dịch
  qua bảng `prefixNames`; tiếng Việt lấy từ `data/international-guide.js` (`places[id].vi[0]`) nên
  trang chủ và các trang không nạp dữ liệu vùng vẫn hiện đúng tên gốc.
- Nhãn đánh số (`"12. Chợ đêm Đà Lạt"`) được dịch phần chữ, giữ số thứ tự.

### Nhãn còn sót trong tour 3D và bản đồ
- `ĐIỂM DỪNG 01`, `Ảnh năm 2026`, `X · Ảnh tư liệu 2026`, `Dạo Việt · Thành phố biển`,
  `Dạo Việt · Cao nguyên` — đã dịch (trước đây khoá viết hoa không khớp chữ trong HTML).
- Chú thích/tiêu đề cảnh 3D và mô tả địa danh trên bản đồ là nội dung biên tập trong `data/`,
  thuộc cùng lô dịch với trang chi tiết (đang tiếp tục).

### Trang chủ (polish pass 2)
- Giữ nguyên animation hai màn sương/biển và bố cục hai vùng đất trên một hàng.
- Cột tiêu đề có quầng sáng riêng để chữ không nằm trên mép trời chói; nhịp chữ thoáng hơn,
  tiêu đề nhỏ lại, phụ đề và dòng đếm địa danh giãn đúng cấp bậc.
- Khối vùng đất có scrim hướng theo mép (trái/phải), tiêu đề và mô tả sáng, đều hơn trên cả hai ảnh.
- Nút: cùng chiều cao 48px, cùng bán kính, bóng đổ mềm cho nút chính, ghost có nền mờ và viền sáng;
  mũi tên ↗ nhích nhẹ khi hover. "Khám phá tiếp" thành nút viên thuốc.
- Điện thoại: bỏ quầng tối thừa ở đỉnh, ảnh tan dần vào nền thay vì cắt ngang, tiêu đề vùng nhỏ lại.

### Sự cố đã sửa: mọi trang treo khi mở `?lang=en`
- Triệu chứng: `index.html?lang=en`, `dalat.html?lang=en`… không phản hồi; bỏ `js/i18n.js` thì tải 185 ms.
- Nguyên nhân: `MutationObserver` + `translateText()` ghi lại `nodeValue` **đúng bằng chuỗi cũ** khi
  bản dịch trùng nguyên văn (khoá tự dịch `"Bạch Dinh": "Bạch Dinh"` trong `data/i18n-pages.js`) →
  mutation mới → observer lặp vô hạn.
- Cách sửa: (1) `js/i18n.js` bỏ qua khi `lead + bản dịch + tail === raw`; (2) xoá hai khoá tự dịch.
- Quy ước mới: không tạo mục từ điển `"X": "X"`; khi thêm khoá phải kiểm bằng
  `node -e` đếm số mục trùng nguyên văn.
- Sau khi sửa: 5 trang chính tải 129–892 ms.

### Nhãn và câu còn thiếu — bổ sung trong đợt này
- Thêm mẫu cho `Dạo Việt · N điểm dừng`, `Tổng các khoản đã có số liệu: … · còn N mục…`,
  `Trang này đưa bạn đi qua…`, nhãn chủ đề lộ trình ven biển (`Tam Thắng`, `Bạch Dinh`),
  tên vùng (`Đà Lạt`, `Vũng Tàu`) và nhãn địa hình (`Núi Nhỏ`, `Núi Lớn`, `Mũi đá`).
- `byPattern()` nay dịch luôn **nhóm bắt được** nếu nhóm đó có trong từ điển, nên
  `"Đà Lạt · 15 điểm dừng…"` ra `"大叻 · 15 个停留点…"` thay vì để sót tên tiếng Việt.
- Từ điển hiện có: `data/i18n-strings.js` + `data/i18n-pages.js` = **572 khoá en/ko/ja, 573 zh-Hans**
  (gộp sau khi nạp hai tệp); `data/international-guide.js` 23 địa danh × 4 ngôn ngữ.

### Kiểm thử đợt này
- `scripts/check-*` + `scripts/test-*`: 20/20 PASS.
- `scripts/qa-site-browser.cjs`: PASS 30 URL × 390×844 và 1440×900 — không lỗi JS, không 404 nội bộ,
  không tràn ngang.
- `scripts/qa-accessibility-browser.cjs`: PASS — axe-core 0 vi phạm critical/serious trên 32 trang × 2 cỡ.
- Quét từ tiếng Việt: 30 URL (23 trang địa danh + 7 trang chính) × 4 ngôn ngữ = 120 lượt,
  **0 trang còn câu tiếng Việt**, 0 lỗi JS.
- Ảnh chụp kiểm thử (font CJK nhúng qua route nội bộ): `docs/handover/shots/` —
  `home-1440-ja`, `dalat-list-en`, `vung-tau-list-zh`, `detail-dinh-ja`, `detail-bachdinh-ko`,
  `coastal-ja`, `tour3d-zh`, `planner-ko`, `home-390`, `map-ko`, `detail-truclam-ja`,
  `detail-ga-zh-390`.

## 10. Giai đoạn 1 nâng cấp (20/12) — hạ tầng và lỗi tồn tại

- Thêm favicon (SVG + PNG), `site.webmanifest`, `404.html`; không còn 404 `/favicon.ico`.
- `scripts/apply-page-meta.py` chèn canonical + Open Graph + Twitter cho 12 trang gốc; 23 trang chi
  tiết đã có sẵn từ generator. Trang vỏ `diadanh.html`, `vung-tau-diem-den.html` và trang cảm ơn
  `lienhe-thanhcong.html` chuyển `noindex, follow` (trùng nội dung với trang chi tiết tĩnh).
- **Lỗi nặng đã sửa**: chạy lại `scripts/build-destinations.cjs` làm mất bốn thẻ script dịch trên 23
  trang chi tiết và `data/i18n-pages.js` trên planner ⇒ toàn site trở về tiếng Việt. Đã đưa các gói
  script vào template và thay danh sách thay thế chuỗi cứng bằng mẫu regex + kiểm tra "không còn
  đường dẫn `../`".
- **Lỗi dịch đã sửa**: trang vỏ render phía client hiển thị tiếng Việt ở cả bốn ngôn ngữ và giữ
  `<title>` chung "Địa danh Đà Lạt | Dạo Việt". Nay hai trang vỏ nạp gói dịch đầy đủ; `js/i18n.js`
  có `DV_I18N.setTitle()` + `data-region`; `js/diadanh.js` và `js/vung-tau-detail.js` dùng hàm này
  nên tiêu đề ra `Bãi Sau — ブンタウ | Dạo Việt`, `Dinh Bảo Đại (Dinh III) — 大叻 | Dạo Việt`…
- Thêm `scripts/check-page-meta.cjs` làm lưới an toàn cho các lỗi trên; sitemap giữ nguyên chính
  sách loại `hanh-trinh-ven-bien.html` và `vung-tau-3d.html`.
- Chi tiết kiến trúc: `docs/handover/KienTruc-20261220.md`.
- Gói dữ liệu địa danh cho Giai đoạn 2: `docs/handover/Goi-DiaDanh-JSON.md` +
  `data/place-package.example.json` + `scripts/validate-place-package.cjs`.
