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

---

## Cập nhật 21/12/2026 — UX mới + 9 neo

Nguồn: hai bình luận của chủ dự án tại issue #39 (bảng đối chiếu 21/12 và điều chỉnh UX).

### Đã làm

1. **Bỏ danh sách địa danh trong khung bản đồ.** Điều hướng chính bằng vuốt ngang (điện thoại) và mũi tên
   trái/phải trên khung ảnh + trên thẻ (desktop), bàn phím `←` `→`. Mỗi lần đổi điểm, thẻ cập nhật
   tên/nhóm/ảnh/ghi công/CTA và camera bay tới neo đã đối chiếu.
2. **9 neo đúng bảng 21/12** cho ảnh 4000 × 2000: 4 neo cũ (Bãi Sau .650/.541, Bãi Trước .273/.530,
   Hải đăng .350/.668, Mũi Nghinh Phong .940/.572) + 5 neo mới (Bạch Dinh .231/.456, Tượng Chúa .81825/.553,
   Đình Thắng Tam .4505/.5555, Bảo tàng BR-VT .241/.461, Hòn Bà .82125/.54). Bảng lưu ở
   `docs/handover/panorama-v6-source/pin-v6-dot-20261221.json`.
3. **5 địa danh không neo** giữ ngoài bản đồ, mở từ danh mục 14 điểm; không tạo toạ độ giả.
4. **Phân biệt cử chỉ:** vuốt một ngón khi ảnh chưa tự zoom = đổi điểm; kéo khi người dùng đã zoom = pan;
   hai ngón = pinch. Pinch và pan đều không đổi điểm (có test).
5. **Hover** chỉ trên thiết bị chuột: ảnh trong thẻ phóng 1.04 trong 220 ms, khung `overflow:hidden`,
   thẻ không đổi bề rộng; `prefers-reduced-motion` tắt hover và chuyển cảnh.
6. **5 ngôn ngữ** cho nhãn giao diện: vi/en/ja/ko/zh-Hans (`?lang=`), tên địa danh và ghi công giữ nguyên.
7. **Ảnh tạm có giấy phép** để bản thử xem được: Pexels (Toàn BDS) 1920 × 1080, 2 neo đối chiếu lại trên
   chính ảnh đó. Trang tự lùi về ảnh này khi thiếu ảnh V6 và banner nêu rõ lý do.

### Tìm panorama thay thế

Đã tra Commons (API tìm kiếm + thể loại ảnh trên không của Vũng Tàu): không có ảnh nào đồng thời
**hai bãi rõ trong cùng khung – đủ kích thước – quyền rõ ràng**. Ứng viên gần nhất
`File:Vung Tau mount Nho panorama.jpg` (CC BY-SA 4.0, 5381 × 1720) bị tiền cảnh che Bãi Trước như Dot đã ghi.
Các ảnh stock (Shutterstock/iStock) không có quyền sử dụng và không đủ hai bãi. Sandbox chỉ ra ngoài được
github/npm/pypi nên không tải trực tiếp được tệp Commons; không dùng ảnh AI. Vì vậy bản thử dùng ảnh Pexels
đã có quyền, và điều kiện thay ảnh V6 vẫn như mục dưới.

### Kiểm thử

- `node scripts/test-panorama-v6-source.cjs` → **127 kiểm tra PASS**: checksum 20 tệp bàn giao, 9 neo khớp
  bảng 21/12 (kèm quy đổi pixel), 5 địa danh ngoài bản đồ, không còn danh sách/bộ chọn góc, có vuốt/mũi tên/
  bàn phím/reduced-motion/khôi phục góc nhìn, hover 1.03–1.05, đủ 5 ngôn ngữ, không ảnh V6 trong repo.
- `node scripts/qa-panorama-v6-browser.cjs` → **PASS** ở 320/390/430/1366: vuốt, mũi tên, bàn phím,
  pinch/pan không đổi điểm, thao tác nhanh giữ thẻ ↔ ghim đồng bộ, V6 9 neo đúng toạ độ, mặc định lùi về
  ảnh Pexels, khôi phục điểm/zoom, hover không đổi layout, 5 ngôn ngữ, reduced-motion, tắt JS vẫn có liên kết,
  không lỗi JS/404/tràn ngang.
- 24 script `check-*`/`test-*`, `qa-site-browser.cjs` (42 URL) và `check-page-meta.cjs` vẫn PASS.

### Vẫn chờ

- Ảnh V6 4000 × 2000 có quyền rõ ràng. Khi có: đặt đúng SHA-256, đối chiếu lại 9 neo **trên chính ảnh đó**,
  điền tác giả/giấy phép/ngày chụp, bỏ banner "chưa phát hành", rồi mới chuyển `vung-tau.html` sang không gian
  duy nhất và gắn `spatial-arrival.js` vào 14 trang chi tiết.

