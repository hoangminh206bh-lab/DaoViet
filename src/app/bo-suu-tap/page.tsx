import type { Metadata } from "next";
import { CollectionsPage } from "@/components/DiscoverClient";
export const metadata: Metadata = { title: "Bộ sưu tập và chuyến đi ngắn" };
export default function Page() { return <CollectionsPage />; }
