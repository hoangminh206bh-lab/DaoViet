import type { Metadata } from "next";
import { Queue } from "@/views/Lists";
export const metadata: Metadata = { title: "Danh sách đã chọn" };
export default function Page() { return <Queue />; }
