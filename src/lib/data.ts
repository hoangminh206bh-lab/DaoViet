import idx from "@/data/generated/index.json";
import regs from "@/data/generated/regions.json";

export type Lang = "vi" | "en" | "zh" | "ko" | "ja";
export interface IPlace {
  id: string; r: string; n: string; nm: Record<string, string>; a: string[]; g: string; gs: string[];
  i: string[]; t: string[]; lat: number | null; lng: number | null; img: 0 | 1; d: number; de: 0 | 1; w: number;
  tk: number | null; hours: 0 | 1; s: string; ed: 0 | 1; iw: number; ih: number; f: string | null;
}
export interface Region {
  id: string; macro: "bac" | "trung" | "nam"; name: string; nm: string[]; aka?: string[]; tagline: string; en: string; intro: string;
  why: string[]; best: string; bestM: number[]; bestNote: string; days: [number, number]; transport: string; food: string;
  tips: string[]; admin: string; center: [number, number]; theme: [string, string, string]; day: number; effort: number;
  hero: string | null; layout: "editorial" | "split" | "full" | "strip"; motion: string; groups: { id: string; name: string }[];
}
export interface Credit {
  file: string; w: number; h: number; alt?: string; caption?: string; author?: string; sourceUrl?: string; license?: string;
  licenseUrl?: string | null; modification?: string; rights?: string; viaArticle?: boolean;
}
export interface Place {
  id: string; region: string; name: string; aka: string[]; group: string; groups: string[]; interests: string[]; tags: string[];
  kicker: string | null; subtitle: string | null; intro: string; special: string | null; experiences: string[]; facts: string[];
  sections: { title: string; text: string }[]; notes: string[]; durationMin: number; durationEst: boolean; durationText: string | null;
  walk: number; ticket: { text: string; amount: number | null; unverified?: boolean } | null; hours: string | null;
  coords: { lat: number; lng: number; type: string; status: string } | null; mapsQuery: string; image: Credit | null; gallery: Credit[];
  sources: { label: string; publisher?: string; url: string }[]; pick: string | null; legacy: boolean; editorial: boolean;
  nm: Record<string, string>; sl: Record<string, string>; trMap: Record<string, Record<string, string>> | null;
}

export const PLACES = idx as unknown as IPlace[];
export const REGIONS = regs as unknown as Region[];
const pMap = new Map(PLACES.map((p) => [p.id, p]));
const rMap = new Map(REGIONS.map((r) => [r.id, r]));
export const placeById = (id: string) => pMap.get(id);
export const regionById = (id: string) => rMap.get(id);
export const placesOfRegion = (rid: string) => PLACES.filter((p) => p.r === rid);
export const groupName = (rid: string, gid: string) => rMap.get(rid)?.groups.find((g) => g.id === gid)?.name ?? "";

export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (p: string) => `${BASE}/img/${p}`;
export const thumb = (id: string) => asset(`t/${id}.webp`);
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://hoangminh206bh-lab.github.io/DaoViet";

/** Ảnh đại diện của địa danh; null nếu chưa có ảnh đã xác minh. */
export function placeImg(p: IPlace) { return p.img ? thumb(p.id) : null; }
/** Ảnh lớn của vùng (ảnh của địa danh được chọn làm đại diện). */
export function regionHeroPlace(r: Region) { return r.hero ? pMap.get(r.hero) ?? null : null; }
export function regionHeroUrl(r: Region): string | null {
  const p = regionHeroPlace(r);
  return p && p.f ? asset(p.f) : null;
}
/** Ảnh gốc (đầy đủ) của địa danh nếu có. */
export const fullImg = (p: IPlace) => (p.f ? asset(p.f) : null);

export const MACROS: { id: Region["macro"]; key: string }[] = [
  { id: "bac", key: "macro.bac" }, { id: "trung", key: "macro.trung" }, { id: "nam", key: "macro.nam" },
];
export const INTERESTS: { id: string; key: string; core?: boolean }[] = [
  { id: "thien-nhien", key: "int.thien-nhien", core: true }, { id: "chup-anh", key: "int.chup-anh", core: true },
  { id: "yen-tinh", key: "int.yen-tinh", core: true }, { id: "phieu-luu", key: "int.phieu-luu", core: true },
  { id: "van-hoa", key: "int.van-hoa", core: true }, { id: "am-thuc", key: "int.am-thuc", core: true },
  { id: "vui-choi", key: "int.vui-choi", core: true }, { id: "nghi-duong", key: "int.nghi-duong" },
  { id: "bien-dao", key: "int.bien-dao" }, { id: "ve-dem", key: "int.ve-dem" }, { id: "dia-phuong", key: "int.dia-phuong" },
  { id: "kien-truc", key: "int.kien-truc" }, { id: "lang-man", key: "int.lang-man" }, { id: "di-bo-nhe", key: "int.di-bo-nhe" },
  { id: "trong-nha", key: "int.trong-nha" }, { id: "gia-dinh", key: "int.gia-dinh" },
];
export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export function haversineKm(a: [number, number], b: [number, number]) {
  const R = 6371, d = Math.PI / 180;
  const dLat = (b[0] - a[0]) * d, dLng = (b[1] - a[1]) * d;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export const hasCoords = (p: IPlace): p is IPlace & { lat: number; lng: number } => p.lat !== null && p.lng !== null;

/** Danh sách nổi bật cho trang chủ (đã lọc theo ảnh có thật). */
export const FEATURED_IDS = ["deo-ma-pi-leng", "trang-an", "pho-co-hoi-an", "vinh-ha-long", "dai-noi-hue", "bai-sao", "xuanhuong", "fansipan"];
export const HIDDEN_IDS = ["ho-thang-hen", "doi-tuc-dup", "con-tan-phong", "pu-luong", "vuon-co-bang-lang", "lang-cham-chau-phong", "ban-pom-coong", "bai-xep", "thac-ta-pua", "hon-rom"];
export function pickIds(ids: string[], n: number) {
  return ids.map(placeById).filter((p): p is IPlace => !!p && !!p.img).slice(0, n);
}
/** Những địa danh tiêu biểu của một vùng (xen kẽ giữa các nhóm), ưu tiên có ảnh. */
export function topPlaces(rid: string, n: number): IPlace[] {
  const list = placesOfRegion(rid);
  const r = rMap.get(rid);
  const byGroup = (r?.groups ?? []).map((g) => list.filter((p) => p.g === g.id).sort((a, b) => b.img - a.img));
  const out: IPlace[] = [];
  for (let i = 0; out.length < n && i < 20; i++) for (const g of byGroup) if (g[i] && out.length < n) out.push(g[i]);
  return out;
}
export const TOTALS = {
  places: PLACES.length, regions: REGIONS.length,
  withImage: PLACES.filter((p) => p.img).length,
  withCoords: PLACES.filter((p) => p.lat !== null).length,
};
