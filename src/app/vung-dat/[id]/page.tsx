import { notFound } from "next/navigation";
import type { Metadata } from "next";
import regions from "@/data/regions.json";
import { RegionView } from "@/views/Regions";
export const dynamicParams = false;
export function generateStaticParams() { return (regions as { id: string }[]).map((r) => ({ id: r.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const r = (regions as { id: string; n: string; tag: string; intro: string }[]).find((x) => x.id === id);
  return r ? { title: r.n, description: `${r.tag}. ${r.intro}`.slice(0, 200), openGraph: { title: `${r.n} — Dạo Việt`, description: r.tag } } : {};
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; if (!(regions as { id: string }[]).some((r) => r.id === id)) notFound(); return <RegionView id={id} />; }
