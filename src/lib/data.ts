import idx from "@/data/index.json";
import regs from "@/data/regions.json";
import legacyGroups from "@/data/legacy-groups.json";

export type Lang = "vi" | "en" | "zh" | "ko" | "ja";
export const LANGS: { id: Lang; label: string; native: string }[] = [
  { id: "vi", label: "VI", native: "Tiếng Việt" },
  { id: "en", label: "EN", native: "English" },
  { id: "zh", label: "中文", native: "中文（简体）" },
  { id: "ko", label: "한국어", native: "한국어" },
  { id: "ja", label: "日本語", native: "日本語" },
];

export interface IPlace {
  id: string; r: string; n: string; nm: Record<string, string>; g: string; gs: string[]; i: string[]; t: string[];
  lat: number | null; lng: number | null; img: 0 | 1; d: number | null; de: 0 | 1; tk: number | null; s: string;
  iw: number; ih: number; aka: string[]; se: string | null; lg: 0 | 1; cs: string | null;
}
export interface Region {
  id: string; macro: "bac" | "trung" | "nam"; name: string; nm: string[]; tagline: string; en: string; intro: string;
  why: string[]; best: string; bestM: number[]; bestNote: string; days: [number, number]; transport: string; food: string;
  tips: string[]; admin: string; center: [number, number]; theme: [string, string, string]; day: number; effort: number;
  hero: string | null; layout: "editorial" | "split" | "full" | "strip"; motion: "drift" | "rise" | "zoom" | "slide";
  groups: { id: string; name: string }[];
}
export interface Credit {
  file: string; w: number; h: number; alt?: string; caption?: string; author?: string; sourceUrl?: string; license?: string;
  licenseUrl?: string | null; modification?: string; rights?: string;
}
export interface PlaceFull {
  id: string; region: string; name: string; aka: string[]; group: string; groups: string[]; interests: string[]; tags: string[];
  kicker: string | null; subtitle: string | null; intro: string; special: string | null; experiences: string[]; facts: string[];
  sections: { title: string; text: string }[]; notes: string[]; durationMin: number | null; durationEst: boolean; durationText: string | null;
  ticket: { text: string; amount: number | null; unverified?: boolean } | null; hours: string | null;
  coords: { lat: number; lng: number; type: string; status: string } | null; mapsQuery: string; image: Credit | null; gallery: Credit[];
  sources: { label: string; publisher?: string; url: string }[]; pick: string | null; legacy: boolean;
  nm: Record<string, string>; sl: Record<string, string>; trMap: Record<string, Record<string, string>> | null;
}

export const PLACES = idx as unknown as IPlace[];
export const REGIONS = regs as unknown as Region[];
const pMap = new Map(PLACES.map((p) => [p.id, p]));
const rMap = new Map(REGIONS.map((r) => [r.id, r]));
export const placeById = (id: string) => pMap.get(id);
export const regionById = (id: string) => rMap.get(id);
export const placesOfRegion = (rid: string) => PLACES.filter((p) => p.r === rid);
export const regionIndex = (rid: string) => REGIONS.findIndex((r) => r.id === rid);

// Đường dẫn tương đối: chạy được ở gốc miền, thư mục con hoặc GitHub Pages (HashRouter).
export const asset = (p: string) => `./img/${p}`;
export const thumb = (id: string) => asset(`t/${id}.webp`);
export const hero = (id: string) => asset(`h/${id}.webp`);
export const regionHero = (r: Region) => (r.hero ? hero(r.hero) : null);

export const MACROS: { id: Region["macro"]; key: string }[] = [
  { id: "bac", key: "macro.bac" }, { id: "trung", key: "macro.trung" }, { id: "nam", key: "macro.nam" },
];
export const INTERESTS = [
  "thien-nhien", "chup-anh", "yen-tinh", "phieu-luu", "van-hoa", "am-thuc", "vui-choi", "nghi-duong",
  "bien-dao", "ve-dem", "dia-phuong", "kien-truc", "lang-man", "di-bo-nhe", "trong-nha", "gia-dinh",
];

export function groupName(rid: string, gid: string): string {
  const r = rMap.get(rid);
  const g = r?.groups.find((x) => x.id === gid);
  if (g) return g.name;
  const lg = (legacyGroups as Record<string, { id: string; name: string }[]>)[rid]?.find((x) => x.id === gid);
  return lg?.name ?? "";
}

const nmKey = (l: Lang) => (l === "zh" ? "zh-Hans" : l);
export function placeName(p: IPlace | { n: string; nm: Record<string, string> }, l: Lang) {
  return (l !== "vi" && p.nm && p.nm[nmKey(l)]) || p.n;
}
export function regionName(r: Region, l: Lang) {
  if (l === "vi") return r.name;
  const i = { en: 0, zh: 1, ko: 2, ja: 3 }[l];
  return r.nm[i] || r.name;
}
export const regionTagline = (r: Region, l: Lang) => (l === "vi" ? r.tagline : r.en);
function tidySnippet(s: string) {
  if (s.length === 150 && !/[.!?…]$/.test(s)) {
    const trimmed = s.replace(/\s+\S*$/, "").replace(/[,;:\-–—\s]+$/, "");
    return trimmed + "…";
  }
  return s;
}
export function placeShort(p: IPlace, l: Lang) {
  return l === "vi" ? tidySnippet(p.s) : p.se || tidySnippet(p.s);
}
/** true nếu nội dung hiển thị đang là tiếng Việt gốc dù người dùng chọn ngôn ngữ khác */
export const shortIsOriginal = (p: IPlace, l: Lang) => l !== "vi" && !p.se;

export function haversineKm(a: [number, number], b: [number, number]) {
  const R = 6371, d = Math.PI / 180;
  const dLat = (b[0] - a[0]) * d, dLng = (b[1] - a[1]) * d;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export const hasCoords = (p: IPlace): p is IPlace & { lat: number; lng: number } => p.lat !== null && p.lng !== null;

export const norm = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();

const cache = new Map<string, Promise<PlaceFull>>();
export function loadPlace(id: string): Promise<PlaceFull> {
  let p = cache.get(id);
  if (!p) {
    p = fetch(`./data/places/${id}.json`).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json() as Promise<PlaceFull>;
    });
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return p;
}
export interface CreditRow extends Credit { id: string; name: string; region: string }
let creditsP: Promise<CreditRow[]> | null = null;
export function loadCredits() {
  if (!creditsP) {
    creditsP = fetch("./data/credits.json").then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
    creditsP.catch(() => (creditsP = null));
  }
  return creditsP;
}

export const fmtMoney = (n: number, l: Lang) =>
  new Intl.NumberFormat({ vi: "vi-VN", en: "en-US", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[l]).format(Math.round(n)) + " ₫";
