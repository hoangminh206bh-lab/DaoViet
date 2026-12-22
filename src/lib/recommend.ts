import { PLACES, regionById, type IPlace } from "./data";
import type { Profile } from "./store";

export interface Rec { p: IPlace; score: number; full: boolean; matched: string[]; total: number; reasons: { key: string; arg?: string }[] }
const COMP_BOOST: Record<string, string[]> = { couple: ["lang-man", "yen-tinh"], family: ["gia-dinh", "nghi-duong"], kids: ["gia-dinh", "vui-choi"], friends: ["vui-choi", "phieu-luu", "ve-dem", "chup-anh"], solo: ["yen-tinh", "van-hoa", "dia-phuong"], elderly: ["yen-tinh", "van-hoa"] };

export function profileActive(pr: Profile) {
  return pr.interests.length + pr.companions.length > 0 || !!pr.activity || !!pr.budget || !!pr.origin || !!pr.month || !!pr.days || !!pr.pace || !!pr.vehicle;
}
/** Xếp hạng theo mức độ phù hợp. Không có điểm phần trăm; chỉ phân biệt khớp toàn bộ và khớp một phần. */
export function recommend(pr: Profile, opts: { seen?: string[]; limit?: number; pool?: IPlace[]; month?: number | null } = {}): Rec[] {
  const month = opts.month ?? pr.month;
  const seen = new Set(opts.seen ?? []);
  const scored: Rec[] = [];
  for (const p of opts.pool ?? PLACES) {
    if (!p.img) continue; // chỉ gợi ý nơi đã có ảnh thật để người dùng hình dung
    let s = 0;
    const matched: string[] = [];
    const reasons: { key: string; arg?: string }[] = [];
    for (const it of pr.interests) if (p.i.includes(it) || (it === "ve-dem" && p.t.includes("dem")) || (it === "trong-nha" && p.t.includes("trongnha"))) { s += 3; matched.push(it); }
    if (matched.length) reasons.push({ key: "why.interests", arg: matched.join(",") });
    for (const c of pr.companions) {
      const b = COMP_BOOST[c] ?? [];
      const hit = b.filter((x) => p.i.includes(x)).length;
      if (hit) { s += hit * 1.6; reasons.push({ key: "why.with." + c }); }
      if ((c === "kids" || c === "elderly" || c === "family") && p.w === 3) s -= 3.5;
      if ((c === "kids" || c === "elderly") && p.w === 1) s += 1.2;
    }
    if (pr.activity === "low") { if (p.w === 1) { s += 2.5; reasons.push({ key: "why.lowwalk" }); } if (p.w === 3) s -= 4; }
    if (pr.activity === "high") { if (p.w === 3) { s += 2.5; reasons.push({ key: "why.active" }); } if (p.i.includes("phieu-luu")) s += 1; }
    const r = regionById(p.r);
    if (r && month) { if (r.bestM.includes(month)) { s += 1.5; reasons.push({ key: "why.season", arg: String(month) }); } else s -= 1; }
    if (r && pr.budget) { if (pr.budget === "low" && r.day <= 900000) s += 1; if (pr.budget === "low" && r.day >= 1300000) s -= 1; if (pr.budget === "high" && r.day >= 1200000) s += 0.5; }
    if (r && pr.origin && r.macro === pr.origin) { s += 1; reasons.push({ key: "why.near" }); }
    if (pr.pace === "cham" && p.d > 180) s -= 1;
    if (pr.unseen && seen.has(p.id)) s -= 5;
    if (s <= 0 && (pr.interests.length || pr.companions.length)) continue;
    scored.push({ p, score: s, full: pr.interests.length ? matched.length === pr.interests.length : true, matched, total: pr.interests.length, reasons: reasons.slice(0, 3) });
  }
  scored.sort((a, b) => b.score - a.score || (a.p.id < b.p.id ? -1 : 1));
  // đa dạng hóa: phạt mỗi lần lấy thêm từ cùng một vùng / nhóm
  const out: Rec[] = [];
  const perRegion: Record<string, number> = {}, perGroup: Record<string, number> = {};
  const pool = scored.slice(0, 120);
  const limit = opts.limit ?? 12;
  while (out.length < limit && pool.length) {
    let bi = 0, bv = -Infinity;
    pool.forEach((c, i) => { const v = c.score - (perRegion[c.p.r] ?? 0) * 1.3 - (perGroup[c.p.r + c.p.g] ?? 0) * 0.5; if (v > bv) { bv = v; bi = i; } });
    const c = pool.splice(bi, 1)[0];
    perRegion[c.p.r] = (perRegion[c.p.r] ?? 0) + 1;
    perGroup[c.p.r + c.p.g] = (perGroup[c.p.r + c.p.g] ?? 0) + 1;
    out.push(c);
  }
  return out;
}
