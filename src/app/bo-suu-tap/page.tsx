import { Suspense } from "react";
import type { Metadata } from "next";
import { Collections } from "@/views/Misc";
export const metadata: Metadata = { title: "Bộ sưu tập và chuyến đi ngắn" };
export default function Page() { return <Suspense fallback={null}><Collections /></Suspense>; }
