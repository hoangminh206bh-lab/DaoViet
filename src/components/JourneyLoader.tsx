"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Journey from "./Journey";
function Inner({ id }: { id: string }) { const sp = useSearchParams(); return <Journey id={id} start={sp.get("p") ?? undefined} />; }
export default function JourneyLoader({ id }: { id: string }) { return <Suspense fallback={<div className="jr skeleton" />}><Inner id={id} /></Suspense>; }
