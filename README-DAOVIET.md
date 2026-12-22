# Dạo Việt — bản thiết kế lại (preview độc lập)
- Chạy: `npm install && npm run dev` · Build thường: `npm run build && npm start`
- Build tĩnh cho GitHub Pages (/DaoViet/): `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/DaoViet npm run build` → thư mục `out/`
- Dữ liệu: `scripts/import-legacy.cjs` (77 địa danh từ repo gốc) + `scripts/data/*.cjs` → `scripts/enrich.cjs` (ảnh Commons, tọa độ Wikipedia) → `scripts/geocode.cjs` (OSM) → `scripts/build-data.cjs`.
- Kiểm thử: `node scripts/check-i18n.cjs`, `npx tsx scripts/test-logic.ts`.
