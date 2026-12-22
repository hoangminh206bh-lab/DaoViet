# Dạo Việt — Final Redesign (bản xem thử độc lập)

Đi chậm, nhìn kỹ. Next.js (App Router) + dữ liệu tĩnh JSON; mọi dữ liệu người dùng lưu ở localStorage. Không cần máy chủ/DB để chạy các chức năng cốt lõi.

## Chạy và build
- Dev: `npm run dev` · Preview (server): `npm run build && npm run start`
- GitHub Pages (xuất tĩnh, đường dẫn con `/DaoViet/`): `STATIC_EXPORT=1 npm run build` → thư mục `out/`
- Dựng lại dữ liệu: `node scripts/build-legacy.mjs` (77 địa danh cũ) · `node scripts/fetch-wiki.mjs` · `node scripts/fetch-osm.mjs` · `node scripts/build-data.mjs`
- Kiểm thử logic: `npx tsx scripts/test-logic.ts` · Quét khóa dịch: `node scripts/extract-i18n.mjs`

## Cấu trúc
- `data-src/` nguồn dữ liệu (vùng, seed địa danh mới, cache Wikipedia/Commons/OSM, báo cáo `build-report.json`)
- `src/data/*.json` dữ liệu sinh ra (một nguồn duy nhất) · `public/img/l` ảnh kế thừa · `public/img/p` ảnh mới (WebP, có ghi công)
- `src/lib` (dữ liệu, tìm kiếm, gợi ý, planner, store, i18n) · `src/views` (các trang) · `src/app` (route)
