"use client";
import { useCallback } from "react";
import { PLACE_MAP, PLACES, haversineKm, hasCoords } from "./data";
import { REGIONS, REGION_MAP } from "./regions";
import { KEY_TRIPS, useStored } from "./store";
import type { RegionId } from "./types";

export type Pace = "slow" | "balanced" | "full";
export const PACE: Record<Pace, { label: string; per: number; hint: string }> = {
  slow: { label: "Chậm", per: 2, hint: "Khoảng 2 điểm mỗi ngày, nhiều thời gian dừng lại" },
  balanced: { label: "Vừa", per: 3, hint: "Khoảng 3 điểm mỗi ngày" },
  full: { label: "Dày", per: 4, hint: "Khoảng 4 điểm mỗi ngày, di chuyển nhiều hơn" },
};

export type Item = { placeId: string; day: number; pinned: boolean };
export type Costs = { lodgingNight: number; rooms: number; foodDay: number; transport: number; tickets: number; other: number };
export type Trip = {
  id: string;
  name: string;
  regions: RegionId[];
  days: number;
  people: number;
  pace: Pace;
  interests: string[];
  items: Item[];
  notes: Record<string, string>;
  costs: Costs;
  createdAt: number;
  updatedAt: number;
};
export type TripsState = { trips: Trip[]; activeId: string | null };
export type Msg = { text: string; params?: Record<string, string | number> };

const EMPTY: TripsState = { trips: [], activeId: null };
export const MAX_LEG_KM = 40;

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export function makeTrip(p: Partial<Trip> = {}): Trip {
  const now = Date.now();
  return {
    id: uid(),
    name: "Chuyến đi mới",
    regions: [],
    days: 3,
    people: 2,
    pace: "balanced",
    interests: [],
    items: [],
    notes: {},
    costs: { lodgingNight: 0, rooms: 1, foodDay: 0, transport: 0, tickets: 0, other: 0 },
    createdAt: now,
    updatedAt: now,
    ...p,
  };
}

export function useTrips() {
  const [state, setState] = useStored<TripsState>(KEY_TRIPS, EMPTY);
  const active = state.trips.find((t) => t.id === state.activeId) ?? state.trips[0] ?? null;

  const setActive = useCallback((id: string) => setState((s) => ({ ...s, activeId: id })), [setState]);
  const create = useCallback(
    (p: Partial<Trip> = {}) => {
      const t = makeTrip(p);
      setState((s) => ({ trips: [...s.trips, t], activeId: t.id }));
      return t.id;
    },
    [setState],
  );
  const update = useCallback(
    (id: string, fn: (t: Trip) => Trip) =>
      setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === id ? { ...fn(t), updatedAt: Date.now() } : t)) })),
    [setState],
  );
  const remove = useCallback(
    (id: string) =>
      setState((s) => {
        const trips = s.trips.filter((t) => t.id !== id);
        return { trips, activeId: s.activeId === id ? (trips[0]?.id ?? null) : s.activeId };
      }),
    [setState],
  );
  const duplicate = useCallback(
    (id: string) =>
      setState((s) => {
        const src = s.trips.find((t) => t.id === id);
        if (!src) return s;
        const copy: Trip = { ...src, id: uid(), name: src.name + " (bản sao)", items: src.items.map((i) => ({ ...i })), notes: { ...src.notes }, createdAt: Date.now(), updatedAt: Date.now() };
        return { trips: [...s.trips, copy], activeId: copy.id };
      }),
    [setState],
  );
  /** Thêm nhiều địa danh vào chuyến đi trong một lần (chưa xếp ngày). Trả về số địa danh thực sự được thêm. */
  const addPlaces = useCallback(
    (id: string, ids: string[]) => {
      let added = 0;
      update(id, (t) => {
        const have = new Set(t.items.map((i) => i.placeId));
        const fresh = ids.filter((x) => !have.has(x) && PLACE_MAP[x]);
        added = fresh.length;
        const regions = [...t.regions];
        for (const x of fresh) {
          const r = PLACE_MAP[x].region;
          if (!regions.includes(r)) regions.push(r);
        }
        return { ...t, regions, items: [...t.items, ...fresh.map((placeId) => ({ placeId, day: 0, pinned: false }))] };
      });
      return added;
    },
    [update],
  );
  return { state, trips: state.trips, active, setActive, create, update, remove, duplicate, addPlaces };
}

