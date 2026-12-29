// Dạo Việt — Personalization & Recommendation Scoring (Pure Vanilla ES Module)
import { PLACES, REGIONS, dayRange, hasCoords, haversineKm, regionById } from "./data.js";

/** Tâm của một vùng, tính từ các địa danh có tọa độ. */
const centers = new Map();
function centerOf(id) {
  if (!centers.has(id)) {
    const ps = PLACES.filter((x) => x.r === id && hasCoords(x));
    centers.set(id, ps.length ? { lat: ps.reduce((n, x) => n + x.lat, 0) / ps.length, lng: ps.reduce((n, x) => n + x.lng, 0) / ps.length } : null);
  }
  return centers.get(id);
}

export function regionScore(r, p) {
  let score = 0;
  const reasons = [];
  if (r.bestM.includes(p.month)) { score += 3; reasons.push({ k: "why.month" }); }
  if (p.days >= r.days[0] && p.days <= r.days[1] + 1) {
    score += 2;
    reasons.push({ k: "why.days", v: { x: dayRange(r.days) } });
  } else if (p.days < r.days[0]) {
    score -= 1.5 * (r.days[0] - p.days);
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

  // Chuyến ngắn thì ưu tiên nơi gần chỗ xuất phát, nơi quá xa bị trừ điểm
  const a = p.from && centerOf(p.from), b = a && centerOf(r.id);
  if (a && b && p.from !== r.id) {
    const km = haversineKm([a.lat, a.lng], [b.lat, b.lng]);
    // Đi 1–2 ngày thì xa thêm vài chục km đã mất cả buổi trên đường, nên trừ mạnh hơn chuyến dài
    const short = p.days <= 2;
    const room = (p.days <= 1 ? 90 : short ? 180 : p.days === 3 ? 450 : p.days <= 5 ? 900 : 2000) * (short && p.pace === "slow" ? 0.8 : 1);
    score += km <= room ? 1.5 : -(short ? (km - room) / (p.days <= 1 ? 8 : 30) : Math.min(3, (km - room) / 220));
    reasons.push({ k: "why.km", v: { x: p.from, n: Math.round(km / 10) * 10 } });
  } else if (p.from === r.id) {
    // Rảnh đúng một ngày thì chơi ngay trong vùng cũng hay; đi dài hơn thì khách muốn tới nơi khác
    if (p.days <= 1) { score += 1.5; reasons.push({ k: "why.home" }); } else score -= 6;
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
