import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import { Footer, Nav, Overlays } from "@/components/Chrome";

export const metadata: Metadata = {
  title: { default: "Dạo Việt — Đi chậm, nhìn kỹ", template: "%s · Dạo Việt" },
  description: "Dạo Việt giúp bạn khám phá Đà Lạt, Vũng Tàu, Hà Giang và Phan Thiết qua 77 địa danh, gợi ý theo sở thích và bộ lập lịch trình.",
  icons: { icon: "/images/brand/favicon.svg" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f3eee4" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:bg-paper focus:p-3">
          Bỏ qua điều hướng
        </a>
        <Nav />
        <div id="main">{children}</div>
        <Footer />
        <Overlays />
      </body>
    </html>
  );
}
