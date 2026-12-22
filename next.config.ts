import type { NextConfig } from "next";

// Bản xem trước (Arena): chạy server bình thường.
// Bản GitHub Pages: STATIC_EXPORT=1 npm run build  -> thư mục out/, chạy dưới đường dẫn con /DaoViet
const isPages = process.env.STATIC_EXPORT === "1";
const basePath = isPages ? "/DaoViet" : "";

const nextConfig: NextConfig = {
  ...(isPages ? { output: "export" as const, trailingSlash: true } : {}),
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
