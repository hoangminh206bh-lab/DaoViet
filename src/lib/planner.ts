import { haversineKm, placeById, regionById, type IPlace } from "./data";

export type Slot = "sang" | "trua" | "chieu" | "toi";
export const SLOTS: Slot[] = ["sang", "trua", "chieu", "toi"];
export interface TripItem { uid: string; placeId: string; day: number; slot: Slot; pinned: boolean; minutes: number; note: string }
export interface CustomCost { id: string; label: string; amount: number }
export type Transport = "xe-may" | "o-to" | "xe-khach" | "may-bay" | "ket-hop";
export type Pace = "cham" | "vua" | "nhanh";
export interface Trip {
  id: string; name: string; origin: string; regions: string[]; startDate: string; days: number; people: number; transport: Transport;
  budget: number; pace: Pace; interests: string[]; lodging: string; items: TripItem[]; dayNotes: Record<string, string>;
  costs: { transport: number | null; lodging: number | null; food: number | null; tickets: number | null; fun: number | null; shopping: number | null; misc: number | null; custom: CustomCost[] };
  createdAt: number; updatedAt: number;
}
export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);

export function newTrip(p: Partial<Trip> = {}): Trip {
  const now = Date.now();
  return {
    id: uid(), name: "", origin: "", regions: [], startDate: "", days: 3, people: 2, transport: "o-to", budget: 0, pace: "vua", interests: [], lodging: "",
    items: [], dayNotes: {}, costs: { transport: null, lodging: null, food: null, tickets: null, fun: null, shopping: null, misc: null, custom: [] },
    createdAt: now, updatedAt: now, ...p,
  };
}
/** Chuẩn hóa dữ liệu chuyến đi đọc từ localStorage/JSON (bảo vệ khi dữ liệu cũ hoặc bị sửa). */
export function sanitizeTrip(x: unknown): Trip | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Partial<Trip>;
  const base = newTrip();
  const t: Trip = { ...base, ...o, costs: { ...base.costs, ...(o.costs || {}), custom: Array.isArray(o.costs?.custom) ? o.costs!.custom : [] } } as Trip;
  t.id = typeof o.id === "string" && o.id ? o.id : base.id;
  t.name = String(t.name ?? "").slice(0, 120);
  t.days = Math.min(30, Math.max(1, Math.round(Number(t.days) || 1)));
  t.people = Math.min(99, Math.max(1, Math.round(Number(t.people) || 1)));
  t.regions = Array.isArray(t.regions) ? t.regions.filter((r) => typeof r === "string") : [];
  t.items = (Array.isArray(t.items) ? t.items : []).filter((i) => i && placeById(i.placeId)).map((i) => ({ uid: i.uid || uid(), placeId: i.placeId, day: Math.max(0, Math.round(Number(i.day) || 0)), slot: SLOTS.includes(i.slot) ? i.slot : "sang", pinned: !!i.pinned, minutes: Math.max(15, Number(i.minutes) || placeById(i.placeId)!.d), note: String(i.note ?? "").slice(0, 500) }));
  t.dayNotes = o.dayNotes && typeof o.dayNotes === "object" ? o.dayNotes : {};
  return t;
}

