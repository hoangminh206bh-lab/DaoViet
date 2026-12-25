// Dạo Việt — Personalization & Recommendation Scoring (Pure Vanilla ES Module)
import { PLACES, REGIONS, hasCoords, haversineKm, regionById } from "./data.js";

export function regionScore(r, p) {
  let score = 0;
  const reasons = [];
  if (r.bestM.includes(p.month)) { score += 3; reasons.push({ k: "why.month" }); }
  if (p.days >= r.days[0] && p.days <= r.days[1] + 1) {
    score += 2;
    reasons.push({ k: "why.days", v: { a: r.days[0], b: r.days[1] } });
  } else if (p.days < r.days[0]) {
    score -= 0.5;
  }
  if (p.pace === "slow" && r.effort <= 1) { score += 1.5; reasons.push({ k: "why.slow" }); }
  else if (p.pace === "fast" && r.effort >= 2) { score += 1; reasons.push({ k: "why.fast" }); }
  else if (p.pace === "mid") score += 1;

  if (p.budget !== "any" && typeof r.day === "number") {
    const match =
      (p.budget === "low" && r.day <= 850000) ||
      (p.budget === "mid" && r.day > 850000 && r.day <= 1300000) ||
      (p.budget === "high" && r.day > 1300000);
    if (match) { score += 1.5; reasons.push({ k: "why.budget" }); }
    else score -= 0.5;
  }

  if (p.interests.length) {
    const ps = PLACES.filter((x) => x.r === r.id);
    const hit = ps.filter((x) => x.i.some((i) => p.interests.includes(i))).length;
    if (hit) {
      score += Math.min(4, (hit / Math.max(6, ps.length)) * 5);
      reasons.push({ k: "why.int", v: { n: hit } });
    }
  }
  return { score, reasons };
}

export function placeScore(x, p) {
  const r = regionById(x.r);
  let s = 0;
  s += x.i.filter((i) => p.interests.includes(i)).length * 2;
  if (r && r.bestM.includes(p.month)) s += 1;
  if (x.img) s += 0.5;
  if (p.pace === "slow" && x.d && x.d >= 60) s += 0.5;
  return s;
}

export function topRegions(p, n = 3) {
  return REGIONS.map((r) => ({ r, ...regionScore(r, p) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
}

const byScore = (list, p) =>
  list.map((x) => ({ x, s: placeScore(x, p) })).sort((a, b) => b.s - a.s).map((o) => o.x);

// Chia đều gợi ý cho các vùng, để một vùng nhiều địa danh không chiếm hết danh sách
export function topPlaces(p, regionIds, n = 6) {
  const queues = regionIds.map((rid) => byScore(PLACES.filter((x) => x.r === rid), p));
  const share = Math.ceil(n / Math.max(1, queues.length));
  const out = queues.flatMap((q) => q.splice(0, share)).slice(0, n);
  for (const x of queues.flat()) {
    if (out.length >= n) break;
    out.push(x);
  }
  return out;
}

export const PLACES_PER_DAY = { slow: 2, mid: 3, fast: 4 };

/** Ghép lịch theo La bàn: chọn vùng hợp nhất, đi tiếp sang vùng gần, mỗi ngày gom các điểm gần nhau. */
export function buildItinerary(p) {
  const per = PLACES_PER_DAY[p.pace] || 3;
  const ranked = topRegions(p, REGIONS.length);
  const days = [];
  let here = null;
  while (days.length < p.days && ranked.length) {
    const fit = (o) => o.score - (here ? haversineKm(here, o.r.center) / 100 : 0);
    ranked.sort((a, b) => fit(b) - fit(a));
    const { r } = ranked.shift();
    const cand = byScore(PLACES.filter((x) => x.r === r.id && hasCoords(x)), p);
    if (!cand.length) continue;
    const stay = Math.min(p.days - days.length, r.days[1], Math.max(1, Math.floor(cand.length / per)));
    here = r.center;
    const rest = cand.slice(0, stay * per).sort((a, b) => b.lat - a.lat);
    while (rest.length) {
      const day = [rest.shift()];
      while (day.length < per && rest.length) {
        const last = day[day.length - 1];
        const km = (x) => haversineKm([last.lat, last.lng], [x.lat, x.lng]);
        rest.sort((a, b) => km(a) - km(b));
        day.push(rest.shift());
      }
      rest.sort((a, b) => b.lat - a.lat);
      days.push(day.map((x) => x.id));
    }
  }
  return days;
}
