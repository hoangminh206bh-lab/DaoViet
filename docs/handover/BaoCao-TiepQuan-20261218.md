# Bàn giao tiếp quản — 18/12/2026

## Trạng thái Git khi tiếp nhận

- Nhánh làm việc `arena/64b563e4-daoviet`, bắt đầu từ checkpoint `059900f4a9fe6085d546ebf25164194fdb79ac6f`; đầu nhánh nguồn `arena/132eb0f3-daoviet` trên origin cũng trỏ tới checkpoint khi kiểm tra.
- Checkout ban đầu sạch, không có stash hoặc đối tượng Git unreachable tìm thấy. Kho clone dạng shallow; những thay đổi chưa được lưu trong commit, stash hoặc workspace hiện tại không thể được khôi phục từ đây. Danh sách việc cần khôi phục chỉ đến từ báo cáo bàn giao của phiên trước, không phải từ một bản lưu tệp.
- Không sửa backup, không merge `main`, không viết lại Git history (không rebase, không amend commit cũ, không `filter-branch`). Hai commit `30bfc35` và `257975c` của lượt trước được giữ nguyên; mọi thay đổi mới nằm trên các commit tiếp theo.

## Tour 3D Đà Lạt — đối chiếu và khôi phục

Đối chiếu từng mục trong báo cáo bàn giao với mã tại checkpoint trước khi sửa:

| Mục bàn giao | Trạng thái tại checkpoint | Việc đã làm |
| --- | --- | --- |
| Đồng bộ chấm, `aria-current`, bộ chọn theo vị trí cuộn | Chấm chỉ đổi class `active`; không có `aria-current`; bộ chọn không bám cuộn | `markCentreDot` trả mục hiện hành, đặt `aria-current="step"` cho đúng một chấm; `syncStopPicker` cập nhật bộ chọn, dùng chung cho cả nhánh WebGL và nhánh dự phòng |
| Thêm “Mẹo du lịch” vào bộ chọn | Bộ chọn chỉ có “Mở đầu” + các địa danh | Thêm mục cuối `tips` (giá trị trùng `id` của mục) nên chọn được bằng bàn phím và tới đúng mục |
| `prefers-reduced-motion` cho cuộn, chuyển cảnh, camera | Chỉ bộ chọn tự cuộn tức thời; `goTo`, nút đầu trang, phím Home vẫn cuộn mượt; camera vẫn bay, vẫn đung đưa, hoa vẫn rơi | Thêm khối CSS tắt scroll-behavior/transition/animation; `main.js` theo dõi media query, đặt camera đúng mốc, bỏ vòng cung, bỏ đung đưa, đứng yên cánh hoa/sương/sao và dùng cuộn `auto` |
| Bỏ texture khung phụ trên thiết bị yếu | Máy yếu vẫn tải và dựng cả ảnh phụ | `IS_LOW` chỉ giữ khung ảnh chính; bớt 15 texture và 15 khung phụ |
| Tái sử dụng ảnh trong thẻ làm texture, giữ fallback | Mỗi ảnh được tải hai lần (ảnh thẻ và texture) | `frameTexture()` dùng chính `<img>` trong thẻ; nếu ảnh chưa xong sau 6 giây hoặc lỗi thì tải bằng `TextureLoader`; khung lỗi bị bỏ qua, tour vẫn chạy |
| Cập nhật cache-bust | `style.css`/`main.js` còn `20261216-doti` | `style.css`, `js/dalat-tour.js`, `js/main.js` → `?v=20261218-tour1` |
| Thu nhỏ khung Thung lũng Tình Yêu | Khung đã nhỏ (7,4×4,4; phụ 3,4×2,6) nhưng chú thích ghi ảnh nguồn 583×343 | Giữ kích thước nhỏ, cập nhật chú thích theo ảnh nguồn hiện tại 1.400×1.050; không phóng ảnh |

Lỗi phát hiện thêm khi kiểm thử trình duyệt: texture tạo trực tiếp từ `<img>` (`new THREE.Texture`) chưa từng được đánh dấu `needsUpdate`, nên khung 3D chỉ hiện khối viền vàng, không có ảnh. Đã sửa trong commit `d33b7ab` và thêm phép kiểm tra điểm ảnh cho khung 3D vào browser QA.

Thay đổi khác của lượt trước vẫn giữ: ghi công cả ảnh chính và ảnh phụ trong tour, lối thoát khi tắt JavaScript (`<noscript>` ẩn màn hình chờ, liên kết về `dalat.html`).

## Kiểm thử trình duyệt thật (Chromium)

Môi trường tiếp quản không có Chromium/Playwright cài sẵn và `cdn.playwright.dev` bị chặn. Cách đã dùng, không thêm dependency vào repository:

