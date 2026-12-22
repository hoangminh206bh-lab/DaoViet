import type { Metadata } from "next";
import Reco from "@/views/Reco";
export const metadata: Metadata = { title: "Gợi ý", description: "Gợi ý cá nhân hóa, Hôm nay đi đâu? và một nơi bất ngờ." };
export default function Page() { return <Reco />; }
