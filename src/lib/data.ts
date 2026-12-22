import regionsJson from "@/data/regions.json";
import placesJson from "@/data/places.json";

export type Region = {
  id: string; n: string; en: string; a: "bac" | "trung" | "nam"; adm: string; tag: string; tagEn: string; intro: string;
  why: string[]; best: string; bm: [number, number]; dur: string; tr: string; food: string; tips: string[];
  bud: number; act: number; pal: [string, string, string]; style: "a" | "b" | "c"; motion: "fade" | "slide" | "zoom" | "rise";
  c: [number, number]; groups: { id: string; name: string }[]; coverPlace: string | null;
};
export type Place = {
  id: string; r: string; n: string; g: string[]; i: string[]; t: string; c: [number, number] | null;
  img: string | null; alt: string | null; h: number; m: number[] | null; w: number; who: string[]; tg: string[]; k: "legacy" | "new";
};

export const REGIONS = regionsJson as unknown as Region[];
export const PLACES = placesJson as unknown as Place[];
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const asset = (p: string) => (p.startsWith("http") ? p : BASE + p);

export const regionById: Record<string, Region> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
export const placeById: Record<string, Place> = Object.fromEntries(PLACES.map((p) => [p.id, p]));
export const placesOf = (rid: string) => PLACES.filter((p) => p.r === rid);
export const AREAS = [
  { id: "bac", name: "Miền Bắc" }, { id: "trung", name: "Miền Trung và Tây Nguyên" }, { id: "nam", name: "Miền Nam và biển đảo" },
] as const;
export const INTERESTS: { id: string; name: string; core?: boolean }[] = [
  { id: "thien-nhien", name: "Thiên nhiên và cảnh quan", core: true }, { id: "chup-anh", name: "Chụp ảnh và ánh sáng đẹp", core: true },
  { id: "yen-tinh", name: "Yên tĩnh và đi chậm", core: true }, { id: "phieu-luu", name: "Phiêu lưu và cung đường", core: true },
  { id: "van-hoa", name: "Văn hóa và di sản", core: true }, { id: "am-thuc", name: "Ẩm thực và đời sống", core: true },
  { id: "vui-choi", name: "Vui chơi và giải trí", core: true }, { id: "nghi-duong", name: "Nghỉ dưỡng" }, { id: "bien-dao", name: "Biển đảo" },
  { id: "ve-dem", name: "Hoạt động về đêm" }, { id: "dia-phuong", name: "Trải nghiệm địa phương" }, { id: "kien-truc", name: "Khám phá kiến trúc" },
  { id: "lang-man", name: "Lãng mạn" }, { id: "di-bo-nhe", name: "Đi bộ nhẹ" }, { id: "trong-nha", name: "Hoạt động trong nhà" },
];
export const interestName = (id: string) => INTERESTS.find((x) => x.id === id)?.name ?? id;
export const WHO = [
  { id: "solo", name: "Đi một mình" }, { id: "couple", name: "Đi cùng người yêu" }, { id: "friends", name: "Đi cùng bạn bè" },
  { id: "family", name: "Đi cùng gia đình" }, { id: "kids", name: "Có trẻ em" }, { id: "elderly", name: "Có người lớn tuổi" },
];
export const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
export const walkLabel = (w: number) => (w <= 1 ? "Đi bộ nhẹ" : w === 2 ? "Đi bộ vừa phải" : "Cần đi bộ hoặc leo nhiều");
export const budgetLabel = (b: number) => ["", "Tiết kiệm", "Vừa phải", "Thoải mái", "Cao cấp"][b] ?? "";
export const monthsText = (m: number[] | null) => (!m ? "Quanh năm" : m.length === 12 ? "Quanh năm" : `Tháng ${m[0]}–${m[m.length - 1]}`);
export const groupName = (rid: string, gid: string) => regionById[rid]?.groups.find((g) => g.id === gid)?.name ?? gid;
export const regionName = (r: Region, lang: string) => (lang === "en" ? r.en : r.n);

/** Ảnh dùng để hiển thị: ảnh thật của địa danh, hoặc ảnh đại diện vùng (có đánh dấu). */
export function placeImage(p: Place): { src: string; alt: string; fallback: boolean } {
  if (p.img) return { src: asset(p.img), alt: p.alt || p.n, fallback: false };
  const cp = regionById[p.r]?.coverPlace ? placeById[regionById[p.r].coverPlace!] : null;
  return { src: cp?.img ? asset(cp.img) : "", alt: `Ảnh đại diện vùng ${regionById[p.r]?.n}`, fallback: true };
}
export function regionCover(r: Region) {
  const cp = r.coverPlace ? placeById[r.coverPlace] : null;
  return cp?.img ? { src: asset(cp.img), alt: cp.alt || cp.n, place: cp } : null;
}
export const hasPhoto = (p: Place) => !!p.img;
export const inSeason = (p: Place, month: number) => !p.m || p.m.includes(month);
