import { Suspense } from "react";
import type { Metadata } from "next";
import Planner from "@/views/Planner";
export const metadata: Metadata = { title: "Lịch trình", description: "Bộ lập lịch trình chuyến đi: chia ngày, ghim điểm, ước tính chi phí." };
export default function Page() { return <Suspense fallback={null}><Planner /></Suspense>; }
