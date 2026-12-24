import { useSyncExternalStore } from "react";
import { PLACES, placeById, REGIONS, regionIndex, type Lang } from "./data";

// Kho dữ liệu cục bộ (localStorage). Mỗi khóa độc lập: yêu thích ≠ danh sách chọn chuyến đi ≠ lịch trình.
const PREFIX = "daoviet.v2.";
function makeStore<T>(key: string, initial: T, sanitize?: (v: unknown) => T) {
  let state: T = initial;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (raw) state = sanitize ? sanitize(JSON.parse(raw)) : (JSON.parse(raw) as T);
  } catch { /* dữ liệu hỏng: dùng mặc định */ }
  const subs = new Set<() => void>();
  const set = (next: T | ((p: T) => T)) => {
    state = typeof next === "function" ? (next as (p: T) => T)(state) : next;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(state)); } catch { /* đầy bộ nhớ */ }
    subs.forEach((f) => f());
  };
  window.addEventListener("storage", (e) => {
    if (e.key === PREFIX + key && e.newValue) {
      try { state = sanitize ? sanitize(JSON.parse(e.newValue)) : JSON.parse(e.newValue); subs.forEach((f) => f()); } catch { /* bỏ qua */ }
    }
  });
  const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
  const use = () => useSyncExternalStore(sub, () => state, () => state);
  return { get: () => state, set, use };
}

const validIds = (v: unknown): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && !!placeById(x)))] : [];

export const favStore = makeStore<string[]>("fav", [], validIds);
export const basketStore = makeStore<string[]>("basket", [], validIds);
export const visitedStore = makeStore<string[]>("visited", [], validIds);

export const toggleIn = (s: { set: (f: (p: string[]) => string[]) => void }, id: string) =>
  s.set((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

// ---- Ngôn ngữ
const LANG_IDS: Lang[] = ["vi", "en", "zh", "ko", "ja"];
export const langStore = makeStore<Lang>("lang", (() => {
  const n = (navigator.language || "vi").toLowerCase();
  return (n.startsWith("zh") ? "zh" : n.startsWith("ko") ? "ko" : n.startsWith("ja") ? "ja" : n.startsWith("en") ? "en" : "vi") as Lang;
})(), (v) => (LANG_IDS.includes(v as Lang) ? (v as Lang) : "vi"));

// ---- Sở thích
export type BudgetTier = "any" | "low" | "mid" | "high";
export interface Prefs { month: number; days: number; pace: "slow" | "mid" | "fast"; budget: BudgetTier; interests: string[]; touched: boolean }
export const prefStore = makeStore<Prefs>("prefs", { month: new Date().getMonth() + 1, days: 4, pace: "slow", budget: "any", interests: [], touched: false },
  (v) => {
    const o = (v || {}) as Partial<Prefs>;
    const budget: BudgetTier = o.budget === "low" || o.budget === "mid" || o.budget === "high" ? o.budget : "any";
    return {
      month: Math.min(12, Math.max(1, Number(o.month) || 1)), days: Math.min(21, Math.max(1, Number(o.days) || 3)),
      pace: o.pace === "mid" || o.pace === "fast" ? o.pace : "slow",
      budget,
      interests: Array.isArray(o.interests) ? o.interests.filter((x) => typeof x === "string") : [], touched: !!o.touched,
    };
  });

// ---- Vị trí hành trình theo vùng
export const journeyPos = makeStore<Record<string, string>>("journey", {}, (v) => (v && typeof v === "object" ? (v as Record<string, string>) : {}));

// ---- Lịch trình
export interface Day { id: string; items: string[]; note: string; lodging: number; food: number; transport: number; other: number }
export interface Plan { days: Day[]; people: number; pace: number; start: string; placeNotes: Record<string, string> }
const uid = () => Math.random().toString(36).slice(2, 9);
export const newDay = (items: string[] = []): Day => ({ id: uid(), items, note: "", lodging: 0, food: 0, transport: 0, other: 0 });
const num = (x: unknown) => (typeof x === "number" && isFinite(x) && x >= 0 ? x : 0);
export const planStore = makeStore<Plan>("plan", { days: [newDay()], people: 2, pace: 3, start: "", placeNotes: {} }, (v) => {
  const o = (v || {}) as Partial<Plan>;
  const seen = new Set<string>();
  const days = (Array.isArray(o.days) ? o.days : []).map((d) => ({
    id: typeof d?.id === "string" ? d.id : uid(),
    items: validIds(d?.items).filter((x) => (seen.has(x) ? false : (seen.add(x), true))),
    note: typeof d?.note === "string" ? d.note : "",
    lodging: num(d?.lodging), food: num(d?.food), transport: num(d?.transport), other: num(d?.other),
  }));
  return {
    days: days.length ? days : [newDay()], people: Math.max(1, Math.round(num(o.people)) || 2), pace: Math.min(8, Math.max(1, Math.round(num(o.pace)) || 3)),
    start: typeof o.start === "string" ? o.start : "",
    placeNotes: o.placeNotes && typeof o.placeNotes === "object" ? Object.fromEntries(Object.entries(o.placeNotes).filter(([k, x]) => !!placeById(k) && typeof x === "string")) : {},
  };
});
export const plannedIds = (p: Plan) => new Set(p.days.flatMap((d) => d.items));

/** Nhập danh sách chọn vào lịch trình một lần: bỏ qua điểm đã có, không xóa dữ liệu hiện hữu. */
export function importToPlan(ids: string[]): { added: number; skipped: number } {
  const cur = planStore.get();
  const have = plannedIds(cur);
  const fresh = ids.filter((id) => !have.has(id));
  const skipped = ids.length - fresh.length;
  if (!fresh.length) return { added: 0, skipped };
  // sắp xếp theo thứ tự vùng Bắc → Nam rồi theo vĩ độ giảm dần để các điểm gần nhau đi liền nhau
  const sorted = [...fresh].sort((a, b) => {
    const pa = placeById(a)!, pb = placeById(b)!;
    const ra = regionIndex(pa.r), rb = regionIndex(pb.r);
    return ra - rb || (pb.lat ?? 0) - (pa.lat ?? 0);
  });
  const days = cur.days.map((d) => ({ ...d, items: [...d.items] }));
  for (const id of sorted) {
    let target = days.find((d) => d.items.length < cur.pace && (d.items.length === 0 || placeById(d.items[d.items.length - 1])?.r === placeById(id)?.r));
    if (!target) target = days.find((d) => d.items.length < cur.pace && d.items.length === 0);
    if (!target) { target = newDay(); days.push(target); }
    target.items.push(id);
  }
  planStore.set({ ...cur, days });
  return { added: fresh.length, skipped };
}

// ---- Nhật ký
export interface Entry { id: string; date: string; place: string; title: string; text: string }
export const journalStore = makeStore<Entry[]>("journal", [], (v) =>
  Array.isArray(v) ? v.filter((e) => e && typeof e.id === "string" && typeof e.text === "string").map((e) => ({ id: e.id, date: String(e.date || ""), place: placeById(e.place) ? e.place : "", title: String(e.title || ""), text: e.text })) : []);

export function sortedByRegion(ids: string[]) {
  return [...ids].filter((i) => placeById(i)).sort((a, b) => regionIndex(placeById(a)!.r) - regionIndex(placeById(b)!.r));
}
export const TOTAL_PLACES = PLACES.length;
export const TOTAL_REGIONS = REGIONS.length;
export const newId = uid;
