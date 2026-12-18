# Báo cáo Release Candidate — 18/12/2026

Nhánh `arena/64b563e4-daoviet`. Mốc so sánh `origin/main` = `6d3db50`. Toàn bộ số liệu dưới đây đo trong sandbox bằng Chromium thật (Playwright + `chrome-headless-shell` 141), không dùng kết quả kiểm tra tĩnh thay cho trình duyệt.

## 1. Phạm vi thay đổi so với `main`

- 30 commit, 93 tệp, +4.198 / −768 dòng.
- Nhóm thay đổi: tour 3D Đà Lạt (đồng bộ chấm/bộ chọn, reduced-motion, texture), hành trình ven biển, trang chủ Final, trang chi tiết hai vùng, trình lập kế hoạch 3 bước, ghi công ảnh, kiểm thử và tài liệu bàn giao.
- Ba commit của lượt này: `488f6f2` (accessibility), `3506f62` (giấy phép ảnh), `e33207a` (mở rộng phạm vi axe ra toàn sitemap).

## 2. Kết quả kiểm thử

### 2.1 Accessibility (axe-core 4.10.3, WCAG 2.0/2.1/2.2 A + AA)

- **31 trang trong `sitemap.xml` × 2 khung (390×844, 1440×900) + tour 3D ở trạng thái đã chọn điểm dừng: 0 vi phạm.**
- Đã sửa trong `488f6f2`:
  - 19 cặp màu chữ/nền dưới 4.5:1 trong `prototype-trip-planner/planner.css` (mức thấp nhất sau sửa ≈ 4.6:1).
  - `<aside>` lồng trong `<main>` (`.setup-rail`, `.advanced-rail`, `.privacy-card`, `.experience-note`) → `<section>` có `aria-label`, hết vi phạm `landmark-complementary-is-top-level`.
  - `#loader` chuyển vào trong `<main>`, `<canvas id="scene3d">` đặt `aria-hidden="true"` → hết vi phạm `region`.
  - Thêm chỉ báo focus cho ô tìm kiếm địa danh (`.search-field:focus-within`).
- Kiểm tra bàn phím/cấu trúc (thêm vào `scripts/qa-accessibility-browser.cjs`): `lang="vi"`, đúng một `<main>` và một `<h1>`, 12 lần Tab liên tiếp có chỉ báo focus nhìn thấy được (so sánh với bản sao không focus của chính phần tử và phần tử cha), không phần tử 0×0, không kẹt focus, nút menu mobile có tên và đổi `aria-expanded`. Tất cả đạt trên 6 trang đại diện ở cả hai khung.

### 2.2 Giấy phép ảnh (`scripts/check-image-licenses.cjs`)

- 45 ảnh đang phát (30 ảnh Đà Lạt, 15 ảnh Vũng Tàu) đủ: tác giả, tên tác phẩm, trang nguồn `https`, giấy phép, URL giấy phép khớp họ giấy phép (CC0 / CC BY / CC BY-SA / Pexels / Public Domain), ghi chú chỉnh sửa, alt và caption.
- Kích thước khai báo trong dữ liệu khớp header WebP thật. Đã sửa hai sai lệch: Vườn hoa 1400×880 → **1400×879**, và bổ sung ghi chú chỉnh sửa còn thiếu cho Chùa Linh Phước.
- `images/final/PHOTO-SOURCES.md` phủ đủ 8 ảnh mở đầu; `images/originals` và `images/source-attributions` bị `_config.yml` loại khỏi gói Pages.

### 2.3 Gói phát hành GitHub Pages

`python3 scripts/stage-pages.py /tmp/pages-out`:

- **143 tệp, 14.546.240 byte, 30 URL sitemap, 633 tham chiếu nội bộ, 0 tham chiếu gãy.**
- SHA-256 đường dẫn/nội dung: `8b7e82d7ba07b51ce8826dcd1cf023987ca6d7864f6edda676fcb2af487882f9`.
- Trong gói không có `docs/`, `scripts/`, `images/originals`, `images/source-attributions`, `PHOTO-SOURCES.md`, tệp `.md` của trình lập kế hoạch hay `fixtures`/`qa`.

### 2.4 Bộ kiểm thử còn lại

