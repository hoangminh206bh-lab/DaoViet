# Tiếp nhận mã nguồn Panorama V6 — 2026-12-20

Nguồn: nhánh `handoff/panorama-v6-source-20261220`, commit `611cdacca4626042c114e68d4b2da3fb974b6cc1`
(cây mã nguồn V6 `667ed221103ab87aa4b0d6c24d2bcdef0af98b3e`), trao đổi tại issue #39.
Bàn giao gồm 20 tệp; **hai tệp ảnh không được đưa vào kho công khai** vì chưa xác minh giấy phép.

## Đã nhận

| Nhóm | Nội dung |
| --- | --- |
| Hồ sơ | `docs/handover/panorama-v6-source/`: `DOC-TRUOC-ARENA.md`, `QUYEN-ANH.md`, `pin-v6.json`, `KIEM-TRA-TEP.sha256`, 8 trang chi tiết tham chiếu, 8 tệp mã nguồn bản thử. Kiểm `sha256sum -c KIEM-TRA-TEP.sha256`: 18/18 tệp văn bản khớp; hai tệp ảnh báo thiếu đúng như chủ dự án thông báo. |
| Bản thử | `prototype-vung-tau-photo-map/` thay bằng mã nguồn V6 nguyên văn: `index.html`, `map.css`, `map.js`, `scene.js`, `spatial.js`, `spatial.css`, `spatial-shell.js`, `spatial-arrival.js`. Chỉ khác đúng tham số cache của `js/personalization-core.js`. |
| Dữ liệu | `scene.js` một cảnh duy nhất 4000 × 2000, 4 ghim khớp `pin-v6.json` (Bãi Sau .650/.541, Bãi Trước .273/.530, Hải đăng .350/.668, Mũi Nghinh Phong .940/.572); 4 điểm chỉ trong danh sách. |
| Dọn hệ ba góc (bản thử) | Xoá `assets/panorama.webp`, `assets/bach-dinh-flycam.webp`, `assets/bai-truoc-tu-bach-dinh.webp` khỏi bản thử; ảnh gốc vẫn nằm ở `images/photo-map/` cho bản đồ đang chạy và vẫn còn trong lịch sử git. |

## Ảnh: chưa có, có lý do

- Cần `assets/hai-bo-bien.webp` 4000 × 2000, SHA-256 `3ccdd0fc…5fdf`; JPG đối chiếu `f301be9e…5138`.
- `QUYEN-ANH.md`: chưa xác minh tác giả/giấy phép; dấu vết xuất bản (Tiền Phong 27/01/2024, VOH 28/01/2024)
  không phải giấy phép. Vì vậy **không** commit JPG/WebP, không đưa lên Pages, không deploy.
- Bản thử vẫn chạy được: thiếu ảnh thì hiện "Chưa có ảnh nền" và danh sách mở đủ 14 địa danh.
- Kiểm thử trình duyệt chèn ảnh SVG 4000 × 2000 qua route interception để đo pin/camera/bố cục,
  không ghi tệp ảnh nào vào workspace.

## Đã kiểm

- `node scripts/test-panorama-v6-source.cjs` → **81 kiểm tra PASS**: checksum 18 tệp, bản thử trùng khít
  mã nguồn V6, một không gian duy nhất, 4 ghim khớp `pin-v6.json` và quy đổi pixel, không còn bộ chọn góc,
  `prefers-reduced-motion`, khôi phục `returnView`, 8 trang tham chiếu có thật trong 14 điểm Vũng Tàu,
  không có ảnh panorama nào trong repo.
- `node scripts/qa-panorama-v6-browser.cjs` → **PASS** ở 320/360/390/430/768/1366: 4 ghim/14 điểm,
  danh sách ↔ ghim đồng bộ, zoom kẹp đúng và ảnh phủ kín khung, chạm ghim mở chuyển cảnh tới đúng
  trang chi tiết, khôi phục góc nhìn qua `?place=&view=`, reduced-motion không chạy chuyển cảnh camera,
  tắt JS vẫn có liên kết tĩnh, không lỗi JS/404/tràn ngang.

## Chưa làm (và vì sao)

- **Chưa thay bản đồ ảnh đang chạy** (`vung-tau.html` + `js/photo-map.js` + `data/vung-tau-photo-scenes.js`):
  V6 cần đúng ảnh 4000 × 2000 và bốn toạ độ của chính ảnh đó. Không có ảnh thì không thể đối chiếu ghim,
  nên chưa thể bỏ hệ ba góc mà không tạo khoảng trống thông tin.
- **Chưa gắn `spatial-arrival.js` vào trang chi tiết sản phẩm**: nút "Trở về bản đồ ảnh" của V6 trỏ về
  `prototype-vung-tau-photo-map/`, trong khi bản đồ đang chạy vẫn gửi `?from=photo-map`. Gắn sớm sẽ đổi
  đích quay về của người dùng hiện tại. Việc này đi cùng lần chuyển bản đồ.
- **Chưa dịch nhãn V6** (en/ja/ko/zh-Hans): bản thử vốn chỉ có tiếng Việt; nhãn mới sẽ dịch cùng đợt
  chuyển sản phẩm để không tạo chuỗi chết trong `js/i18n.js`.
- **Chưa sửa số đếm trong bản thử**: V6 ghi "Tám địa danh" trong khi dữ liệu nay có 14; đúng như
  `DOC-TRUOC-ARENA.md` cảnh báo, số đếm V6 không được mang sang danh mục 14 điểm. Sửa cùng lúc với
  lần chuyển sản phẩm, khi bản thử không còn là ảnh chụp của bản duyệt.

## Điều kiện để chuyển sản phẩm (khi ảnh được duyệt)

1. Đặt `hai-bo-bien.webp` đúng SHA-256 vào `prototype-vung-tau-photo-map/assets/` hoặc `images/photo-map/`.
2. Đối chiếu lại 4 ghim trên chính ảnh nguồn; ghi tác giả, giấy phép, URL giấy phép, ngày chụp vào `scene.js`.
3. Đổi `vung-tau.html` sang nạp `map.js`/`spatial*.js` của V6, bỏ bộ chọn góc, thay `DAO_VIET_PHOTO_SCENES`
   bằng một cảnh, gắn `spatial-arrival.js` vào 14 trang chi tiết Vũng Tàu.
4. Sửa số đếm "Tám/14", dịch 4 ngôn ngữ, chạy lại 25 script và `qa-site-browser.cjs` (42 URL).
