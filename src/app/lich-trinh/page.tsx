import type { Metadata } from "next";
import Planner from "@/components/Planner";

export const metadata: Metadata = { title: "Lịch trình", description: "Tập hợp địa danh, xếp ngày, ghi chú, dự toán chi phí và mở tuyến đường trên Google Maps." };
export default function Page() {
  return <Planner />;
}
