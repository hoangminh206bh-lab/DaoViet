import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import regions from "@/data/regions.json";
import Journey from "@/views/Journey";
export const dynamicParams = false;
export function generateStaticParams() { return (regions as { id: string }[]).map((r) => ({ id: r.id })); }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> { const { id } = await params; const r = (regions as { id: string; n: string }[]).find((x) => x.id === id); return r ? { title: `Hành trình ${r.n}` } : {}; }
export default async function Page({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; if (!(regions as { id: string }[]).some((r) => r.id === id)) notFound(); return <Suspense fallback={null}><Journey id={id} /></Suspense>; }
