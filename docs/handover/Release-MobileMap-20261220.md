# Chuẩn bị phát hành PR #38 — sửa lỗi mobile bản đồ ảnh Vũng Tàu

**Ngày:** 2026-12-20 (UTC)
**Nhánh:** `arena/64b563e4-daoviet` → `main` (đang ở `7667ff1`)
**Trạng thái:** sẵn sàng phát hành sau khi chủ dự án thử trên thiết bị thật. **Chưa merge.**

## 1. Phạm vi phát hành (chỉ sửa lỗi)

| Tệp | Thay đổi |
| --- | --- |
| `css/photo-map.css` | Ảnh thu nhỏ trong panel: `height: auto` để `aspect-ratio: 16/9` có hiệu lực (lỗi cũ: cao 1.200 px). Ghi công ảnh ở `≤600px` có nền mờ, bo góc để đọc được trên ảnh nhỏ. |
| `css/i18n.css` | Ẩn dấu vết breadcrumb ở `≤420px` (lỗi cũ: bị cắt còn "V…" ở 320 px); giữ "← Trang chủ" + ô ngôn ngữ. |
| `js/i18n.js` | Thêm quy tắc `/^Ảnh: (.+)$/` cho en/ja/ko/zh-Hans để nhãn ghi công ảnh được dịch; quay lại tiếng Việt khôi phục nguyên văn. |
| `data/vung-tau-photo-scenes.js` | Chỉ sửa chú thích ("ba địa danh còn lại" → chín). Không đổi toạ độ, không đổi ảnh. |
| 47 tệp HTML | Bump cache: `js/i18n.js?v=20261220c2`, `css/i18n.css?v=20261221cjk2`, `css/photo-map.css?v=20261220-mobile4` (chỉ `vung-tau.html` dùng tệp CSS bản đồ). |
| `docs/handover/PR37-TiepNhan-20261220.md` | Báo cáo tiếp nhận PR #37 (4 lỗi + bằng chứng + kiểm thử). |

Không đổi: **35 địa danh** (21/14), ID/nhóm/thứ tự, **42 URL sitemap**, 15 điểm tour 3D, tập ảnh và giấy phép, dữ liệu giá/giờ, planner, form liên hệ.

Panorama V6 **không** nằm trong đợt này — theo dõi tại issue #39 (V6 sẽ thay thế mô hình ba góc ảnh bằng một không gian thống nhất, không thêm góc thứ tư).

## 2. Kiểm tra trước phát hành (log thật, chạy trên nhánh này)

| Hạng mục | Kết quả |
| --- | --- |
| 23 script `check-*`/`test-*` | PASS 23/23, 0 FAIL |
| `qa-site-browser.cjs` | PASS 42 URL ở 390×844 và 1440×900; 35 địa danh; 14 trang chi tiết động; tour 3D 15 điểm; không lỗi JS, không 404 nội bộ, không tràn ngang |
| Bộ kiểm mobile bản đồ ảnh (320/360/390/430/768/1366) | PASS: khung ảnh = tỉ lệ ảnh và phủ kín, 5 ghim hai chiều với danh sách, pin → chi tiết → Back khôi phục đúng cảnh/điểm, 6 bộ lọc, 9 điểm chưa định vị dùng link tĩnh, chọn nhanh, 4 ngôn ngữ phụ, không lỗi console/404/tràn ngang |
| `build-destinations.cjs` + `apply-page-meta.py` + `check-page-meta.cjs` | `updated: (none)`; 48 trang có favicon/manifest, 42 trang trong chỉ mục có canonical/OG/Twitter, sitemap khớp chính sách |

Ảnh chụp QA được tạo trong phiên và không đưa vào repo.

## 3. Rủi ro và cách giảm

- **Rủi ro thấp:** chỉ CSS + một quy tắc dịch; không đổi dữ liệu, không đổi luồng điều hướng.
- Quy tắc `/^Ảnh: (.+)$/` chỉ áp cho text node bắt đầu bằng "Ảnh: " — không khớp tiêu đề/đoạn văn khác; đã kiểm quay lại tiếng Việt trùng khớp từng ký tự trên `vung-tau.html`.
- Ẩn breadcrumb ở `≤420px` không làm mất đường về: nút "← Trang chủ" vẫn hiện và là liên kết tĩnh.

## 4. Các bước phát hành

1. Chủ dự án thử nhanh trên Android/iOS thật: mở `vung-tau.html`, cuộn tới "Bản đồ ảnh", chọn một điểm trong danh sách (ảnh panel phải là 16:9), bấm ghim → trang chi tiết → Back; đổi ngôn ngữ sang English rồi về Tiếng Việt.
2. Merge PR #38 vào `main` (squash hoặc merge commit — repo đang dùng merge commit).
3. Sau khi merge: `git checkout main && git pull`, chạy lại 23 script + `qa-site-browser.cjs` trên `main`.
4. Kiểm trên môi trường công khai: `vung-tau.html` (ảnh panel, ghi công, breadcrumb), một trang chi tiết Vũng Tàu, và trang chủ ở 320 px.
5. Đóng PR #37 sau khi #38 vào `main` để tránh hai luồng song song.

## 5. Hoàn tác

Revert một commit duy nhất trên `main`:

```bash
git revert --no-edit <merge-commit-của-PR-38>
```

Không có migration dữ liệu, không có thay đổi lưu trữ cục bộ (`localStorage`/`sessionStorage`) nên hoàn tác không để lại trạng thái lệch.

## 6. Việc còn mở sau phát hành (không chặn)

- Ảnh hiện trạng Bãi Sau sau chỉnh trang (cần ảnh mới có giấy phép).
- Kiểm vị trí Hải đăng trên ảnh gốc và ngày chụp Mũi Nghinh Phong từ trang Commons.
- EmailJS: chưa gửi email thật (nguyên trạng).
- Đề xuất tách nhóm "khớp đủ / khớp một phần" cho cá nhân hóa (mục 6 của báo cáo tiếp nhận).
- Panorama V6: issue #39.
