# Thay Crazy House bằng Thung lũng Tình Yêu tại lm-8 — triển khai trên working tree

**Trạng thái:** cập nhật source trên working tree để duyệt qua preview; **chưa commit/push, chưa phát hành lên main**. Giữ nguyên 9 vị trí và thứ tự; lm-8 là Thung lũng Tình Yêu. Không chỉnh sửa/xóa binary Crazy House cũ hay backup `UPLOAD/`.

## Thay đổi triển khai

- `data/dalat.js`: thay entry `id: 'crazy'` bằng `id: 'thunglungtinhyeu'`, giữ `stop: 'lm-8'`, tên/nội dung/facts/nguồn; thay ảnh chính và thêm ảnh phụ. Nhóm địa danh được cập nhật sang `nature`/`slow`; các danh sách nhóm trỏ tới ID mới. Tổng entry và stop IDs vẫn 9.
- `dalat-3d.html`: cập nhật nhãn điều hướng, toàn bộ thẻ 8/9, các mô tả/số liệu/link chi tiết và credit status. Link chi tiết dùng `?id=thunglungtinhyeu`, quay lại `#lm-8`.
- `js/main.js`: slot 8 trỏ tới ảnh panorama và ảnh phụ; đổi tiêu đề chấm điều hướng. Hai panel 3D của slot này được giới hạn nhỏ hơn thông số panel mặc định do ảnh gốc chỉ 583×343 và 640×480, tránh phóng quá mức. Chúng là ảnh phẳng/panel trong không gian 3D, không phải texture phủ lên mesh địa hình.
- `main.js`: bản JS cùng dự án nhưng không được `dalat-3d.html` nạp hiện thời cũng được cập nhật slot/label để không giữ mapping cũ.
- `js/diadanh.js`, `css/diadanh.css`: hỗ trợ optional image phụ, dimensions thật theo entry và hiển thị ảnh tự nhiên không ép 16:9.
- `dalat.html`, `css/home.css`: dùng dimensions thật cho thẻ LM8 và `object-fit: contain`, không crop/zoom ảnh thấp độ phân giải.
- `index.html`, các chân trang `dalat.html`/`dalat-3d.html`, `README.md`: thay danh xưng ở danh sách/ghi chú hiện hành.
- `diadanh.html`, `dalat.html`, `dalat-3d.html`: đổi query version cho tài nguyên JS/CSS đã cập nhật.
- `docs/handover/Bang-Nguon-Giay-Phep-Anh.md`, `docs/handover/anh-de-duyet/previews/ContactSheet-9-Dia-Danh.png`: cập nhật danh sách ứng viên 9 địa danh, slot 8 là Thung lũng Tình Yêu và trạng thái quyền còn chờ.

Các file ảnh Crazy House cũ (`images/crazy.webp`, `images/crazy-2.webp`, `images/tex/crazy.webp`) vẫn còn trên đĩa nhưng không còn được tham chiếu trong source app hiện hành. `UPLOAD/` không bị chỉnh sửa; giữ nguyên như backup/historical copy.

## Ảnh được chọn và giới hạn độ phân giải

- Ảnh chính: `IMG_511e5611-b716-4e5e-88b1-3c5bcc95075e.jpg` — JPEG gốc 583×343, giữ nguyên tại `docs/handover/anh-de-duyet/candidates/originals/`. WebP site `images/thunglungtinhyeu.webp` xuất **583×343** (không resize/upscale), 48,752 B; source JPEG 53,154 B. Bố cục tỉ lệ 1.70 gần khung card 16:9; CSS `contain` để giữ toàn ảnh, không cắt.
- Ảnh phụ: `IMG_4e4a544e-dff8-4926-96d1-a92f5b35a6b5.jpg` — JPEG gốc 640×480, giữ nguyên tại `candidates/originals/`. Site dùng byte-identical copy `images/thunglungtinhyeu-2.jpg` (SHA-256 cũng là `6afd255d6a30ec8a9f958846e4ff5f8505d16ed859d781ac0076f753952af14e`), tránh WebP re-encode làm file lớn hơn mà không có lợi. Hiển thị tự nhiên theo aspect 4:3, rộng tối đa 640 CSS px; trên mobile co theo container.
- Không sử dụng ảnh 2. Không tạo/đưa hai ảnh này thành texture chất lượng cao trên mesh 3D. Các panel 3D giữ đúng tỉ lệ gốc, slot 8 có giới hạn kích thước vật lý nhỏ hơn; ở desktop/retina ảnh có thể vẫn mềm vì chỉ 583/640 px. Không có nội suy tăng độ phân giải.
- **Nguồn/quyền:** người dùng trước đó nêu một ảnh panorama khác lấy từ ấn phẩm TTC QI/2023, trang 21. Hai JPEG được chọn lần này chưa được chứng minh là chính những file từ trang đó, không có tác giả/license xác nhận. Credit trên trang để trạng thái “chưa xác nhận”; nguồn TTC không được gán nhầm vào hai file này. Không thể phát hành công khai an toàn cho tới khi xác minh hoặc có phép sử dụng.

