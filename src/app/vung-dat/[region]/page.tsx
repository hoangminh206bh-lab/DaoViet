import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RegionClient from "@/components/RegionClient";
import { REGIONS, regionById, regionHeroUrl } from "@/lib/data";
export const dynamicParams = false;
export function generateStaticParams() { return REGIONS.map((r) => ({ region: r.id })); }
export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const { region } = await params; const r = regionById(region);
  if (!r) return {};
  const img = regionHeroUrl(r);
  return { title: r.name, description: `${r.tagline}. ${r.intro}`.slice(0, 200), openGraph: { title: `${r.name} — Dạo Việt`, description: r.tagline, images: img ? [img] : undefined } };
}
export default async function Page({ params }: { params: Promise<{ region: string }> }) {
  const { region } = await params;
  if (!regionById(region)) notFound();
  return <RegionClient id={region} />;
}
