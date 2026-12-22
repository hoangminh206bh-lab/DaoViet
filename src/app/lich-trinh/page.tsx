import type { Metadata } from "next";
import PlannerClient from "@/components/PlannerClient";
export const metadata: Metadata = { title: "Lịch trình", description: "Lập lịch trình chuyến đi: chia ngày, ghim điểm, dự toán chi phí, xuất bản in và JSON." };
export default function Page() { return <PlannerClient />; }
