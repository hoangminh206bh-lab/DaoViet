# Gợi ý sở thích hai tầng — 2026-12-20

Mục 3 trong bàn giao PR #37: tách nhóm "khớp đủ" và "khớp một phần" để người dùng thấy ngay
những địa danh đáp ứng **tất cả** sở thích đã chọn, thay vì trộn lẫn với kết quả chỉ khớp một phần.

## Phạm vi thay đổi

| Tệp | Nội dung |
| --- | --- |
| `js/personalization-core.js` | Thêm `groupByMatchTier(places, selectedInterests)` trả `{full, partial, selectedCount}`; dùng `matchedCount` (fallback `matchedInterests.length`), **không đổi thứ tự** đã xếp, export cạnh `rankPlaces`. |
| `js/home-personalization.js` | `renderResultCards()`, `tieredPlacement()`, `fullWidthNote()`, `PARTIAL_PREVIEW = 8`; tiêu đề hai tầng; nút "Xem thêm N điểm khớp một phần" ⇄ "Thu gọn danh sách" với `aria-expanded`. |
| `css/personalization.css` | `.personal-tier-title` (trải hết hàng, vàng `#f6c453`, chữ hoa), `.personal-card[hidden]`, `.personal-tier-more` (cao ≥ 48px, focus-visible trắng). |
| `js/i18n.js` | Bốn quy tắc cho mỗi `en`, `ja`, `ko`, `zh-Hans`: hai tiêu đề tầng, "Xem thêm N…", "Thu gọn danh sách". |
| `scripts/test-personalization.cjs` | Khối test `groupByMatchTier`: không mất/không lặp, giữ thứ tự, một sở thích → không có tầng một phần, tag lạ bị bỏ, mảng rỗng. |
| `scripts/test-personal-card-layout.cjs` | Cập nhật chuỗi cache-version kỳ vọng của `css/personalization.css`. |
| 51 tệp HTML | Chỉ bump `?v=20261220-tiers1` / `?v=20261220c3` ở tệp thực sự đã đổi. |

## Quy tắc hiển thị

- Tách hai tầng **chỉ khi** chọn ≥ 2 sở thích **và** cả hai tầng đều có kết quả.
- Chọn 1 sở thích, hoặc một tầng rỗng → lưới phẳng như trước (giữ `data-place-key`, thứ tự, history/Back–Forward).
- Tầng khớp đủ luôn đứng trước; trong mỗi tầng giữ nguyên thứ tự xếp hạng sẵn có.
- Tầng khớp một phần hiện 8 thẻ đầu; nút mở rộng hiện toàn bộ rồi thu gọn lại đúng 8 thẻ.

## Kiểm thử đã chạy

- `node scripts/test-personalization.cjs` → **189/189 PASS** (gồm 5 assertion mới cho `groupByMatchTier`).
- Toàn bộ **23 script** `check-*` / `test-*` → **23/23 PASS**.
- `node scripts/qa-site-browser.cjs` → PASS 42 URL sitemap ở 390×844 và 1440×900, 35 địa danh, không lỗi JS, không tràn ngang.
- Harness Playwright riêng (ngoài repo) cho hai tầng: 320×700, 390×844, 1366×768 — đúng hai tiêu đề, chỉ 8 thẻ một phần hiện trước, nút đổi nhãn và `aria-expanded` đúng, không tràn ngang; bốn ngôn ngữ `en`/`ja`/`ko`/`zh-Hans` dịch đủ tiêu đề và nút.

## Rủi ro và ghi chú

- Không thêm/bớt địa danh: vẫn 35 (21 Đà Lạt, 14 Vũng Tàu), 42 URL sitemap.
- `groupByMatchTier` là hàm thuần, không đọc DOM; mọi thay đổi giao diện nằm trong `home-personalization.js`.
- Bộ gợi ý vẫn là phép OR: địa danh không khớp sở thích nào không xuất hiện ở cả hai tầng.
- Hoàn tác: `git revert <commit>` của đợt này; không có thay đổi dữ liệu hay ảnh nên không cần build lại trang chi tiết.

## Việc còn mở

- Panorama V6 (issue #39) chờ tệp ZIP từ chủ dự án; chưa có trong workspace nên chưa triển khai.
- Các mục treo từ trước: ảnh hiện trạng Bãi Sau, vị trí Hải đăng trên ảnh gốc, ngày chụp/nhà xuất bản Commons của Mũi Nghinh Phong, EmailJS chỉ báo thành công khi 2xx.