## Kiểm tra đã chạy

- `node --check`: `data/dalat.js`, `js/main.js`, `main.js`, `js/diadanh.js` — pass.
- Node VM test data: đúng 9 IDs theo thứ tự hiện hành; `lm-1`…`lm-9` giữ thứ tự; entry thứ 8 là `thunglungtinhyeu`; không còn ID/group `crazy`; tất cả ID trong group trỏ đến entry hợp lệ — pass.
- Node test render trang chi tiết với `?id=thunglungtinhyeu&from=3d`: có tên, ảnh chính/ảnh phụ, nguồn địa điểm, trạng thái credit; liên kết quay lại `dalat-3d.html#lm-8` — pass.
- Static HTML local reference check cho `index.html`, `dalat.html`, `dalat-3d.html`, `diadanh.html` — mọi `src`/`href` nội bộ tìm được đều tồn tại; `dalat-3d.html` có đúng 9 IDs `lm-*` — pass.
- Ảnh site load/decode: WebP main 583×343 và JPEG secondary 640×480; secondary SHA-256 khớp gốc byte-for-byte — pass.
- `git diff --check` — pass. Quét source app hiện hành (không gồm tài liệu và backup `UPLOAD/`) không còn chuỗi/liên kết/file Crazy House — pass.

## Kiểm tra còn thiếu / điều kiện chưa đạt để lên main

- Không có trình duyệt automation/render engine cài sẵn trong sandbox (Playwright/Puppeteer/Chromium không có), nên chưa chụp/đo pixel thực tế trên desktop và mobile, chưa xác nhận WebGL/camera/panel khi cuộn. CSS responsive và bounds đã rà thủ công, nhưng đây chưa phải browser visual test. Preview server đang chạy để duyệt thủ công.
- Quan trọng hơn, quyền tái sử dụng hai ảnh của slot LM8 chưa được xác nhận. Không nên đưa binary ảnh lên website công khai/main trước khi có xác nhận nguồn/permission hoặc license hợp lệ.
- Hệ thống phiên làm việc này khóa thay đổi vào branch `arena/6025a152-daoviet`; không được chuyển hoặc push trực tiếp branch `main`. Vì thiếu kiểm tra browser thực tế và quyền ảnh còn pending, chưa commit/push ở lượt này. Backup và ảnh gốc được giữ nguyên.


## Cập nhật 14/12/2026 — Minh chọn phương án C cho credit ảnh chính LM-8

Trạng thái hiện tại của mục `thunglungtinhyeu` trong `data/dalat.js`:

- `imageCredit.author`: `Chưa xác định`.
- `imageCredit.license`: `Chưa xác định`.
- `imageCredit.sourceLabel`: `Chưa xác định được nguồn ảnh. Nếu bạn là chủ ảnh và muốn ghi công hoặc gỡ ảnh, hãy liên hệ Dạo Việt.`
- `sourceUrl` và `licenseUrl` để trống. Repo hiện chưa có `lienhe.html`, nên không thêm liên kết liên hệ.
- `imageCaption` giữ nguyên: `Toàn cảnh Thung lũng Tình Yêu.`
- Đã bỏ trường `modification` khỏi object `imageCredit`; ghi chú xử lý file được giữ trong hồ sơ nội bộ này, không đưa ra giao diện.

### Ghi chú kỹ thuật nội bộ (không render công khai)

- Ảnh chính: tệp người dùng cung cấp `IMG_511e5611-b716-4e5e-88b1-3c5bcc95075e.jpg`, 583×343 px; bản website là `images/thunglungtinhyeu.webp`, WebP xuất ở đúng kích thước pixel gốc, không phóng nội suy.
- Ảnh phụ thứ nhất: tệp người dùng cung cấp `IMG_4e4a544e-dff8-4926-96d1-a92f5b35a6b5.jpg`; bản website `images/thunglungtinhyeu-2.jpg` là bản JPEG sao chép nguyên byte, 640×480 px. JPEG gốc riêng vẫn được lưu.
- Hai ảnh là hai tệp đầu vào riêng. Hồ sơ không chứng minh chúng cùng nguồn, cùng tác giả hoặc cùng chủ thể quyền. Vì vậy **không thêm `secondaryImageCredit` cho ảnh phụ thứ nhất và không sao chép credit của ảnh chính sang ảnh phụ** cho tới khi có thông tin xác nhận.
- Ảnh phụ thứ hai `images/detail-secondary-2/thunglungtinhyeu.webp` là ảnh riêng của Diane Selwyn, `Valley of Love 02.jpg`, Public Domain (PD-self), có credit riêng trong dữ liệu.

