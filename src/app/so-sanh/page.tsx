import type { Metadata } from "next";
import { Compare } from "@/views/Misc";
export const metadata: Metadata = { title: "So sánh vùng đất" };
export default function Page() { return <Compare />; }
