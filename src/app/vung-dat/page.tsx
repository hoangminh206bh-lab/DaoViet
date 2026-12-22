import type { Metadata } from "next";
import { RegionsIndex } from "@/components/ExploreClient";
export const metadata: Metadata = { title: "Vùng đất", description: "Các vùng du lịch Việt Nam theo ba miền." };
export default function Page() { return <RegionsIndex />; }
