import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import { placeById, type Lang } from "@/lib/data";
import { importToPlan, langStore } from "@/lib/store";

// Các URL cũ (tour 3D, trang chi tiết thật, bài ven biển) chuyển thông tin qua query.
const incoming = new URL(window.location.href);
const lang = incoming.searchParams.get("lang");
if (lang && ["vi", "en", "zh", "ko", "ja"].includes(lang)) {
  langStore.set(lang as Lang);
  incoming.searchParams.delete("lang");
}
const add = incoming.searchParams.get("add");
if (add && incoming.hash.startsWith("#/chuyen-di")) {
  const id = add.split(":").pop()!;
  if (placeById(id)) importToPlan([id]);
  incoming.searchParams.delete("add");
}
if (incoming.href !== window.location.href) window.history.replaceState(window.history.state, "", incoming.href);


createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
