import type { MetadataRoute } from "next";
import regions from "@/data/regions.json";
import places from "@/data/places.json";
export const dynamic = "force-static";
const ORIGIN = "https://hoangminh206bh-lab.github.io"; const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export default function sitemap(): MetadataRoute.Sitemap {
  const top = ["", "/kham-pha", "/vung-dat", "/goi-y", "/ban-do", "/lich-trinh", "/mua", "/bo-suu-tap", "/so-sanh", "/lien-he", "/nguon"];
  return [...top.map((p) => `${BASE}${p}/`), ...(regions as { id: string }[]).flatMap((r) => [`${BASE}/vung-dat/${r.id}/`, `${BASE}/hanh-trinh/${r.id}/`]), ...(places as { id: string }[]).map((p) => `${BASE}/dia-danh/${p.id}/`)].map((u) => ({ url: ORIGIN + u }));
}
