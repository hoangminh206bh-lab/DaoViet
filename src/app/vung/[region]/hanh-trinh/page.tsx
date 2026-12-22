import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Journey from "@/components/Journey";
import { REGIONS, REGION_MAP } from "@/lib/regions";
import type { RegionId } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const { region } = await params;
  const r = REGION_MAP[region as RegionId];
  return r ? { title: `Hành trình ${r.name}: ${r.journeyTitle}`, description: r.journeyLine } : {};
}
export function generateStaticParams() {
  return REGIONS.map((r) => ({ region: r.id }));
}

export default async function JourneyPage({ params, searchParams }: { params: Promise<{ region: string }>; searchParams: Promise<{ d?: string }> }) {
  const { region } = await params;
  const { d } = await searchParams;
  if (!REGION_MAP[region as RegionId]) notFound();
  return <Journey regionId={region as RegionId} initialId={d} />;
}