export function addPlaces(trip: Trip, ids: string[]) {
  const added: string[] = [], skipped: string[] = [], missing: string[] = [];
  const items = [...trip.items];
  const regions = [...trip.regions];
  for (const id of ids) {
    const p = placeById(id);
    if (!p) { missing.push(id); continue; }
    if (items.some((i) => i.placeId === id)) { skipped.push(id); continue; }
    items.push({ uid: uid(), placeId: id, day: 0, slot: "sang", pinned: false, minutes: p.d, note: "" });
    if (!regions.includes(p.r)) regions.push(p.r);
    added.push(id);
  }
  return { trip: { ...trip, items, regions }, added, skipped, missing };
}
export function resizeDays(trip: Trip, days: number): Trip {
  const d = Math.min(30, Math.max(1, Math.round(days) || 1));
  // Địa danh ở ngày bị cắt chuyển về khu vực chờ, không xóa.
  return { ...trip, days: d, items: trip.items.map((i) => (i.day > d ? { ...i, day: 0 } : i)) };
}
const slotIdx = (s: Slot) => SLOTS.indexOf(s);
export function dayItems(trip: Trip, d: number) {
  return trip.items.map((it, n) => ({ it, n })).filter((x) => x.it.day === d).sort((a, b) => slotIdx(a.it.slot) - slotIdx(b.it.slot) || a.n - b.n).map((x) => x.it);
}
export function moveItem(trip: Trip, id: string, day: number, slot: Slot): Trip {
  const cur = trip.items.find((i) => i.uid === id);
  if (!cur) return trip;
  const rest = trip.items.filter((i) => i.uid !== id);
  return { ...trip, items: [...rest, { ...cur, day, slot: day === 0 ? cur.slot : slot }] };
}
export function shiftItem(trip: Trip, id: string, dir: -1 | 1): Trip {
  const cur = trip.items.find((i) => i.uid === id);
  if (!cur || cur.day === 0) return trip;
  const list = dayItems(trip, cur.day);
  const i = list.findIndex((x) => x.uid === id);
  const j = i + dir;
  if (j < 0 || j >= list.length) return trip;
  const other = list[j];
  // đổi chỗ khung giờ và vị trí trong mảng
  const items = trip.items.map((x) => (x.uid === cur.uid ? { ...x, slot: other.slot } : x.uid === other.uid ? { ...x, slot: cur.slot } : x));
  const a = items.findIndex((x) => x.uid === cur.uid), b = items.findIndex((x) => x.uid === other.uid);
  [items[a], items[b]] = [items[b], items[a]];
  return { ...trip, items };
}

// ---------- Xếp lịch gợi ý
const CAP: Record<Pace, { n: number; m: number }> = { cham: { n: 2, m: 300 }, vua: { n: 3, m: 420 }, nhanh: { n: 4, m: 540 } };
export const NEAR_KM = 45;
const placeOf = (it: TripItem) => placeById(it.placeId);
function regionsNear(a: string, b: string) {
  if (a === b) return true;
  const ra = regionById(a), rb = regionById(b);
  return !!ra && !!rb && haversineKm(ra.center, rb.center) <= NEAR_KM;
}
function routeOrder(items: TripItem[]): TripItem[] {
  const withC = items.filter((i) => placeOf(i)?.lat != null);
  const noC = items.filter((i) => placeOf(i)?.lat == null);
  if (!withC.length) return items;
  const left = [...withC];
  // Điểm bắt đầu: điểm cực tây-bắc để chuỗi lân cận ổn định
  left.sort((a, b) => (placeOf(a)!.lat! - placeOf(b)!.lat!) * -1 || placeOf(a)!.lng! - placeOf(b)!.lng!);
  const out = [left.shift()!];
  while (left.length) {
    const last = placeOf(out[out.length - 1])!;
    let bi = 0, bd = Infinity;
    left.forEach((c, i) => { const p = placeOf(c)!; const d = haversineKm([last.lat!, last.lng!], [p.lat!, p.lng!]); if (d < bd) { bd = d; bi = i; } });
    out.push(left.splice(bi, 1)[0]);
  }
  return [...out, ...noC];
}
export function autoPlan(trip: Trip, mode: "waiting" | "all"): { trip: Trip; overflow: number; placed: number } {
  const cap = CAP[trip.pace];
  const keep = trip.items.filter((i) => (mode === "all" ? i.pinned && i.day >= 1 && i.day <= trip.days : i.day >= 1 && i.day <= trip.days));
  const keepSet = new Set(keep.map((i) => i.uid));
  const pool = trip.items.filter((i) => !keepSet.has(i.uid));
  const regionOrder = trip.regions.length ? trip.regions : [];
  const byRegion = [...new Set([...regionOrder, ...pool.map((i) => placeOf(i)?.r ?? "")])]
    .flatMap((r) => routeOrder(pool.filter((i) => (placeOf(i)?.r ?? "") === r)));
  const days: TripItem[][] = Array.from({ length: trip.days }, (_, d) => keep.filter((i) => i.day === d + 1));
  const load = (a: TripItem[]) => a.reduce((s, i) => s + i.minutes, 0);
  const overflow: TripItem[] = [];
  let placed = 0;
  for (const it of byRegion) {
    const pr = placeOf(it)?.r ?? "";
    let target = -1;
    for (let d = 0; d < days.length; d++) {
      const arr = days[d];
      if (arr.length >= cap.n) continue;
      if (arr.length && load(arr) + it.minutes > cap.m) continue;
      if (!arr.every((x) => regionsNear(placeOf(x)?.r ?? "", pr))) continue;
      target = d; break;
    }
    if (target < 0) overflow.push({ ...it, day: 0 }); else { days[target].push({ ...it, day: target + 1 }); placed++; }
  }
  const out: TripItem[] = [];
  days.forEach((arr, d) => {
    const fixed = arr.filter((i) => i.pinned);
    const free = routeOrder(arr.filter((i) => !i.pinned));
    let morning = 0, afternoon = 0, usedLunch = false;
    const assigned = free.map((i) => {
      const p = placeOf(i);
      let slot: Slot;
      if (p?.t.includes("dem")) slot = "toi";
      else if (p && (p.t.includes("an") ) && morning > 0 && !usedLunch) { slot = "trua"; usedLunch = true; }
      else if (morning + i.minutes <= 210 && !fixed.some((f) => f.slot === "sang")) { slot = "sang"; morning += i.minutes; }
      else if (afternoon + i.minutes <= 270) { slot = "chieu"; afternoon += i.minutes; }
      else slot = "toi";
      return { ...i, slot, day: d + 1 };
    });
    out.push(...fixed, ...assigned);
  });
  return { trip: { ...trip, items: [...out, ...overflow] }, overflow: overflow.length, placed };
}

