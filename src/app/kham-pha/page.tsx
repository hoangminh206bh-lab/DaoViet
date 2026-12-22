import type { Metadata } from "next";
import ExploreClient from "@/components/ExploreClient";
export const metadata: Metadata = { title: "Khám phá", description: "Lọc địa danh Việt Nam theo miền, vùng, loại trải nghiệm, thời lượng, ngân sách và mùa." };
export default function Page() { return <ExploreClient />; }
