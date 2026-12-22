import type { Metadata } from "next";
import { Seasons } from "@/views/Misc";
export const metadata: Metadata = { title: "Việt Nam theo mùa" };
export default function Page() { return <Seasons />; }
