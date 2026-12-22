import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Be_Vietnam_Pro, Playfair_Display } from "next/font/google";
import "./globals.css";
import "../styles/pages.css";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import { Shell } from "@/components/Shell";

const sans = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], weight: ["400", "500", "600"], variable: "--f-sans", display: "swap" });
const serif = Playfair_Display({ subsets: ["latin", "vietnamese"], weight: ["500", "600", "700"], variable: "--f-serif", display: "swap" });

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const metadata: Metadata = {
  title: { default: "Dạo Việt — Đi chậm, nhìn kỹ", template: "%s · Dạo Việt" },
  description: "Cẩm nang khám phá du lịch Việt Nam: hành trình hình ảnh, gợi ý cá nhân hóa, bản đồ và bộ lập lịch trình. Dữ liệu lưu trên thiết bị của bạn.",
  metadataBase: new URL("https://hoangminh206bh-lab.github.io"),
  openGraph: { title: "Dạo Việt — Đi chậm, nhìn kỹ", description: "Khám phá hơn 30 vùng đất và hàng trăm địa danh Việt Nam bằng ảnh thật, bản đồ và lịch trình.", type: "website", locale: "vi_VN", images: [`${base}/img/l/detail-secondary/xuanhuong.webp`] },
  icons: { icon: `${base}/favicon.svg` },
};
export const viewport: Viewport = { themeColor: "#f4efe4", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${sans.variable} ${serif.variable}`}>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