// ---------- Cảnh báo
export interface Warn { k: "far" | "overload" | "many" | "jump" | "nocoord" | "waiting"; day?: number; n?: number; km?: number; a?: string; b?: string }
export function analyze(trip: Trip): Warn[] {
  const w: Warn[] = [];
  const cap = CAP[trip.pace];
  for (let d = 1; d <= trip.days; d++) {
    const list = dayItems(trip, d);
    if (list.length > cap.n + 1) w.push({ k: "many", day: d, n: list.length });
    const mins = list.reduce((s, i) => s + i.minutes, 0);
    if (mins > cap.m + 60) w.push({ k: "overload", day: d, n: mins });
    for (let i = 1; i < list.length; i++) {
      const A = placeOf(list[i - 1]), B = placeOf(list[i]);
      if (!A || !B) continue;
      if (A.lat != null && B.lat != null) {
        const km = haversineKm([A.lat!, A.lng!], [B.lat!, B.lng!]);
        if (km > 40) w.push({ k: "far", day: d, km: Math.round(km), a: A.id, b: B.id });
      } else if (!regionsNear(A.r, B.r)) w.push({ k: "jump", day: d, a: A.id, b: B.id });
    }
  }
  const wait = trip.items.filter((i) => i.day === 0).length;
  if (wait) w.push({ k: "waiting", n: wait });
  const nc = trip.items.filter((i) => placeOf(i)?.lat == null).length;
  if (nc) w.push({ k: "nocoord", n: nc });
  return w;
}

