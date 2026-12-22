import type { Metadata } from "next";
import { MapPage } from "@/components/MiscClient";
export const metadata: Metadata = { title: "Bản đồ", description: "Bản đồ các địa danh có tọa độ xác minh, gom cụm, tìm nơi gần một địa danh." };
export default function Page() { return <MapPage />; }