### Cập nhật hover + trạng thái thu phóng (cùng ngày)

- **Hover phóng to cả khung**: `.place-figure` (ảnh + ghi công) scale 1.04 trong 220 ms, ảnh bên trong
  không tự phóng; khung `overflow:hidden` nên nội dung không bị cắt, `transform` không đổi layout, có
  `box-shadow` nhẹ. Chỉ bật với `hover:hover` và `pointer:fine`; `prefers-reduced-motion` tắt cả transform.
- **320 px**: hạ khung ảnh xuống `inset:96px 0 66px` và thu tiêu đề để tiêu đề không phủ lên ảnh
  (trước đó lấn 8,2 px — nguồn của cảm giác "lệch ảnh" trên máy nhỏ).
- **Trạng thái thu phóng**: thêm kiểm tự động đo hình học ở 320/390/430/1366 — sau pinch, sau khi kéo
  và sau "Về toàn cảnh", ảnh phải phủ kín khung (không lộ mép nào) và tâm ghim phải trùng toạ độ chuẩn hoá
  của neo (sai số < 1,2 px). Pan/pinch vẫn không đổi địa danh.
- **Ảnh tạm 2 neo không được gọi là bản hoàn chỉnh**: banner 5 ngôn ngữ ghi rõ "Ảnh tạm 2 neo (Bãi Sau,
  Hòn Bà) — không phải Panorama V6 hoàn chỉnh".

### Ảnh chủ dự án chọn 21/12 (Lao Động / Sở Du lịch) — đã chuẩn bị, chưa có tệp

Chủ dự án chọn ảnh đầu tiên trong bài
[Vũng Tàu kêu gọi đầu tư 4 khu đô thị khủng](https://laodong.vn/photo/vung-tau-keu-goi-dau-tu-4-khu-do-thi-khung-1276212.ldo)
(Thành An, 14/12/2023), ghi công dưới ảnh **"Ảnh: Sở Du lịch"**, tệp 1200 × 675 (16:9),
SHA-256 `c06f297c2d708f9483bf65930a59707e8dfb4acfe3043f9f5d4b3ecd93bca444`:

`https://media-cdn-v2.laodong.vn/storage/newsportal/2023/12/5/1276212/Toan-Canh-VT---So-DL.jpg`

**Không tải được tệp trong sandbox** (ghi lỗi thay vì xin ZIP):

| Lần thử | Kết quả |
| --- | --- |
| `curl` tới `media-cdn-v2.laodong.vn` và `laodong.vn` | `http=000`, 0 byte |
| `urllib` cùng URL | `URLError: TLS/SSL connection has been closed (EOF)` |
| DNS | phân giải được (`128.1.50.189`) — chặn ở tầng ra ngoài, không phải sai tên miền |

Sandbox chỉ ra ngoài được `github.com`, `codeload.github.com`, `api.github.com`, `registry.npmjs.org`,
`pypi.org`; vì vậy tệp phải vào qua GitHub (nhánh handoff hoặc tệp đính kèm issue), không qua CDN báo.

Đã chuẩn bị sẵn trong mã:

- `scene.js` có không gian `laodong`: 1200 × 675, ghi công "Sở Du lịch", URL bài báo + URL ảnh trực tiếp,
  `rightsStatus: 'unverified'`, `license: null`, `sha256` để kiểm khi có tệp, **`points: {}`** — chưa đối chiếu
  neo nào và **không** chép toạ độ của ảnh 4000 × 2000.
- `DAO_VIET_PHOTO_SPACE_ORDER = ['laodong', 'v6', 'standin']`: đặt tệp vào `prototype-vung-tau-photo-map/assets/`
  là preview tự dùng ảnh này; thiếu tệp thì tự lùi về ảnh V6 rồi ảnh tạm có giấy phép.
- Trạng thái ảnh chưa có neo: hiện ghi chú "chưa đối chiếu neo nào trên ảnh này" (5 ngôn ngữ), ẩn thẻ và
  điều hướng điểm, vẫn giữ liên kết danh mục 14 địa danh.
- Ảnh 16:9 được nạp theo kích thước thật (`naturalWidth/Height`) nên giữ đúng tỉ lệ, không bị kéo giãn.

**Việc còn lại khi có tệp:** kiểm SHA-256 → mở ảnh → đối chiếu từng neo trên chính ảnh 16:9 → điền `points` →
gửi bảng neo cho chủ dự án duyệt → chỉ sau đó mới bỏ nhãn "chưa phát hành".
