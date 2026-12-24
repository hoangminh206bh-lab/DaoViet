# Dạo Việt — Đi chậm, nhìn kỹ từng vùng đất

Phiên bản nâng cấp điện ảnh **Dạo Việt** giữ nguyên kiến trúc **React 19 + TypeScript + Vite 8 + Tailwind CSS 4 + Framer Motion + Leaflet + Express (dev/preview)** và bảo toàn đầy đủ các trang HTML độc lập cùng dữ liệu xác minh từ `main`.

## Quy mô dữ liệu & tài nguyên hiện tại

- **31 vùng đất**, **244 địa danh** (đã hợp nhất `arena/claude-cinematic-214-complete-20261223` + 2 vùng mới và 30 điểm chọn lọc từ `arena/gpt-luna-cinematic-237-reference-20261223`, giữ nguyên toàn bộ 77 ID cũ từ `main`).
- **215 địa danh có tọa độ xác minh** (đã loại tọa độ sai của `bai-cat-co` và nhãn `bien-dao` sai của `bai-da-mat-trang`).
- **181 địa danh có ảnh WebP cục bộ** (205 dòng ghi công trong `public/data/credits.json`; 63 điểm còn lại để trống ảnh trung thực).
- **5 ngôn ngữ giao diện**: Tiếng Việt (`vi`), English (`en`), 简体中文 (`zh-Hans`), 한국어 (`ko`), 日本語 (`ja`).

## Các trang HTML độc lập (mở trực tiếp trên GitHub Pages)

Các trang dưới đây là **file HTML thật** nằm trong `public/` và được copy nguyên vẹn vào `dist/` (không phải route `HashRouter` hay trang chuyển hướng):

| Trang | Vai trò |
| --- | --- |
| `index.html` | Ứng dụng chính Dạo Việt (React/Vite, `base: "./"`, `HashRouter` cho điều hướng nội bộ, chân trang liên kết trực tiếp sang các trang HTML độc lập) |
| `lienhe.html` | Trang liên hệ (biểu mẫu EmailJS từ `main`, kèm `lienhe-thanhcong.html`) |
| `hanh-trinh-ven-bien.html` | Bài biên tập Hành trình ven biển Vũng Tàu kèm bản đồ SVG tương tác |
| `international.html` | Hướng dẫn du khách quốc tế (5 ngôn ngữ) |
| `dalat-3d.html`, `vung-tau-3d.html`, `ha-giang-3d.html`, `phan-thiet-3d.html` | Các hành trình 3D tùy chọn giữ lại từ `main` |
| `dia-danh/*.html` | 77 trang chi tiết cũ giữ nguyên để bảo toàn liên kết đã phát hành |
| `404.html` | Trang báo lỗi 404 |

## Chạy cục bộ trong VS Code

Yêu cầu **Node.js >= 18** (khuyến nghị Node 22 như trong CI).

```bash
npm install          # hoặc: npm ci
npm run dev          # Chạy server Express cổng 3000 (phục vụ dist/ nếu có, hoặc Vite middleware + public/ nếu chưa build)
```

Mở trình duyệt tại <http://localhost:3000>.

### Kiểm tra, build và xem trước bản production (`dist/`)

```bash
npm run lint         # TypeScript type-check (tsc --noEmit) + kiểm tra cú pháp server.js
npm run build        # Build bản tĩnh hoàn chỉnh ra thư mục dist/
npm run preview      # Chạy Vite preview phục vụ dist/ (mặc định http://localhost:4173)
```

### Kiểm tra đường dẫn tương đối dưới `/DaoViet/`

Vì `vite.config.ts` đặt `base: "./"` và mọi liên kết nội bộ dùng đường dẫn tương đối (`./lienhe.html`, `./img/...`, `./data/...`), ứng dụng chạy đúng khi host dưới subpath GitHub Pages `/DaoViet/`:

```bash
npm run build
mkdir -p /tmp/dv-subpath && rm -rf /tmp/dv-subpath/DaoViet && cp -r dist /tmp/dv-subpath/DaoViet
python3 -m http.server 4180 --directory /tmp/dv-subpath
```

