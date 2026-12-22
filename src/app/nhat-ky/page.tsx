import type { Metadata } from "next";
import { Journal } from "@/views/Misc";
export const metadata: Metadata = { title: "Nhật ký" };
export default function Page() { return <Journal />; }
