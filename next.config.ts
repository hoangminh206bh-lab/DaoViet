import type { NextConfig } from "next";

/*
 * Dạo Việt có thể chạy theo hai cách:
 *  - Preview/máy chủ Node: `npm run build` (mặc định)
 *  - Website tĩnh cho GitHub Pages dưới /DaoViet/:
 *      STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/DaoViet npm run build   → thư mục `out/`
 */
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
const isStatic = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  output: isStatic ? "export" : undefined,
  basePath: base || undefined,
  assetPrefix: base || undefined,
  trailingSlash: isStatic,
  images: { unoptimized: true },
  poweredByHeader: false,
  env: { NEXT_PUBLIC_BASE_PATH: base },
};

export default nextConfig;
