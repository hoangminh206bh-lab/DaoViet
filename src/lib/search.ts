import { PLACES, REGIONS, INTERESTS, regionById, type Place, type Region } from "./data";

export const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
const flat = (s: string) => norm(s).replace(/\s/g, "");
const ALIAS: Record<string, string> = { tphcm: "ho-chi-minh", hcm: "ho-chi-minh", saigon: "ho-chi-minh", "sai gon": "ho-chi-minh", sg: "ho-chi-minh", hn: "ha-noi", halong: "ha-long", dn: "da-nang", pq: "phu-quoc", vt: "vung-tau", dl: "da-lat" };
// khái niệm → sở thích (tìm theo mô tả)
const CONCEPTS: { k: string[]; i?: string; who?: string; name: string }[] = [
  { k: ["bien", "tam bien", "bien dao", "dao"], i: "bien-dao", name: "Biển đảo" }, { k: ["san may", "may", "ngam may"], i: "thien-nhien", name: "Thiên nhiên và cảnh quan" },
  { k: ["di choi buoi toi", "buoi toi", "ban dem", "ve dem", "ban toi", "dem", "night"], i: "ve-dem", name: "Hoạt động về đêm" }, { k: ["chup anh", "song ao", "anh dep", "check in"], i: "chup-anh", name: "Chụp ảnh và ánh sáng đẹp" },
  { k: ["nhe nhang", "di nhe", "thu gian", "nghi ngoi", "yen tinh", "di cham"], i: "yen-tinh", name: "Yên tĩnh và đi chậm" }, { k: ["nguoi yeu", "hen ho", "cap doi", "lang man", "di cung nguoi yeu"], i: "lang-man", who: "couple", name: "Lãng mạn" },
  { k: ["trong nha", "tranh mua", "troi mua", "dia diem trong nha"], i: "trong-nha", name: "Hoạt động trong nhà" }, { k: ["am thuc", "do an", "mon ngon", "an gi"], i: "am-thuc", name: "Ẩm thực và đời sống" },
  { k: ["phieu luu", "trekking", "leo nui", "mao hiem"], i: "phieu-luu", name: "Phiêu lưu và cung đường" }, { k: ["di san", "van hoa", "lich su"], i: "van-hoa", name: "Văn hóa và di sản" },
  { k: ["kien truc"], i: "kien-truc", name: "Khám phá kiến trúc" }, { k: ["nghi duong", "resort"], i: "nghi-duong", name: "Nghỉ dưỡng" }, { k: ["gia dinh", "tre em", "di cung tre"], who: "family", i: "vui-choi", name: "Đi cùng gia đình" },
  { k: ["di bo nhe", "it di bo"], i: "di-bo-nhe", name: "Đi bộ nhẹ" }, { k: ["vui choi", "giai tri"], i: "vui-choi", name: "Vui chơi và giải trí" }, { k: ["thien nhien", "canh dep"], i: "thien-nhien", name: "Thiên nhiên và cảnh quan" },
];
function lev(a: string, b: string, max = 2) {
  if (Math.abs(a.length - b.length) > max) return max + 1; const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { let prev = dp[0]; dp[0] = i; for (let j = 1; j <= b.length; j++) { const t = dp[j]; dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; } }
  return dp[b.length];
}
type Doc = { p: Place; name: string; nameFlat: string; hay: string; words: string[] };
let docs: Doc[] | null = null;
let rdocs: { r: Region; name: string; flat: string; words: string[] }[] | null = null;
function build() {
  if (docs) return;
  docs = PLACES.map((p) => { const r = regionById[p.r]; const hay = norm([p.n, r.n, r.en, p.tg.join(" "), p.i.map((i) => INTERESTS.find((x) => x.id === i)?.name || "").join(" "), p.t].join(" ")); return { p, name: norm(p.n), nameFlat: flat(p.n), hay, words: [...new Set(hay.split(" "))] }; });
  rdocs = REGIONS.map((r) => ({ r, name: norm(r.n + " " + r.en), flat: flat(r.n) + " " + flat(r.en), words: norm(r.n + " " + r.en + " " + r.tag).split(" ") }));
}
export type Results = { regions: Region[]; places: Place[]; concepts: { name: string; interest: string }[]; suggestions: Place[] };
export function search(q: string, limit = 12): Results {
  build(); const nq = norm(q); const empty: Results = { regions: [], places: [], concepts: [], suggestions: [] };
  if (!nq) return empty;
  const al = ALIAS[nq] || ALIAS[nq.replace(/\s/g, "")]; const fq = nq.replace(/\s/g, "");
  const toks = nq.split(" ").filter(Boolean);
  const rs = rdocs!.map((d) => { let s = 0; if (al === d.r.id) s += 10; if (d.flat.includes(fq)) s += 6; if (toks.every((t) => d.name.includes(t))) s += 4; if (!s) { for (const t of toks) if (t.length >= 4 && d.words.some((w) => lev(t, w) <= 1)) s += 2; } return { d, s }; }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 5).map((x) => x.d.r);
  const ps = docs!.map((d) => {
    let s = 0;
    if (d.name === nq) s += 20; else if (d.name.startsWith(nq)) s += 12; else if (d.nameFlat.includes(fq)) s += 9;
    if (al && d.p.r === al) s += 3;
    let hit = 0; for (const t of toks) { if (d.hay.includes(t)) hit++; else if (t.length >= 4 && d.words.some((w) => lev(t, w) <= 1)) hit += 0.6; }
    if (toks.length && hit >= toks.length * 0.99) s += 4 + hit; else if (hit > 0 && toks.length > 1) s += hit * 0.8;
    return { d, s };
  }).filter((x) => x.s >= 2).sort((a, b) => b.s - a.s || a.d.p.n.localeCompare(b.d.p.n, "vi")).slice(0, limit).map((x) => x.d.p);
  const cs: { name: string; interest: string }[] = []; const hitI = new Set<string>();
  for (const c of CONCEPTS) if (c.i && !hitI.has(c.i) && c.k.some((k) => nq === k || nq.includes(k) && k.length > 3 || (nq.length >= 3 && k.startsWith(nq)))) { hitI.add(c.i); cs.push({ name: c.name, interest: c.i }); }
  let more = ps;
  if (cs.length) { const extra = PLACES.filter((p) => cs.some((c) => p.i.includes(c.interest)) && !ps.includes(p)).sort((a, b) => Number(!!b.img) - Number(!!a.img)).slice(0, Math.max(0, limit - ps.length)); more = [...ps, ...extra]; }
  const res: Results = { regions: rs, places: more.slice(0, limit), concepts: cs, suggestions: [] };
  if (!res.regions.length && !res.places.length && !cs.length) res.suggestions = PLACES.filter((p) => p.img && p.k === "legacy").sort(() => 0.5 - ((nq.length * 7) % 10) / 10).slice(0, 4);
  return res;
}
