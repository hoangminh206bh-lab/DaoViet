import indexJson from "@/data/places-index.json";
import groupsJson from "@/data/groups.json";
import type { Group, PlaceLite, RegionId } from "./types";

export const PLACES = indexJson as unknown as PlaceLite[];
export const PLACE_MAP: Record<string, PlaceLite> = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const GROUPS = groupsJson as unknown as Record<RegionId, Group[]>;

export const placesOf = (region: RegionId) => PLACES.filter((p) => p.region === region);
export const groupName = (region: RegionId, gid: string) => GROUPS[region]?.find((g) => g.id === gid)?.name ?? gid;

export function fold(s: string) {
  return s
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function hasCoords(p: Pick<PlaceLite, "lat" | "lng">): p is { lat: number; lng: number } & typeof p {
  return typeof p.lat === "number" && typeof p.lng === "number";
}

export function placeHref(id: string, from?: string) {
  return `/dia-danh/${id}${from ? `?tu=${encodeURIComponent(from)}` : ""}`;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export function nearby(id: string, limit = 4, maxKm = 60) {
  const o = PLACE_MAP[id];
  if (!o || !hasCoords(o)) return [];
  return PLACES.filter((p) => p.id !== id && hasCoords(p))
    .map((p) => ({ p, km: haversineKm(o as { lat: number; lng: number }, p as { lat: number; lng: number }) }))
    .filter((x) => x.km <= maxKm)
    .sort((a, b) => a.km - b.km)
    .slice(0, limit);
}

export function mapsDirectionsUrl(stops: PlaceLite[]) {
  const pt = (p: PlaceLite) => (hasCoords(p) ? `${p.lat},${p.lng}` : encodeURIComponent(p.mapsQuery));
  if (stops.length === 0) return "";
  if (stops.length === 1) return `https://www.google.com/maps/search/?api=1&query=${pt(stops[0])}`;
  const s = stops.slice(0, 11);
  const mid = s.slice(1, -1).map(pt).join("%7C");
  return `https://www.google.com/maps/dir/?api=1&origin=${pt(s[0])}&destination=${pt(s[s.length - 1])}${mid ? `&waypoints=${mid}` : ""}&travelmode=driving`;
}

export function mapsPlaceUrl(p: PlaceLite | { lat: number | null; lng: number | null; mapsQuery: string }) {
  if (typeof p.lat === "number" && typeof p.lng === "number") return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapsQuery)}`;
}
