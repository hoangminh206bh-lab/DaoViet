import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JourneyLoader from "@/components/JourneyLoader";
import { REGIONS, regionById } from "@/lib/data";
export const dynamicParams = false;
export function generateStaticParams() { return REGIONS.map((r) => ({ region: r.id })); }
export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const { region } = await params; const r = regionById(region);
  return r ? { title: `Hành trình ${r.name}`, description: `Hành trình hình ảnh qua ${r.name}: ${r.tagline}` } : {};
}
export default async function Page({ params }: { params: Promise<{ region: string }> }) {
  const { region } = await params;
  if (!regionById(region)) notFound();
  return <JourneyLoader id={region} />;
}