### Đối chiếu ba nơi hiển thị ảnh chính LM-8

- Thẻ địa danh trong `dalat.html` lấy ảnh từ `place.image` của `data/dalat.js`.
- Thẻ LM-8 trong `dalat-3d.html` dùng trực tiếp `images/thunglungtinhyeu.webp`.
- Trang chi tiết lấy ảnh chính từ `entry.image` của cùng entry `thunglungtinhyeu`.
- Mapping slot 8 trong `js/main.js` dùng `main: 'images/thunglungtinhyeu.webp'`; ảnh `sub` là `images/thunglungtinhyeu-2.jpg`.

Như vậy, ảnh chính là cùng một tệp ở cả ba nơi. Thẻ `dalat.html` và thẻ 3D hiện không render credit. Trang chi tiết cũng không render credit chưa xác minh vì renderer yêu cầu URL nguồn và license hợp lệ; `sourceLabel` phương án C được lưu trong dữ liệu nhưng không hiện công khai. Không thay đổi renderer trong đợt này theo ràng buộc chỉ sửa hai trường của entry.

### Việc tồn đọng

- `lm-8: nguồn ảnh chưa xác minh, thay trước 19/12`.
- Nguồn riêng của `images/thunglungtinhyeu-2.jpg` cũng chưa rõ; không gán credit cho đến khi xác nhận được nguồn.


## Cập nhật 14/12/2026 — trang liên hệ và thông báo nguồn ảnh LM-8

- Đã có trang `lienhe.html`. Mọi liên hệ đi qua trang này; địa chỉ hộp thư không ghi trong tài liệu bàn giao.
- Trang cung cấp hai luồng soạn thư trong ứng dụng thư của người dùng: góp ý/báo lỗi và yêu cầu ghi công/chỉnh thông tin/gỡ ảnh; thư có tiêu đề và nội dung gợi ý để người gửi kiểm tra trước khi nhấn Gửi.
- Đã bỏ liên kết GitHub Issues và liên kết trực tiếp tới repository khỏi giao diện trang liên hệ. Lưu ý: repository GitHub vẫn đang ở trạng thái Public; việc bỏ liên kết trên website không làm repository thành Private.
- `sourceLabel` phương án C của ảnh chính LM-8 hiện được render thành thông báo có liên kết `lienhe.html` ở cả ba nơi: thẻ địa danh trong `dalat.html`, thẻ LM-8 trong `dalat-3d.html`, và trang chi tiết `diadanh.html`.
- Không thay đổi ảnh chính, ảnh phụ thứ nhất/thứ hai, caption, nội dung địa danh, `js/main.js` hoặc camera 3D.
- Ảnh phụ thứ nhất `images/thunglungtinhyeu-2.jpg` vẫn chưa có nguồn riêng được xác nhận; không gán credit.
- Trang liên hệ và các liên kết LM-8 đã được hợp nhất vào `main` qua PR #5 ngày 14/12/2026. Merge commit: `557a50bdfce51db9fe8720bd3f2afa19fdc75c99`.

## Cập nhật Đợt H — thay thế phương án C

Phương án C (credit "Chưa xác định") đã được thay thế. Trạng thái hiện hành:

- Ảnh chính LM-8 trong `data/dalat.js` (`images/love-valley-sourced.webp`): tác giả `Banhtrung1`; giấy phép `Public Domain` (PD-self); nguồn `https://commons.wikimedia.org/wiki/File:Thung_l%C5%A9ng_t%C3%ACnh_y%C3%AAu.JPG`.
- Căn cứ: trang Commons ghi tác giả Banhtrung1, PD-self, kích thước 2.048×1.536 (tỉ lệ 4:3 khớp tệp 1.400×1.050 đang dùng), EXIF 2009. Nội dung ảnh (hồ, rừng thông, thuyền đạp, đường ven hồ) khớp địa danh.
- Mức xác minh còn lại: chưa so sánh từng điểm ảnh với tệp Commons gốc, vì môi trường sandbox không tải được tệp gốc từ upload.wikimedia.org.
- Các trạng thái "Chưa xác định" và liên kết liên hệ cũ không còn áp dụng.
- Tệp `images/thunglungtinhyeu.webp` và `images/thunglungtinhyeu-2.jpg` không còn được trang nào tham chiếu và đã được chuyển khỏi phiên bản công khai (xem hồ sơ lưu trữ Đợt H).