/* ---------- thao tác trên một chuyến đi (hàm thuần) ---------- */
export const itemsOfDay = (t: Trip, day: number) => t.items.filter((i) => i.day === day);

export function setDays(t: Trip, days: number): Trip {
  // Giảm số ngày: địa danh của ngày bị bỏ chuyển về "Chưa xếp ngày", ghi chú các ngày đó vẫn được giữ.
  return { ...t, days, items: t.items.map((i) => (i.day > days ? { ...i, day: 0, pinned: false } : i)) };
}
export function moveToDay(t: Trip, placeId: string, day: number): Trip {
  const it = t.items.find((i) => i.placeId === placeId);
  if (!it) return t;
  return { ...t, items: [...t.items.filter((i) => i.placeId !== placeId), { ...it, day }] };
}
export function shift(t: Trip, placeId: string, dir: -1 | 1): Trip {
  const it = t.items.find((i) => i.placeId === placeId);
  if (!it) return t;
  const same = t.items.filter((i) => i.day === it.day);
  const pos = same.findIndex((i) => i.placeId === placeId);
  const swap = same[pos + dir];
  if (!swap) return t;
  const items = [...t.items];
  const a = items.findIndex((i) => i.placeId === placeId);
  const b = items.findIndex((i) => i.placeId === swap.placeId);
  [items[a], items[b]] = [items[b], items[a]];
  return { ...t, items };
}
export function sortedItems(t: Trip) {
  return [...t.items].sort((a, b) => a.day - b.day); // sort ổn định giữ thứ tự mảng trong cùng ngày
}

/* ---------- cảnh báo và khoảng cách ---------- */
export function legsOfDay(t: Trip, day: number) {
  const list = itemsOfDay(t, day).map((i) => PLACE_MAP[i.placeId]).filter(Boolean);
  const legs: { from: string; to: string; km: number | null }[] = [];
  for (let i = 0; i < list.length - 1; i++) {
    const a = list[i];
    const b = list[i + 1];
    legs.push({ from: a.id, to: b.id, km: hasCoords(a) && hasCoords(b) ? haversineKm(a as { lat: number; lng: number }, b as { lat: number; lng: number }) : null });
  }
  return legs;
}
export function dayWarnings(t: Trip, day: number): Msg[] {
  const out: Msg[] = [];
  const list = itemsOfDay(t, day).map((i) => PLACE_MAP[i.placeId]).filter(Boolean);
  const regs = [...new Set(list.map((p) => p.region))];
  if (regs.length > 1)
    out.push({ text: "Ngày này có địa danh thuộc {n} vùng khác nhau ({names}). Các vùng cách xa nhau, nên tách sang ngày khác hoặc dành cả ngày để di chuyển.", params: { n: regs.length, names: regs.map((r) => REGION_MAP[r].name).join(", ") } });
  for (const l of legsOfDay(t, day)) {
    if (l.km !== null && l.km > MAX_LEG_KM && regs.length === 1)
      out.push({ text: "{a} → {b}: khoảng {km} km đường chim bay. Đường thực tế thường dài hơn và mất nhiều thời gian hơn, hãy kiểm tra trên Google Maps.", params: { a: PLACE_MAP[l.from].name, b: PLACE_MAP[l.to].name, km: Math.round(l.km) } });
  }
  const per = PACE[t.pace].per;
  if (list.length > per + 1) out.push({ text: "Ngày này có {n} điểm, nhiều hơn nhịp {pace} của chuyến đi ({per} điểm/ngày).", params: { n: list.length, pace: PACE[t.pace].label.toLowerCase(), per } });
  if (list.some((p) => !hasCoords(p))) out.push({ text: "Có địa danh chưa có tọa độ đã xác minh nên không tính được khoảng cách tới điểm đó." });
  return out;
}

