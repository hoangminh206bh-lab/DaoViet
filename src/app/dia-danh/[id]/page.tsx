import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PlaceDetail from "@/components/PlaceDetail";
import full from "@/data/places.json";
import { REGION_MAP } from "@/lib/regions";
import type { PlaceFull } from "@/lib/types";

const ALL = full as unknown as PlaceFull[];

export function generateStaticParams() {
  return ALL.map((p) => ({ id: p.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = ALL.find((x) => x.id === id);
  if (!p) return {};
  const im = p.images[0];
  return {
    title: `${p.name}, ${REGION_MAP[p.region].name}`,
    description: p.intro.slice(0, 160),
    openGraph: im ? { images: [`/${im.src}`] } : undefined,
  };
}

export default async function PlacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = ALL.find((x) => x.id === id);
  if (!p) notFound();
  return <PlaceDetail p={p} />;
}
