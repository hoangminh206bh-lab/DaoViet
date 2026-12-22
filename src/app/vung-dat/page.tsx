import type { Metadata } from "next";
import { RegionsIndex } from "@/views/Regions";
export const metadata: Metadata = { title: "Vùng đất", description: "Hơn 30 vùng khám phá khắp Việt Nam, từ Hà Giang đến Côn Đảo." };
export default function Page() { return <RegionsIndex />; }