export function costSummary(t: Trip) {
  const nights = Math.max(0, t.days - 1);
  const c = t.costs;
  const rows: { key: string; label: string; amount: number; note: string; params: Record<string, string | number> }[] = [
    { key: "lodging", label: "Lưu trú", amount: c.lodgingNight * nights * Math.max(1, c.rooms), note: "{p} đ × {n} đêm × {r} phòng", params: { p: c.lodgingNight.toLocaleString("vi-VN"), n: nights, r: c.rooms } },
    { key: "food", label: "Ăn uống", amount: c.foodDay * t.days * t.people, note: "{p} đ × {d} ngày × {n} người", params: { p: c.foodDay.toLocaleString("vi-VN"), d: t.days, n: t.people } },
    { key: "transport", label: "Di chuyển", amount: c.transport, note: "Tổng cả chuyến", params: {} },
    { key: "tickets", label: "Vé và trải nghiệm", amount: c.tickets * t.people, note: "{p} đ × {n} người", params: { p: c.tickets.toLocaleString("vi-VN"), n: t.people } },
    { key: "other", label: "Khoản khác", amount: c.other, note: "Tổng cả chuyến", params: {} },
  ];
  const total = rows.reduce((s, r) => s + r.amount, 0);
  return { rows, total, perPerson: t.people ? total / t.people : 0 };
}
export const vnd = (n: number) => Math.round(n).toLocaleString("vi-VN") + " đ";

/* ---------- gợi ý lịch trình ---------- */
function nnOrder(ids: string[]): string[] {
  const withC = ids.filter((i) => hasCoords(PLACE_MAP[i]));
  const without = ids.filter((i) => !hasCoords(PLACE_MAP[i]));
  if (withC.length < 2) return [...withC, ...without];
  const pts = withC.map((i) => PLACE_MAP[i] as unknown as { id: string; lat: number; lng: number });
  const cLat = pts.reduce((s, p) => s + p.lat, 0) / pts.length;
  const cLng = pts.reduce((s, p) => s + p.lng, 0) / pts.length;
  let cur = pts.reduce((best, p) => (haversineKm(p, { lat: cLat, lng: cLng }) > haversineKm(best, { lat: cLat, lng: cLng }) ? p : best), pts[0]);
  const left = new Set(pts.map((p) => p.id));
  const order: string[] = [];
  while (left.size) {
    order.push(cur.id);
    left.delete(cur.id);
    let next: (typeof pts)[number] | null = null;
    let bd = Infinity;
    for (const p of pts) if (left.has(p.id)) {
      const d = haversineKm(cur, p);
      if (d < bd) {
        bd = d;
        next = p;
      }
    }
    if (!next) break;
    cur = next;
  }
  return [...order, ...without];
}

const journeyRank: Record<string, number> = {};
REGIONS.forEach((r) => r.chapters.forEach((c, ci) => c.ids.forEach((id, k) => (journeyRank[id] = ci * 100 + k))));