| Bộ kiểm | Kết quả |
| --- | --- |
| `scripts/check-*.cjs` (9 tệp) | PASS toàn bộ |
| `scripts/test-*.cjs` (6 tệp) | PASS toàn bộ |
| `qa-site-browser.cjs` | PASS: 30 URL sitemap ở 390×844 và 1440×900, 23 địa danh, handoff planner, yêu thích, 3 trang chi tiết động, tour 3D 15 địa danh; không lỗi JS, không 404 nội bộ, không tràn ngang |
| `qa-dalat-3d-browser.cjs` | PASS: 15 địa danh, chấm/`aria-current`/bộ chọn, cuộn tay, phím mũi tên, vuốt cảm ứng, reduced-motion, WebGL/không WebGL, tắt JS, 4 nhóm tour, 6 kích thước màn hình |
| `qa-coastal-browser.cjs` | PASS: 7 viewport, reduced-motion, không lỗi, không phần tử lỗi |
| `qa-final-upgrade-browser.cjs` | PASS: 6 vấn đề Final Upgrade (tỉ lệ ảnh, độ nét khung 3D, phím mũi tên, deep-link, câu phụ hero, vùng chạm 44 px) |

## 3. Lỗi còn tồn tại

### 3.1 Nghiêm trọng

**Không còn lỗi nghiêm trọng đã biết trong phạm vi kiểm được.** Không có vi phạm accessibility mức critical/serious, không có ảnh thiếu ghi công/giấy phép, không có tham chiếu gãy trong gói Pages, không có lỗi JavaScript hay 404 nội bộ trên 30 URL.

### 3.2 Nhỏ (không chặn phát hành)

1. **Chưa kiểm được Safari và Firefox.** `cdn.playwright.dev` và `ftp.mozilla.org` bị chặn trong sandbox (HTTP 000), `apt-get` cũng bị chặn, nên chỉ có bằng chứng trên Chromium. Các điểm dễ lệch giữa trình duyệt: `backdrop-filter`, `image-set`/AVIF trong `hanh-trinh-ven-bien.html`, WebGL trên Safari. Đề nghị chủ dự án mở Live Preview bằng Safari/Firefox thật một lượt.
2. **`images/final/dalat-mist-region.webp` (168 KB) không được mã nguồn tham chiếu** nhưng vẫn nằm trong gói phát hành. Giữ hay bỏ là quyết định của chủ dự án; script kiểm in cảnh báo chứ không coi là lỗi giấy phép.
3. **Chỉ trang `lap-ke-hoach.html` có liên kết “bỏ qua tới nội dung”.** Các trang khác dựa vào landmark (`header`/`nav`/`main`) và cấu trúc tiêu đề — vẫn đạt WCAG 2.4.1 theo hướng dùng landmark, nhưng người chỉ dùng bàn phím phải Tab qua khoảng 8–10 liên kết điều hướng mỗi trang. Nếu muốn đồng nhất, đây là việc nhỏ cho vòng sau.
4. **Hai tệp lưu trữ trong `images/source-attributions/` có tên bị mã hoá sai** (`LÃ¢m_ViÃªn_square…`, `Thiá»n_viá»‡n…`, tức UTF-8 bị đọc như Latin-1). Chỉ ảnh hưởng kho lưu trữ, không vào gói Pages và không ảnh hưởng hiển thị; đổi tên là tuỳ chọn.
5. **Chưa nghiệm thu trên GitHub Pages công khai và thiết bị thật.** Gói đã dựng và kiểm bằng máy chủ tĩnh cục bộ, nhưng chưa bật/kiểm URL `hoangminh206bh-lab.github.io/DaoViet` và chưa thử trình đọc màn hình (NVDA/VoiceOver).

## 4. Cách nghiệm thu nhanh

```bash
python3 -m http.server 4189            # từ thư mục gốc repository
# mở http://127.0.0.1:4189/index.html
```

Các luồng nên xem trực tiếp: trang chủ → Đà Lạt → tour 3D (chọn điểm, phím mũi tên, giảm chuyển động) → Vũng Tàu → hành trình ven biển → lập kế hoạch (3 bước, lưu, chuyển sang lịch trình) → trang chi tiết (ghi công ảnh ở chân trang).

## 5. Trạng thái hợp nhất

Pull Request đang ở dạng **Draft**, nhánh `arena/64b563e4-daoviet` → `main`. Chưa merge, chưa đụng `main`, không viết lại Git history.
