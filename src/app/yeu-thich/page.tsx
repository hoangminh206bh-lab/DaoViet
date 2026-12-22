import type { Metadata } from "next";
import { Favorites } from "@/views/Lists";
export const metadata: Metadata = { title: "Yêu thích" };
export default function Page() { return <Favorites />; }
