import type { Lang, PlaceFull } from "./data";

const key = (l: Lang) => (l === "zh" ? "zh-Hans" : l);
/** Bản dịch theo từng câu từ dữ liệu gốc; không có bản dịch thì giữ nguyên tiếng Việt (không tự bịa). */
export function tx(text: string, full: PlaceFull | null | undefined, l: Lang): string {
  if (l === "vi" || !full?.trMap) return text;
  return full.trMap[key(l)]?.[text] ?? text;
}
export function hasTranslation(full: PlaceFull | null | undefined, l: Lang): boolean {
  return l === "vi" || !!(full?.trMap && full.trMap[key(l)] && Object.keys(full.trMap[key(l)]).length);
}
export const mapsUrl = (lat: number, lng: number) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;
export const googleMapsUrl = (lat: number, lng: number) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
