import { Suspense } from "react";
import type { Metadata } from "next";
import Explore from "@/views/Explore";
export const metadata: Metadata = { title: "Khám phá", description: "Lọc địa danh theo miền, vùng, loại trải nghiệm, mùa, ngân sách và người đi cùng." };
export default function Page() { return <Suspense fallback={<div className="wrap sec">…</div>}><Explore /></Suspense>; }
