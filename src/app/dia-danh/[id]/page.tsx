import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import full from "@/data/places-full.json";
import PlaceView from "@/views/PlaceView";
type P = { id: string; name: string; tagline: string; region: string; images: { file: string }[] };
const all = full as unknown as Record<string, P>;
export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(all).map((id) => ({ id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params; const p = all[id]; if (!p) return {};
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  return { title: p.name, description: p.tagline, openGraph: { title: `${p.name} — Dạo Việt`, description: p.tagline, images: p.images[0] ? [base + p.images[0].file] : undefined } };
}
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params; const p = all[id]; if (!p) notFound();
  return <Suspense fallback={null}><PlaceView id={id} full={p as never} /></Suspense>;
}