export function autoPlan(t: Trip, fill: boolean): { items: Item[]; msgs: Msg[] } {
  const per = PACE[t.pace].per;
  const msgs: Msg[] = [];
  const pinned = t.items.filter((i) => i.pinned && i.day >= 1 && i.day <= t.days);
  const pinnedIds = new Set(pinned.map((i) => i.placeId));
  const pool = t.items.filter((i) => !pinnedIds.has(i.placeId)).map((i) => i.placeId);

  if (fill) {
    const room = t.days * per - pinned.length - pool.length;
    const have = new Set(t.items.map((i) => i.placeId));
    if (room > 0) {
      const regs = t.regions.length ? t.regions : REGIONS.map((r) => r.id);
      const cand = PLACES.filter((p) => regs.includes(p.region) && !have.has(p.id))
        .map((p) => ({ p, m: t.interests.filter((i) => (p.interests as string[]).includes(i)).length, f: REGION_MAP[p.region].featured.includes(p.id) ? 1 : 0 }))
        .filter((x) => (t.interests.length ? x.m > 0 : true))
        .sort((a, b) => b.m - a.m || b.f - a.f || (journeyRank[a.p.id] ?? 999) - (journeyRank[b.p.id] ?? 999));
      // chia đều giữa các vùng đã chọn
      const perRegion: Record<string, string[]> = {};
      for (const x of cand) (perRegion[x.p.region] ||= []).push(x.p.id);
      const picked: string[] = [];
      const keys = Object.keys(perRegion);
      for (let k = 0; picked.length < room && keys.some((r) => perRegion[r][k]); k++) for (const r of keys) if (perRegion[r][k] && picked.length < room) picked.push(perRegion[r][k]);
      pool.push(...picked);
      if (picked.length) msgs.push({ text: "Đã gợi ý thêm {n} địa danh theo vùng và sở thích bạn chọn.", params: { n: picked.length } });
      else msgs.push({ text: "Không tìm thêm được địa danh phù hợp với vùng và sở thích đã chọn." });
    }
  }

  const byRegion: Record<string, string[]> = {};
  for (const id of pool) (byRegion[PLACE_MAP[id].region] ||= []).push(id);
  const order: RegionId[] = [...t.regions, ...REGIONS.map((r) => r.id)].filter((r, i, a) => a.indexOf(r) === i && byRegion[r]?.length) as RegionId[];

  const next: Item[] = [...pinned];
  const leftover: string[] = [];
  if (order.length) {
    let alloc: Record<string, number> = {};
    let usable = order;
    if (order.length > t.days) {
      usable = order.slice(0, t.days);
      for (const r of order.slice(t.days)) leftover.push(...byRegion[r]);
      msgs.push({ text: "Chuyến đi chỉ có {d} ngày nên chưa đủ chỗ cho tất cả các vùng. Các địa danh của vùng còn lại để ở mục Chưa xếp ngày.", params: { d: t.days } });
    }
    usable.forEach((r) => (alloc[r] = 1));
    let spare = t.days - usable.length;
    while (spare > 0) {
      const best = usable.reduce((b, r) => (byRegion[r].length / alloc[r] > byRegion[b].length / alloc[b] ? r : b), usable[0]);
      alloc[best]++;
      spare--;
    }
    let day = 1;
    usable.forEach((r, ri) => {
      const ordered = nnOrder(byRegion[r]);
      const d = alloc[r];
      const cap = d * per;
      const use = ordered.slice(0, cap);
      leftover.push(...ordered.slice(cap));
      const base = Math.floor(use.length / d);
      const extra = use.length % d;
      let cursor = 0;
      for (let k = 0; k < d; k++) {
        const n = base + (k < extra ? 1 : 0);
        for (const id of use.slice(cursor, cursor + n)) next.push({ placeId: id, day: day + k, pinned: false });
        cursor += n;
      }
      if (ri > 0) msgs.push({ text: "Từ ngày {d} bạn chuyển sang {r}: cần dành thời gian cho chặng di chuyển giữa hai vùng (xem Google Maps).", params: { d: day, r: REGION_MAP[r].name } });
      day += d;
    });
  }
  if (leftover.length) msgs.push({ text: "{n} địa danh vượt quá nhịp {pace} nên được để ở mục Chưa xếp ngày. Tăng số ngày hoặc chọn nhịp dày hơn nếu muốn đi hết.", params: { n: leftover.length, pace: PACE[t.pace].label.toLowerCase() } });
  for (const id of leftover) next.push({ placeId: id, day: 0, pinned: false });
  // giữ nguyên các mục chưa xếp ngày đã có mà không nằm trong pool
  next.sort((a, b) => a.day - b.day);
  return { items: next, msgs };
}
