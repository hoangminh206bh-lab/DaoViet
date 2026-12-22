import type { Metadata } from "next";
import Favorites from "@/components/Favorites";

export const metadata: Metadata = { title: "Yêu thích" };
export default function Page() {
  return <Favorites />;
}
