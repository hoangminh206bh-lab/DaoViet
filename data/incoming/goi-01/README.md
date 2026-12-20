# Gói 01 — dữ liệu nhận từ Dot (20/12/2026)

Thư mục này lưu **bản gốc nhận được** và **bản chuẩn hoá** sau khi tích hợp.

| Tệp | Nội dung |
|---|---|
| `received/Goi-01-du-lieu-Arena.txt` | Bản gốc Dot gửi: `DOC-TRUOC.md` + JSON 3 địa danh. Không sửa. |
| `dalat.json` | Gói chuẩn hoá `dao-viet.place-package/1` cho 2 địa danh Đà Lạt, xuất từ catalog đang chạy. |
| `vung-tau.json` | Gói chuẩn hoá cho 1 địa danh Vũng Tàu (một vùng một gói, theo quy định schema). |

Kiểm tra lại:

```bash
node scripts/validate-place-package.cjs data/incoming/goi-01/dalat.json      # 1 cảnh báo: cáp treo thiếu toạ độ (đã ghi nhận)
node scripts/validate-place-package.cjs data/incoming/goi-01/vung-tau.json   # 0 cảnh báo
```

Xuất lại sau khi sửa catalog:

```bash
node scripts/export-place-package.cjs --region dalat --ids bao-tang-lam-dong,cap-treo-da-lat --out data/incoming/goi-01/dalat.json
node scripts/export-place-package.cjs --region vung-tau --ids nha-lon-long-son --out data/incoming/goi-01/vung-tau.json
```

## Ảnh nhận được (5 ảnh khai báo, 4 tệp thực có)

| Ảnh trong gói | Tệp thực nhận | Kích thước | SHA-256 | Đích trong repo |
|---|---|---|---|---|
| `bao-tang-lam-dong-bia.webp` | có | 1600×1134 | `1e961a49…5bc866` | `images/detail-secondary-2/bao-tang-lam-dong.webp` (ảnh chính) |
| `bao-tang-lam-dong-nha-trung-bay.webp` | có | 1600×1200 | `773bc3c1…68c2aca` | `images/detail-secondary/bao-tang-lam-dong.webp` (ảnh phụ) |
| `cap-treo-da-lat-goc-nhin.webp` | có | 1280×960 | `1cc413a6…d60dfee2` | `images/detail-secondary-2/cap-treo-da-lat.webp` (ảnh chính) |
| `cap-treo-da-lat-bia.webp` | **thiếu** | — | — | — |
| `nha-lon-long-son-bia.webp` | có | 1600×1200 | `687227c0…2c81a7148` | `images/vung-tau/nha-lon-long-son.webp` (ảnh chính) |

- Ảnh được **copy nguyên bản**, không chuyển mã lại, nên SHA-256 trong repo khớp bản nhận (khác
  với ảnh cũ của site vốn đã nén lại).
- `cap-treo-da-lat-bia.webp` chưa có tệp: trang đang dùng ảnh góc nhìn làm ảnh chính và ghi rõ
  "ảnh tư liệu năm 2012". **Không bịa ảnh, không đặt ảnh khác thay thế ngầm.** Khi Dot gửi bổ sung,
  chỉ cần copy vào `images/detail-secondary-2/cap-treo-da-lat-bia.webp` và cập nhật `image`,
  `imageWidth`, `imageHeight`, `imageCredit` của `cap-treo-da-lat` trong `data/dalat.js`.