1. `npm i playwright @sparticuz/chromium puppeteer-core` trong thư mục tạm ngoài repo.
2. Giải nén `al2023.tar.br` đi kèm gói `@sparticuz/chromium` để có `libnspr4`/`libnss3`, chạy Chromium với `LD_LIBRARY_PATH` trỏ tới thư viện đó.
3. Chạy Playwright với `executablePath` là Chromium đã giải nén (`CHROME_BIN`), cờ SwiftShader để có WebGL.

Đây là Chromium headless thật (chrome-headless-shell 141) chứ không phải bản Chromium do Playwright tự tải. Giới hạn: không có GPU thật, không kiểm tra Safari/Firefox, không kiểm tra thiết bị vật lý hay trang GitHub Pages công khai.

Kết quả ngày 18/12/2026, sau commit `d33b7ab`:

- `scripts/qa-dalat-3d-browser.cjs`: **đạt**. 15 địa danh; 17 chấm (mở đầu + 15 + mẹo du lịch); 30 dòng ghi công; 6 kích thước 360×800, 390×844, 768×1024, 1024×768, 1366×768, 1920×1080 không tràn ngang; WebGL vẽ cảnh có nội dung; bấm chấm, bấm nhanh ba chấm liên tiếp, phím ↑/↓, cuộn tay, vuốt cảm ứng thật (chuỗi `touchStart/touchMove/touchEnd`), bộ chọn trên mobile; `prefers-reduced-motion` cho ảnh đứng yên tuyệt đối (hai ảnh chụp cách nhau 450 ms trùng khớp) trong khi chế độ bình thường vẫn có chuyển động; nhánh không WebGL; tắt JavaScript; bốn nhóm tour (6/7/1/1 điểm); khung ảnh 3D hiện texture thật.
- `scripts/qa-site-browser.cjs`: **đạt**. Toàn bộ 30 URL trong sitemap ở 390×844 và 1440×900, không lỗi JavaScript, không tài nguyên nội bộ lỗi, không tràn ngang; planner liệt kê đủ 23 địa danh (15 Đà Lạt + 8 Vũng Tàu) và nhãn đếm đúng; handoff `?add=dalat:xuanhuong` thêm điểm và xoá query; lưu yêu thích trên trang chủ vào `localStorage`; ba trang chi tiết động (Đà Lạt, Vũng Tàu, ID sai); tour 3D đủ 15 điểm/17 chấm.
- `scripts/qa-coastal-browser.cjs` (đã có từ trước): **đạt** trên cả bảy viewport 320–1920, gồm 8 chương, bản đồ SVG, handoff, reduced-motion và chế độ tắt JavaScript.

Các script kiểm tra tĩnh hiện có vẫn đạt: 11 `scripts/check-*`, 7 `scripts/test-*`; `python3 scripts/stage-pages.py` báo 143 tệp runtime, 30 URL sitemap, 633 tham chiếu local.

## Bàn giao tài liệu

- **PR #3 và #4 đã merge** (xác nhận qua GitHub API ngày 18/12/2026): PR #3 “Add credited secondary images to Dalat detail pages” hợp nhất 14/12/2026, merge commit `7d3d629c4aa1300054559221d16e2704bfea54ce`; PR #4 “Polish Dạo Việt homepage and public photo credits” hợp nhất 14/12/2026, merge commit `1a345312180bdeebbd7c4de3d4e85833b45db043`. Trạng thái “đang mở” trong báo cáo cũ đã được cập nhật, kèm ghi chú đó là số liệu tại thời điểm viết.
- **Đã loại khỏi tài liệu hiện tại**: địa chỉ hộp thư cá nhân (thay bằng mô tả “trang `lienhe.html`”, chi tiết hộp thư không ghi lại) trong `BaoCao-ThayThe-LM8.md`; đường dẫn máy cục bộ (`/home/...`) trong `BaoCao-TongRaSoat-DaoViet.md` và `BaoCao-B3-VIEC3-Dot1.md`. Không còn email cá nhân, số điện thoại hay đường dẫn máy trong `docs/`, mã nguồn hay trang công khai.
- **Ảnh gốc và hồ sơ nguồn được giữ nguyên**: `images/originals/` (6 tệp), `images/source-attributions/` (9 tệp), `images/final/` (9 tệp). Không xoá, không thay ảnh để “dọn” tài liệu.
- **Không viết lại Git history**: các chỉnh sửa tài liệu là commit mới trên nhánh làm việc.

### Tài nguyên không phát hành trên Pages và tài nguyên vẫn công khai trong repository

`_config.yml` chỉ loại trừ khỏi **bản dựng GitHub Pages**; repository vẫn công khai toàn bộ các tệp này.

