import type { Metadata } from "next";
import { SelectionClient } from "@/components/ListsClient";
export const metadata: Metadata = { title: "Danh sách chọn chuyến đi" };
export default function Page() { return <SelectionClient />; }
