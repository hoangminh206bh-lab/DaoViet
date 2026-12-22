import type { Metadata } from "next";
import full from "@/data/places-full.json";
import { SourcesView, type CreditRow } from "@/views/Misc";
export const metadata: Metadata = { title: "Nguồn dữ liệu và ghi công ảnh" };
type P = { id: string; name: string; region: string; kind: string; coord: unknown; images: { author: string; license: string; sourceUrl: string; licenseUrl: string; sourceLabel: string }[] };
export default function Page() {
  const ps = Object.values(full as unknown as Record<string, P>);
  const rows: CreditRow[] = ps.flatMap((p) => p.images.map((i) => ({ id: p.id, n: p.name, r: p.region, author: i.author, license: i.license, src: i.sourceUrl, lic: i.licenseUrl, sourceLabel: i.sourceLabel })));
  const regions = new Set(ps.map((p) => p.region));
  const stats = { places: ps.length, regions: regions.size, withImage: ps.filter((p) => p.images.length).length, withCoord: ps.filter((p) => p.coord).length, legacy: ps.filter((p) => p.kind === "legacy").length, added: ps.filter((p) => p.kind === "new").length };
  return <SourcesView rows={rows} stats={stats} />;
}
