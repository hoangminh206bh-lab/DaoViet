import { Suspense } from "react";
import type { Metadata } from "next";
import { Contact } from "@/views/Misc";
export const metadata: Metadata = { title: "Liên hệ và góp ý" };
export default function Page() { return <Suspense fallback={null}><Contact /></Suspense>; }
