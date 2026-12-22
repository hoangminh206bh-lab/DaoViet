import type { Metadata } from "next";
import ContactClient from "@/components/ContactClient";
export const metadata: Metadata = { title: "Liên hệ và góp ý" };
export default function Page() { return <ContactClient />; }
