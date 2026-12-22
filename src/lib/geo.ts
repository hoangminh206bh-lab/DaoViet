import type { Place } from "./data";

/** Khoảng cách đường chim bay (km) — KHÔNG phải quãng đường đi thực tế. */
export function crowKm(a: [number, number], b: [number, number]) {
  const t = Math.PI / 180, R = 6371;
  const dLa = (b[0] - a[0]) * t, dLo = (b[1] - a[1]) * t;
  const x = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export const fmtKm = (k: number) => (k < 10 ? k.toFixed(1) : Math.round(k).toString()).replace(".", ",") + " km";
const pt = (p: Place) => (p.c ? `${p.c[0]},${p.c[1]}` : encodeURIComponent(p.n));
export const mapsPlaceUrl = (p: Place) => (p.c ? `https://www.google.com/maps/search/?api=1&query=${p.c[0]},${p.c[1]}` : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.n + ", Việt Nam")}`);
/** Chỉ đường: một điểm → chỉ đường tới điểm đó (điểm đi do Google Maps lấy từ vị trí của người dùng); nhiều điểm → có điểm trung gian. Không bao giờ tạo tuyến đầu = cuối. */
export function mapsRouteUrl(list: Place[], origin?: string) {
  const pts = list.filter((p, i) => i === 0 || pt(p) !== pt(list[i - 1]));
  if (!pts.length) return null;
  const q = new URLSearchParams({ api: "1" });
  if (origin && origin.trim()) q.set("origin", origin.trim());
  if (pts.length === 1) { q.set("destination", pt(pts[0]).replace(/%20/g, " ")); return "https://www.google.com/maps/dir/?" + q.toString(); }
  const used = pts.slice(0, 10);
  const first = used[0], last = used[used.length - 1];
  if (!origin || !origin.trim()) q.set("origin", pt(first).replace(/%20/g, " "));
  q.set("destination", pt(last).replace(/%20/g, " "));
  const mid = (origin && origin.trim() ? used.slice(0, -1) : used.slice(1, -1)).map((p) => pt(p).replace(/%20/g, " "));
  if (mid.length) q.set("waypoints", mid.join("|"));
  return "https://www.google.com/maps/dir/?" + q.toString();
}
export function nearest(p: Place, all: Place[], n = 3, maxKm = 60) {
  if (!p.c) return [];
  return all.filter((x) => x.id !== p.id && x.c).map((x) => ({ p: x, km: crowKm(p.c!, x.c!) })).filter((x) => x.km <= maxKm).sort((a, b) => a.km - b.km).slice(0, n);
}