// ---------- Chi phí
const LONG: Record<Transport, number> = { "xe-may": 350000, "o-to": 600000, "xe-khach": 450000, "may-bay": 2600000, "ket-hop": 1600000 };
export interface CostRow { key: "transport" | "lodging" | "food" | "tickets" | "fun" | "shopping" | "misc"; est: number; actual: number | null; value: number; source: "actual" | "est" }
export function computeCosts(trip: Trip) {
  const rs = trip.regions.map((r) => regionById(r)).filter(Boolean);
  const base = rs.length ? rs.reduce((s, r) => s + r!.day, 0) / rs.length : 1000000;
  const nights = Math.max(0, trip.days - 1), ppl = trip.people;
  const places = trip.items.map((i) => placeById(i.placeId)).filter((p): p is IPlace => !!p);
  const known = places.filter((p) => p.tk !== null);
  const unknown = places.filter((p) => p.tk === null);
  const unverifiedFree = places.filter((p) => p.tk === 0 && p.ed === 1);
  const ticketEst = known.reduce((s, p) => s + (p.tk ?? 0), 0) * ppl;
  const est: Record<string, number> = {
    transport: ppl * LONG[trip.transport] + trip.days * ppl * 50000,
    lodging: nights * ppl * base * 0.4, food: trip.days * ppl * base * 0.28, tickets: ticketEst, fun: trip.days * ppl * base * 0.07, shopping: 0,
  };
  est.misc = Math.round((est.transport + est.lodging + est.food + est.tickets + est.fun) * 0.05);
  const rows: CostRow[] = (["transport", "lodging", "food", "tickets", "fun", "shopping", "misc"] as const).map((k) => {
    const a = trip.costs[k];
    return { key: k, est: Math.round(est[k]), actual: a, value: a ?? Math.round(est[k]), source: a !== null ? "actual" : "est" };
  });
  const custom = trip.costs.custom.reduce((s, c) => s + (Number(c.amount) || 0), 0);
  const total = rows.reduce((s, r) => s + r.value, 0) + custom;
  return { rows, custom, total, perPerson: Math.round(total / ppl), unknownTickets: unknown.length, unverifiedFree: unverifiedFree.length, diff: trip.budget ? trip.budget - total : null };
}

// ---------- Google Maps
const enc = encodeURIComponent;
type Pt = { lat?: number | null; lng?: number | null; q: string };
export const ptOf = (p: IPlace | { id: string }): Pt => {
  const full = p as IPlace;
  return { lat: full.lat, lng: full.lng, q: full.n ? `${full.n}, ${regionById(full.r)?.name ?? ""}, Việt Nam` : "" };
};
const pt = (p: Pt) => (p.lat != null && p.lng != null ? `${p.lat},${p.lng}` : p.q);
export function mapsPlaceUrl(p: IPlace) { return `https://www.google.com/maps/search/?api=1&query=${enc(pt(ptOf(p)))}`; }
/** Chỉ đường tới một địa danh (điểm xuất phát lấy từ vị trí hiện tại của người dùng trong Google Maps). */
export function mapsDirectionsTo(p: IPlace) { return `https://www.google.com/maps/dir/?api=1&destination=${enc(pt(ptOf(p)))}`; }
/** Tuyến qua nhiều điểm. Một điểm duy nhất và chưa có xuất phát → chỉ đường tới điểm đó (không tạo tuyến trùng đầu cuối). */
export function mapsRouteUrl(points: IPlace[], origin?: string) {
  const pts = points.map((p) => pt(ptOf(p)));
  if (!pts.length) return null;
  const o = origin?.trim();
  if (pts.length === 1) return `https://www.google.com/maps/dir/?api=1&destination=${enc(pts[0])}${o ? `&origin=${enc(o)}` : ""}`;
  const originVal = o || pts[0];
  const rest = o ? pts : pts.slice(1);
  const dest = rest[rest.length - 1];
  const mid = rest.slice(0, -1).slice(0, 9);
  if (originVal === dest) return `https://www.google.com/maps/dir/?api=1&destination=${enc(dest)}`;
  return `https://www.google.com/maps/dir/?api=1&origin=${enc(originVal)}&destination=${enc(dest)}${mid.length ? `&waypoints=${mid.map(enc).join("%7C")}` : ""}`;
}

export function fmtVnd(n: number) { return new Intl.NumberFormat("vi-VN").format(Math.round(n)) + " ₫"; }
export function fmtMin(m: number) { return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m}'`; }
