import type { Metadata } from "next";
import RecommendClient from "@/components/RecommendClient";
export const metadata: Metadata = { title: "Gợi ý cho bạn", description: "Chọn sở thích và người đi cùng để nhận gợi ý địa danh phù hợp, kèm lý do." };
export default function Page() { return <RecommendClient />; }
