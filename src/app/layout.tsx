import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/playfair-display/index.css";
import "@fontsource-variable/inter/index.css";
import "./globals.css";
import { AppShell } from "@/components/Shell";
import { siteUrl } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl + "/"),
  title: { default: "Dạo Việt — Đi chậm, nhìn kỹ", template: "%s · Dạo Việt" },
  description: "Dạo Việt: khám phá du lịch Việt Nam qua ảnh thật, cẩm nang địa phương, gợi ý cá nhân hóa và bộ lập lịch trình chuẩn bị chuyến đi.",
  openGraph: { title: "Dạo Việt — Đi chậm, nhìn kỹ", description: "Khám phá Việt Nam bằng ảnh thật, hành trình tương tác và bộ lập lịch trình.", type: "website", locale: "vi_VN", siteName: "Dạo Việt" },
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%2323402e'/%3E%3Ctext x='32' y='43' font-size='34' text-anchor='middle' fill='%23e0b25a' font-family='Georgia'%3ED%3C/text%3E%3C/svg%3E" },
};
export const viewport: Viewport = { themeColor: "#23402e", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
