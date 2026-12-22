import { PLACES, REGIONS, groupName, type IPlace, type Region } from "./data";
import { COLLECTIONS, type Collection } from "./collections";

export const fold = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

function lev(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let cur = [i];
    let min = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      min = Math.min(min, cur[j]);
    }
    if (min > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
    cur = [];
  }
  return prev[b.length];
}

export interface Intent { id: string; key: string; interests?: string[]; tags?: string[]; words: string[] }
export const INTENTS: Intent[] = [
  { id: "bien", key: "int.bien-dao", interests: ["bien-dao"], words: ["bien", "bai bien", "tam bien", "dao", "ra dao", "beach", "sea", "island"] },
  { id: "may", key: "intent.san-may", tags: ["cao"], words: ["san may", "may", "deo", "tren cao", "ngam toan canh", "view", "viewpoint"] },
  { id: "dem", key: "int.ve-dem", interests: ["ve-dem"], tags: ["dem"], words: ["ve dem", "buoi toi", "ban dem", "di choi buoi toi", "toi", "night", "nightlife", "cho dem"] },
  { id: "anh", key: "int.chup-anh", interests: ["chup-anh"], words: ["chup anh", "song ao", "check in", "photo", "anh dep"] },
  { id: "nhe", key: "intent.nhe-nhang", interests: ["yen-tinh", "di-bo-nhe"], words: ["nhe nhang", "di bo nhe", "thu gian", "yen tinh", "di cham", "binh yen", "relax", "quiet"] },
  { id: "doi", key: "int.lang-man", interests: ["lang-man"], words: ["nguoi yeu", "hen ho", "cap doi", "lang man", "hai nguoi", "couple", "romantic"] },
  { id: "nha", key: "int.trong-nha", interests: ["trong-nha"], tags: ["trongnha"], words: ["trong nha", "tranh mua", "ngay mua", "indoor"] },
  { id: "an", key: "int.am-thuc", interests: ["am-thuc"], tags: ["an"], words: ["am thuc", "mon ngon", "an uong", "an gi", "food"] },
  { id: "cf", key: "intent.ca-phe", tags: ["cafe"], words: ["ca phe", "cafe", "coffee"] },
  { id: "gd", key: "int.gia-dinh", interests: ["gia-dinh"], words: ["gia dinh", "tre em", "tre nho", "tre con", "family", "kids"] },
  { id: "vh", key: "int.van-hoa", interests: ["van-hoa"], words: ["van hoa", "di san", "lich su", "heritage", "culture"] },
  { id: "kt", key: "int.kien-truc", interests: ["kien-truc"], words: ["kien truc", "nha tho", "chua", "architecture"] },
  { id: "tn", key: "int.thien-nhien", interests: ["thien-nhien"], words: ["thien nhien", "canh dep", "canh quan", "rung", "nui", "thac", "ho nuoc", "nature"] },
  { id: "pl", key: "int.phieu-luu", interests: ["phieu-luu"], words: ["phieu luu", "trekking", "leo nui", "kham pha", "adventure"] },
  { id: "dp", key: "int.dia-phuong", interests: ["dia-phuong"], words: ["doi song", "dia phuong", "cho", "lang nghe", "ban lang", "local"] },
];
const ALIASES: Record<string, string[]> = {
  "ha-noi": ["thu do", "hanoi", "ha noi"], "sa-pa": ["sapa", "sa pa", "lao cai", "fansipan"], "tp-ho-chi-minh": ["tphcm", "tp hcm", "hcm", "hcmc", "sai gon", "saigon", "ho chi minh", "tp ho chi minh"],
  "da-lat": ["dalat", "da lat", "lam dong"], "ha-long": ["halong", "ha long", "quang ninh"], "phong-nha": ["phong nha", "ke bang", "quang binh", "son doong"], "buon-ma-thuot": ["bmt", "buon me thuot", "dak lak", "tay nguyen"],
  "mui-ne": ["muine", "mui ne"], "phan-thiet": ["phanthiet", "binh thuan"], "vung-tau": ["vungtau", "ba ria"], "hue": ["co do", "thua thien hue"], "hoi-an": ["hoian", "pho co hoi an"],
  "nha-trang": ["nhatrang", "khanh hoa"], "phu-quoc": ["phuquoc", "dao ngoc"], "con-dao": ["condao"], "can-tho": ["cantho", "mien tay", "tay do"], "ninh-binh": ["ninhbinh", "trang an", "tam coc"], "quy-nhon": ["quynhon", "binh dinh"],
  "da-nang": ["danang", "da nang"], "ha-giang": ["hagiang", "dong van", "ma pi leng", "cao nguyen da"], "cat-ba": ["catba", "hai phong"], "moc-chau": ["mocchau", "son la"], "mai-chau": ["maichau", "hoa binh"],
};
export interface PlaceHit { p: IPlace; score: number; why: string[] }
export interface SearchOut { regions: { r: Region; score: number }[]; places: PlaceHit[]; collections: Collection[]; intents: Intent[]; fuzzy: boolean }

