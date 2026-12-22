"use client";
import dynamic from "next/dynamic";

const MapLazy = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => <div className="h-full min-h-[260px] w-full animate-pulse bg-paper2" aria-hidden />,
});
export default MapLazy;
