import { PLACES, REGIONS, interestName, regionById, inSeason, type Place } from "./data";
import type { Prefs } from "./store";

export type Rec = { p: Place; score: number; tier: "full" | "partial"; reasons: string[] };
export const hasPrefs = (f: Prefs) => f.interests.length > 0 || f.who.length > 0 || f.lowActivity || f.active || f.month !== null || f.budget !== null;

/** Xếp hạng theo mức độ phù hợp. Không trả về phần trăm; chỉ trả về thứ hạng, nhóm khớp và lý do. */
export function recommend(f: Prefs, seen: string[] = [], opts: { limit?: number; regionId?: string; exclude?: string[] } = {}): Rec[] {
  const out: Rec[] = [];
  const low = f.lowActivity || f.who.includes("elderly");
  for (const p of PLACES) {
    if (opts.regionId && p.r !== opts.regionId) continue; if (opts.exclude?.includes(p.id)) continue;
    let s = 0; const reasons: string[] = []; let neg = false;
    const hit = f.interests.filter((i) => p.i.includes(i));
    s += hit.length * 3; hit.forEach((i) => reasons.push(interestName(i)));
    if (f.interests.length && !hit.length) continue;
    if (f.who.includes("couple")) { if (p.who.includes("couple")) { s += 2; reasons.push("Hợp đi cùng người yêu"); } if (p.i.includes("lang-man")) s += 1; }
    if (f.who.includes("friends") && p.who.includes("friends")) { s += 1; }
    if (f.who.includes("family") && p.who.includes("family")) { s += 1; reasons.push("Hợp đi cùng gia đình"); }
    if (f.who.includes("solo") && p.who.includes("solo")) s += 1;
    if (f.who.includes("kids")) { if (p.who.includes("kids")) { s += 2; reasons.push("Phù hợp trẻ em"); } else { s -= 3; neg = true; } }
    if (f.who.includes("elderly")) { if (p.who.includes("elderly")) { s += 2; reasons.push("Phù hợp người lớn tuổi"); } else { s -= 3; neg = true; } }
    if (low) { if (p.w === 1) { s += 2; reasons.push("Đi bộ nhẹ"); } else if (p.w === 3) { s -= 4; neg = true; } }
    if (f.active) { if (p.w >= 2) { s += 2; reasons.push("Nhiều vận động"); } if (p.i.includes("phieu-luu")) s += 1; if (p.w === 1) s -= 1; }
    if (f.month !== null) { if (inSeason(p, f.month)) { s += 2; if (p.m) reasons.push(`Hợp tháng ${f.month}`); } else { s -= 2; neg = true; } }
    if (f.budget !== null) { const b = regionById[p.r].bud; if (b > f.budget + 1) { s -= 2; neg = true; } else if (b <= f.budget) s += 1; }
    if (f.pace === "relaxed" && p.h <= 2) s += 1;
    if (f.preferUnseen && !seen.includes(p.id)) s += 1;
    if (p.img) s += 0.5;
    out.push({ p, score: s, tier: !neg && (f.interests.length ? hit.length === f.interests.length : true) ? "full" : "partial", reasons: [...new Set(reasons)].slice(0, 4) });
  }
  out.sort((a, b) => b.score - a.score || a.p.n.localeCompare(b.p.n, "vi"));
  // đa dạng: tối đa 2 điểm/vùng ở lượt đầu, tránh cùng nhóm liên tiếp
  const limit = opts.limit ?? 12; const picked: Rec[] = []; const cnt: Record<string, number> = {};
  for (const r of out) { if (picked.length >= limit) break; if ((cnt[r.p.r] || 0) >= (opts.regionId ? 99 : 2)) continue; picked.push(r); cnt[r.p.r] = (cnt[r.p.r] || 0) + 1; }
  for (const r of out) { if (picked.length >= limit) break; if (!picked.includes(r)) picked.push(r); }
  return picked;
}
export function recommendRegions(f: Prefs, seen: string[] = []) {
  const recs = recommend(f, seen, { limit: 400 });
  const m = new Map<string, { score: number; n: number; full: number }>();
  for (const r of recs) { const c = m.get(r.p.r) || { score: 0, n: 0, full: 0 }; if (c.n < 3) { c.score += r.score; } c.n++; if (r.tier === "full") c.full++; m.set(r.p.r, c); }
  return REGIONS.map((r) => ({ r, ...(m.get(r.id) || { score: -1, n: 0, full: 0 }) })).filter((x) => x.n > 0).sort((a, b) => b.score - a.score).slice(0, 6);
}
/** Gợi ý của Dạo Việt: nhận xét cụ thể dựa trên thuộc tính biên tập, không lặp lại phần giới thiệu. */
export function verdict(p: Place): string {
  const parts: string[] = [];
  parts.push(`Nên dành khoảng ${p.h >= 24 ? Math.round(p.h / 24) + " ngày" : p.h < 1 ? "30–45 phút" : (p.h % 1 ? p.h.toString().replace(".", ",") : p.h) + " giờ"}.`);
  parts.push(p.w === 1 ? "Quãng đi bộ ngắn nên hợp cả người không muốn vận động nhiều." : p.w === 2 ? "Có một đoạn đi bộ hoặc leo bậc vừa phải; mang giày dễ đi." : "Cần thể lực khá, nên đi sớm và chuẩn bị nước, giày bám.");
  if (p.who.includes("couple") && p.i.includes("lang-man")) parts.push("Hợp một buổi đi hai người.");
  else if (p.who.includes("kids") && p.who.includes("elderly")) parts.push("Cả trẻ nhỏ và người lớn tuổi đều có thể theo kịp.");
  else if (!p.who.includes("kids")) parts.push("Ít phù hợp với trẻ nhỏ.");
  if (p.i.includes("ve-dem")) parts.push("Đẹp nhất khi lên đèn.");
  else if (p.i.includes("chup-anh")) parts.push("Ánh sáng sáng sớm hoặc cuối chiều cho ảnh đẹp hơn giữa trưa.");
  if (p.i.includes("trong-nha")) parts.push("Có thể là phương án khi trời mưa.");
  return parts.join(" ");
}
