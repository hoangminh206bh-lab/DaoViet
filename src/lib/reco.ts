import { PLACES, REGIONS, placeById, regionById, type IPlace, type Region } from "./data";
import type { Prefs } from "./store";

export interface Reason { k: string; v?: Record<string, string | number> }

export function regionScore(r: Region, p: Prefs): { score: number; reasons: Reason[] } {
  let score = 0;
  const reasons: Reason[] = [];
  if (r.bestM.includes(p.month)) { score += 3; reasons.push({ k: "why.month" }); }
  if (p.days >= r.days[0] && p.days <= r.days[1] + 1) { score += 2; reasons.push({ k: "why.days", v: { a: r.days[0], b: r.days[1] } }); }
  else if (p.days < r.days[0]) score -= 0.5;
  if (p.pace === "slow" && r.effort <= 1) { score += 1.5; reasons.push({ k: "why.slow" }); }
  else if (p.pace === "fast" && r.effort >= 2) { score += 1; reasons.push({ k: "why.fast" }); }
  else if (p.pace === "mid") score += 1;
  if (p.budget !== "any" && typeof r.day === "number") {
    const match = (p.budget === "low" && r.day <= 850000) || (p.budget === "mid" && r.day > 850000 && r.day <= 1300000) || (p.budget === "high" && r.day > 1300000);
    if (match) { score += 1.5; reasons.push({ k: "why.budget" }); }
    else score -= 0.5;
  }
  if (p.interests.length) {
    const ps = PLACES.filter((x) => x.r === r.id);
    const hit = ps.filter((x) => x.i.some((i) => p.interests.includes(i))).length;
    if (hit) { score += Math.min(4, (hit / Math.max(6, ps.length)) * 5); reasons.push({ k: "why.int", v: { n: hit } }); }
  }
  return { score, reasons };
}

export function placeScore(x: IPlace, p: Prefs): number {
  const r = regionById(x.r);
  let s = 0;
  s += x.i.filter((i) => p.interests.includes(i)).length * 2;
  if (r && r.bestM.includes(p.month)) s += 1;
  if (x.img) s += 0.5;
  if (p.pace === "slow" && x.d && x.d >= 60) s += 0.5;
  return s;
}

export function topRegions(p: Prefs, n = 3) {
  return REGIONS.map((r) => ({ r, ...regionScore(r, p) })).sort((a, b) => b.score - a.score).slice(0, n);
}
export function topPlaces(p: Prefs, regionIds: string[], n = 6) {
  return PLACES.filter((x) => regionIds.includes(x.r))
    .map((x) => ({ x, s: placeScore(x, p) })).sort((a, b) => b.s - a.s).slice(0, n).map((o) => o.x);
}
export const existing = (ids: string[]) => ids.filter((i) => placeById(i));
