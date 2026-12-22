import type { Metadata } from "next";
import { FavoritesClient } from "@/components/ListsClient";
export const metadata: Metadata = { title: "Yêu thích" };
export default function Page() { return <FavoritesClient />; }
