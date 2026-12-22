import type { MetadataRoute } from "next";
import { PLACES, REGIONS, siteUrl } from "@/lib/data";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const fixed = ["", "kham-pha", "vung-dat", "goi-y", "ban-do", "lich-trinh", "bo-suu-tap", "theo-mua", "so-sanh", "lien-he", "nguon"].map((p) => ({ url: `${siteUrl}/${p}${p ? "/" : ""}` }));
  return [...fixed, ...REGIONS.flatMap((r) => [{ url: `${siteUrl}/vung-dat/${r.id}/` }, { url: `${siteUrl}/hanh-trinh/${r.id}/` }]), ...PLACES.map((p) => ({ url: `${siteUrl}/dia-danh/${p.id}/` }))];
}
