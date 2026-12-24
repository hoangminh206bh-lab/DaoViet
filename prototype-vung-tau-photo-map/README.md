# Bản đồ ảnh Vũng Tàu · Panorama V6 (bản thử, noindex)

Mã nguồn gốc: bàn giao `docs/handover/panorama-v6-source/` (commit `667ed221` của V6, bản trích `611cdac`).
Bản thử giữ camera/zoom/kéo/pinch và chuyển cảnh của V6, đã đổi cách điều hướng theo chỉ đạo 21/12/2026:
**bỏ danh sách địa danh trong khung**, vuốt hoặc dùng mũi tên để đi giữa các điểm có neo.

## Chạy

```bash
python3 -m http.server 4189 --bind 127.0.0.1     # từ thư mục gốc kho
# http://127.0.0.1:4189/prototype-vung-tau-photo-map/
# http://127.0.0.1:4189/prototype-vung-tau-photo-map/?space=v6
# http://127.0.0.1:4189/prototype-vung-tau-photo-map/?lang=en
```

Trang `noindex, nofollow`, không có trong sitemap, không được liên kết từ trang sản phẩm.

## Hai ảnh, một giao diện

| Không gian | Ảnh | Trạng thái | Neo |
| --- | --- | --- | --- |
| `laodong` (ưu tiên 1) | `assets/toan-canh-vt-so-dl.jpg` 1200 × 675 (16:9) | Có trong workspace, **ngoài git** (`.gitignore`); bài báo không nêu giấy phép | 2 neo đối chiếu trên chính ảnh: Bãi Sau (0.7875, 0.4370), Bãi Trước (0.1242, 0.3881) |
| `v6` (ưu tiên 2) | `assets/hai-bo-bien.webp` 4000 × 2000 | **Chưa có trong repo** — giấy phép chưa xác minh | 9 neo theo bảng đối chiếu 21/12 |
| `standin` (ưu tiên 3) | `assets/bai-sau-standin.webp` 1920 × 1080 | Đã có giấy phép Pexels (Toàn BDS) | 2 neo đối chiếu lại trên chính ảnh này |

Trang thử ảnh theo thứ tự `laodong → v6 → standin` và tự bỏ qua ảnh thiếu tệp, nên chỉ cần đặt tệp vào
`assets/` là preview đổi ảnh ngay. Ảnh nạp theo kích thước thật nên giữ đúng tỉ lệ (16:9) và không bị kéo giãn.
Mức phóng khi mở trang là **vừa đủ phủ kín khung** (`cover × 1.001`) chứ không cố định 1.32, nhờ vậy ảnh 16:9
hiện trọn hai bãi và cả hai neo cùng nằm trong khung.

Bảy địa danh còn lại **không** được ghim trên ảnh 16:9: bốn điểm nằm sau lưng máy ảnh (phía nam Núi Nhỏ),
ba công trình trong dải đô thị chỉ rộng vài điểm ảnh. Xem `../docs/handover/PanoramaV6-TiepNhan-20261220.md`.

Đây là hai ảnh cho cùng một giao diện, không phải hai hệ bản đồ song song. Thiếu ảnh V6 thì trang tự dùng
ảnh tạm và banner nói rõ lý do; không có ảnh nào chưa rõ quyền được phát hành.

## Điều hướng

- **Vuốt ngang** trên ảnh để sang điểm trước/sau; **kéo ảnh khi đã tự zoom** là pan; **hai ngón** là pinch —
  hai thao tác sau không đổi điểm.
- Desktop: mũi tên trái/phải trên khung ảnh và trên thẻ; bàn phím `←` `→` đổi điểm, `+` `-` zoom, `Home` về toàn cảnh.
- Thẻ địa danh cập nhật tên, nhóm, ảnh, ghi công, CTA "Xem chi tiết", yêu thích và lịch trình.
- 9 điểm có neo là điểm chuyển camera; 5 địa danh còn lại (`thap-quang-truong-tam-thang`, `ho-may-park`,
  `thich-ca-phat-dai`, `nha-lon-long-son`, `xom-chai-long-son`) mở từ danh mục 14 điểm ở `vung-tau.html`,
  không tạo toạ độ giả.
- Chuyển cảnh sang trang chi tiết giữ nguyên của V6; quay lại bằng `?place=&view=` hoặc nút Back khôi phục
  điểm và mức zoom.
- Hover chỉ bật trên thiết bị có chuột (`hover:hover` và `pointer:fine`): **cả khung ảnh** (kể cả ghi công)
  phóng 1.04 trong 220 ms kèm bóng đổ nhẹ; ảnh bên trong không tự phóng, khung `overflow:hidden` nên không
  cắt mép, `transform` không đổi layout và không tạo thanh cuộn ngang; `prefers-reduced-motion` tắt toàn bộ.
- Ở 320 px, khung ảnh hạ xuống để tiêu đề không phủ lên ảnh; QA đo hình học sau pinch/kéo/reset để chắc
  ảnh phủ kín khung và ghim không lệch neo.

## Ngôn ngữ

5 ngôn ngữ cho nhãn giao diện: `vi` (mặc định), `en`, `ja`, `ko`, `zh-Hans` — `?lang=`. Tên địa danh, tác giả
và giấy phép ảnh giữ nguyên như ghi công gốc.

## Kiểm thử

```bash
node scripts/test-panorama-v6-source.cjs          # 127 kiểm tra tĩnh
DV_BASE_URL=http://127.0.0.1:4189/ CHROME_BIN=… \
  node scripts/qa-panorama-v6-browser.cjs         # 4 kích thước, 5 ngôn ngữ, vuốt/pinch/Back/hover
```

Script trình duyệt chèn ảnh SVG 4000 × 2000 qua route interception khi kiểm `?space=v6`, nên không cần ảnh thật
và không ghi tệp ảnh nào vào repo.

## Ghi chú

- Bản thử **chưa phát hành**: ảnh V6 chưa có quyền, và bản đồ đang chạy ở `vung-tau.html` vẫn là hệ ba góc.
- Bản đồ dùng để khám phá, không dùng để chỉ đường; neo trên ảnh không phải cổng hay lối vào.