Sau đó mở <http://localhost:4180/DaoViet/index.html>, <http://localhost:4180/DaoViet/lienhe.html>, <http://localhost:4180/DaoViet/hanh-trinh-ven-bien.html>, và <http://localhost:4180/DaoViet/international.html>.

## Cấu trúc thư mục chính

```text
index.html                  Entry point Vite/React cho trang chính
src/                        Mã nguồn React/TypeScript (pages, components, lib, data)
public/                     Trang HTML độc lập, ảnh (img/, images/), data/, css/, js/, libs/, dia-danh/, .nojekyll
server.js                   Express server cho npm run dev / npm start (tự fallback sang Vite middleware khi chưa có dist/)
vite.config.ts              Cấu hình Vite (base: "./", outDir: "dist")
tsconfig.json               Cấu hình TypeScript
.github/workflows/          CI/CD gồm deploy-pages.yml (build dist/ + kiểm trang HTML độc lập + deploy Pages)
package.json / package-lock.json / bun.lock
docs/, scripts/             Hồ sơ bàn giao và script kiểm tra cũ
```

## Triển khai GitHub Pages (an toàn)

Workflow **`.github/workflows/deploy-pages.yml`**:
1. Checkout → cài dependency bằng `npm ci`.
2. Chạy `npm run lint` và `npm run build` để tạo `dist/`.
3. Kiểm tra tự động sự tồn tại của `dist/index.html`, `dist/lienhe.html`, `dist/hanh-trinh-ven-bien.html`, `dist/international.html`, `dist/404.html`, và `dist/.nojekyll`.
4. Upload và phát hành **chỉ thư mục `./dist`** qua `actions/upload-pages-artifact@v3` và `actions/deploy-pages@v4`.

> **Quan trọng:** Không đẩy mã nguồn chưa build lên `main` nếu GitHub Pages vẫn đang đặt **Source = Deploy from a branch**. Trước khi merge vào `main`, chủ dự án phải đổi **Settings → Pages → Build and deployment → Source** sang **`GitHub Actions`**.

## Bàn giao qua nhánh riêng & khôi phục

- **Nhánh bàn giao đề xuất (chỉ để QA, không đụng `main`):** `aistudio/cinematic-final-20261223`
- **Nhánh sao lưu gốc:** `backup/pre-cinematic-integration-20261223` (SHA `2f54eeba583bb6d9078d48e6c3f270a2dba2b205`)
- **Hạn chốt nộp bài:** 28/12 — nếu bản mới chưa ổn định hoặc chưa xác minh xong trên Pages, giữ nguyên `main` cũ làm bản nộp.

Cách đưa bản ZIP mã nguồn lên nhánh riêng (chạy trên máy có quyền GitHub):

```bash
git clone https://github.com/hoangminh206bh-lab/DaoViet.git
cd DaoViet
git checkout -b aistudio/cinematic-final-20261223
# Giải nén ZIP mã nguồn vào thư mục tạm rồi đồng bộ vào repo (không chép node_modules, dist, .env)
rsync -av --delete --exclude='.git' --exclude='node_modules' --exclude='dist' --exclude='.env' /duong/dan/thu-muc-giai-nen/ ./
git status
git add -A
git commit -m "handover: Dạo Việt cinematic final build for QA"
git push -u origin aistudio/cinematic-final-20261223
```

## Ghi chú ảnh & bản quyền

Ảnh cục bộ trong `public/img/` và `public/images/` đi kèm thông tin tác giả, nguồn và giấy phép trong `public/data/credits.json` và trang Ghi công (`#/ghi-cong`). Không dùng ảnh AI để giả làm cảnh quan thực tế. Biểu mẫu `lienhe.html` dùng EmailJS Browser SDK cục bộ (chỉ public key, không có private secret); trang Góp ý (`#/gop-y`) dùng liên kết mở GitHub Issue có sẵn hoặc sao chép nội dung.
