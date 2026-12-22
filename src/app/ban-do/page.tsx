import { Suspense } from "react";
import type { Metadata } from "next";
import MapPage from "@/views/MapView";
export const metadata: Metadata = { title: "Bản đồ", description: "Bản đồ các địa danh có tọa độ đối chiếu nguồn." };
export default function Page() { return <Suspense fallback={null}><MapPage /></Suspense>; }
