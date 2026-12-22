import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlaceDetail from "@/components/PlaceDetail";
import { asset, regionById, type Place } from "@/lib/data";
import full from "@/data/generated/places.json";
const ALL = full as unknown as Place[];
export const dynamicParams = false;
export function generateStaticParams() { return ALL.map((p) => ({ id: p.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const p = ALL.find((x) => x.id === id);
  if (!p) return {};
  const r = regionById(p.region);
  return { title: `${p.name} — ${r?.name ?? ""}`, description: p.intro.slice(0, 180), openGraph: { title: `${p.name} — Dạo Việt`, description: p.intro.slice(0, 160), images: p.image ? [asset(p.image.file)] : undefined } };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const p = ALL.find((x) => x.id === id);
  if (!p) notFound();
  return <PlaceDetail place={p} />;
}