const regionHay = new Map(REGIONS.map((r) => [r.id, [fold(r.name), ...(r.aka ?? []).map(fold), ...r.nm.map(fold), ...(ALIASES[r.id] ?? [])].filter(Boolean)]));
const placeHay = PLACES.map((p) => {
  const reg = REGIONS.find((r) => r.id === p.r)!;
  const name = fold(p.n);
  const names = [name, ...p.a.map(fold), ...Object.values(p.nm).map(fold)];
  const ctx = fold([reg.name, groupName(p.r, p.g), p.s].join(" "));
  return { p, name, names, ctx, flat: name.replace(/ /g, "") };
});
const nameTokens = placeHay.map((h) => h.names.join(" ").split(" ").filter((t) => t.length >= 3));

export function search(q: string): SearchOut {
  const f = fold(q);
  const out: SearchOut = { regions: [], places: [], collections: [], intents: [], fuzzy: false };
  if (!f) return out;
  const toks = f.split(" ").filter(Boolean);
  const flat = f.replace(/ /g, "");
  out.intents = INTENTS.filter((it) => it.words.some((w) => f === w || f.includes(w) || (w.includes(f) && f.length >= 4)));
  for (const r of REGIONS) {
    const hay = regionHay.get(r.id)!;
    let s = 0;
    for (const h of hay) {
      const hf = h.replace(/ /g, "");
      if (h === f || hf === flat) s = Math.max(s, 100);
      else if (h.startsWith(f) || hf.startsWith(flat)) s = Math.max(s, 80);
      else if (h.includes(f) || hf.includes(flat)) s = Math.max(s, 60);
      else if (flat.length >= 4 && lev(flat, hf, flat.length > 6 ? 2 : 1) <= (flat.length > 6 ? 2 : 1)) { s = Math.max(s, 45); out.fuzzy = true; }
    }
    if (s) out.regions.push({ r, score: s });
  }
  out.regions.sort((a, b) => b.score - a.score);
  placeHay.forEach((h, i) => {
    let s = 0;
    const why: string[] = [];
    if (h.name === f) s = 110;
    else if (h.names.some((n) => n.startsWith(f))) s = 90;
    else if (h.names.some((n) => n.includes(f)) || h.flat.includes(flat)) s = 75;
    else if (toks.length > 1 && toks.every((t) => h.names.some((n) => n.includes(t)) || h.ctx.includes(t))) s = 55;
    else if (toks.length === 1 && toks[0].length >= 3 && h.ctx.includes(toks[0])) s = 30;
    if (!s && toks.length) {
      let fz = 0;
      for (const t of toks) if (t.length >= 4 && nameTokens[i].some((nt) => nt === t || lev(t, nt, t.length > 6 ? 2 : 1) <= (t.length > 6 ? 2 : 1))) fz++;
      if (fz === toks.filter((t) => t.length >= 4).length && fz > 0) { s = 40; out.fuzzy = true; }
    }
    for (const it of out.intents) {
      const m = (it.interests ?? []).filter((x) => h.p.i.includes(x)).length + (it.tags ?? []).filter((x) => h.p.t.includes(x)).length;
      if (m) { s += 28 + m * 4; why.push(it.key); }
    }
    for (const rg of out.regions) if (rg.r.id === h.p.r && rg.score >= 60) s += 16;
    if (s) out.places.push({ p: h.p, score: s + (h.p.img ? 2 : 0), why });
  });
  out.places.sort((a, b) => b.score - a.score);
  out.collections = COLLECTIONS.filter((c) => fold(c.vi).includes(f) || fold(c.en).includes(f) || out.intents.some((it) => c.intents?.includes(it.id)));
  return out;
}
