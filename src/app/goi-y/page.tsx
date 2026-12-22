import type { Metadata } from "next";
import Recommend from "@/components/Recommend";

export const metadata: Metadata = { title: "Gợi ý cho bạn", description: "Chọn sở thích và vùng đất để nhận gợi ý địa danh khớp toàn bộ hoặc một phần." };
export default function Page() {
  return <Recommend />;
}