| Tài nguyên | Trên GitHub Pages | Trong repository công khai |
| --- | --- | --- |
| `docs/` (bàn giao, báo cáo) | Không phát hành | Có, công khai |
| `scripts/` (kiểm tra, QA) | Không phát hành | Có, công khai |
| `README.md`, `LICENSE`, `CHANGELOG.md` | Không phát hành | Có, công khai |
| `images/originals/` (ảnh gốc) | Không phát hành | Có, công khai |
| `images/source-attributions/` (hồ sơ nguồn) | Không phát hành | Có, công khai |
| `images/final/PHOTO-SOURCES.md` | Không phát hành | Có, công khai |
| `prototype-trip-planner/` (mã, tài liệu, fixtures) | Chỉ phần runtime cần cho planner được phát hành; tài liệu/fixtures bị loại | Có, công khai |
| `data/`, `images/detail-*`, `js/`, `css/` | Phát hành | Có, công khai |

Vì repository công khai, việc loại trừ khỏi Pages không phải biện pháp bảo mật. Không đặt khoá bí mật, thông tin cá nhân hay tài liệu nội bộ trong các thư mục bị loại trừ.

## Ứng viên Final Upgrade — nghiệm thu sáu vấn đề đã biết

Sáu vấn đề trong `BaoCao-TongRaSoat-DaoViet.md` trước đây chỉ được kiểm bằng mã/CSS. Nay đã chạy `scripts/qa-final-upgrade-browser.cjs` trên Chromium thật ở 390×844 và 1440×900:

| # | Vấn đề | Kết quả browser ngày 18/12/2026 |
| --- | --- | --- |
| 1 | Crop mất chủ thể | Ảnh hero trang chi tiết dùng `object-fit: contain`, tỉ lệ vẽ trùng tỉ lệ nguồn; thẻ danh mục chỉ dùng `cover`/`contain`, không ảnh nào bị kéo méo (`fill`). Đã xem ảnh chụp desktop/mobile. |
| 2 | Khung ảnh 3D mờ | Khung ảnh hiện texture thật (không còn khối viền đặc sau khi sửa `needsUpdate`); vùng ảnh có biên rõ (edge 2,5–3,3 tuỳ cảnh) và tương phản > 20. Đây là ngưỡng thô để bắt lỗi mất texture, không phải đo MTF. |
| 3 | Ảnh bị che khi bấm phím mũi tên | Sau ArrowDown, điểm ngắm cảnh không nằm dưới thẻ ở desktop; ở mobile còn ≥ 90 px khoảng trời phía trên thẻ và vùng đó có cảnh 3D hiển thị. |
| 4 | Deep-link `#lm-n` lệch | Tải mới `?deep=n#lm-n` cho lm-3, lm-8, lm-15: tâm thẻ lệch 0–2 px so với tâm khung nhìn ở cả hai kích thước. |
| 5 | Câu phụ hero cũ | Hai câu phụ đúng bản yêu cầu: “Rừng thông trong sương, hồ giữa phố và những con dốc để dạo theo nhịp riêng.” (Đà Lạt) và “Hoàng hôn trên biển, dải phản chiếu và những mỏm đá bên bờ phố biển.” (Vũng Tàu). |
| 6 | Link credit/nút hero nhỏ | Nút CTA, nút quay lại, summary nguồn ảnh và link credit dạng khối đều cao ≥ 44 px ở 390 px. Các liên kết ghi công nằm giữa câu trong đoạn văn giữ nguyên cỡ chữ (ngoại lệ target-size inline). |

Không phát hiện thêm defect cần sửa trong phạm vi Final Upgrade; không thêm tính năng và không nghiên cứu 3D mới.

## Commit trong lượt tiếp quản

| Commit | Nội dung |
| --- | --- |
| `30bfc35` | Ghi công ảnh chính + ảnh phụ trong tour, lối thoát khi tắt JavaScript |
| `257975c` | Báo cáo tiếp quản và rà soát phát hành |
| `c31a77c` | Đồng bộ chấm/`aria-current`/bộ chọn, mục “Mẹo du lịch”, reduced-motion, bỏ khung phụ trên máy yếu, tái dùng ảnh thẻ, cache-bust |
| `fd205c0` | Browser QA toàn sitemap, planner 23 địa danh, handoff, yêu thích |
| `d33b7ab` | Nạp texture tái dùng lên GPU để khung 3D hiện ảnh thật |
| `8ae32f7` | Tài liệu: trạng thái PR, loại thông tin liên hệ/đường dẫn máy, phạm vi Pages và repository |
| `a20c69a` | Nghiệm thu sáu vấn đề Final Upgrade bằng trình duyệt |
| `c9ffe39` | Gán ảnh 3D theo `p.stop` thay vì thứ tự mảng dữ liệu |

## Việc còn lại / giới hạn

- Chưa kiểm tra trang GitHub Pages công khai từ môi trường này (chỉ kiểm tra bản dựng cục bộ và cấu hình loại trừ).
- Nhánh `arena/64b563e4-daoviet` chưa có pull request; không merge `main` khi chưa được chủ dự án duyệt.
- Chưa kiểm tra Safari, Firefox, thiết bị thật, trình đọc màn hình chi tiết cho tour 3D.
- Chưa xác minh điều khoản/giá vé tại chỗ của các địa danh; dữ liệu vẫn là thông tin tham khảo có nguồn.
