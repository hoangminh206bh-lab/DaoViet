"use client";
import { useSyncExternalStore } from "react";

export type Lang = "vi" | "en" | "zh" | "ko" | "ja";
export const LANGS: { id: Lang; label: string }[] = [
  { id: "vi", label: "Tiếng Việt" }, { id: "en", label: "English" }, { id: "zh", label: "简体中文" }, { id: "ko", label: "한국어" }, { id: "ja", label: "日本語" },
];
export type Prefs = { interests: string[]; who: string[]; days: number | null; budget: number | null; vehicle: string; pace: string; origin: string; month: number | null; lowActivity: boolean; active: boolean; preferUnseen: boolean };
export const emptyPrefs = (): Prefs => ({ interests: [], who: [], days: null, budget: null, vehicle: "", pace: "", origin: "", month: null, lowActivity: false, active: false, preferUnseen: false });
export type Slot = "sang" | "trua" | "chieu" | "toi";
export type TripItem = { uid: string; placeId: string | null; title?: string; day: number | null; slot: Slot; pinned: boolean; mins: number | null; note: string; price: number | null };
export type Costs = { transport: number | null; lodging: number | null; food: number | null; tickets: number | null; fun: number | null; shopping: number | null; misc: number | null; custom: { id: string; label: string; amount: number }[] };
export type Trip = {
  id: string; name: string; createdAt: number; updatedAt: number; origin: string; regions: string[]; startDate: string; days: number; people: number; vehicle: string; budget: number | null;
  pace: "relaxed" | "balanced" | "packed"; level: number; interests: string[]; lodging: string; items: TripItem[]; dayNotes: Record<string, string>; costs: Costs; warnings?: string[];
};
export type State = {
  v: 2; lang: Lang; fav: string[]; queue: string[]; seenPlaces: string[]; seenRegions: string[]; visited: Record<string, { date: string; note: string }>;
  prefs: Prefs; trips: Trip[]; activeTrip: string | null; surprised: string[]; collections: { id: string; name: string; ids: string[] }[];
};
const KEY = "daoviet:v2";
const init = (): State => ({ v: 2, lang: "vi", fav: [], queue: [], seenPlaces: [], seenRegions: [], visited: {}, prefs: emptyPrefs(), trips: [], activeTrip: null, surprised: [], collections: [] });
let state: State = init();
let loaded = false;
let storageOk = true;
const subs = new Set<() => void>();
export const storageStatus = () => storageOk;

function migrate(raw: unknown): State {
  const base = init();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<State>;
  return {
    ...base, ...r, v: 2,
    fav: Array.isArray(r.fav) ? [...new Set(r.fav)] : [], queue: Array.isArray(r.queue) ? [...new Set(r.queue)] : [],
    prefs: { ...emptyPrefs(), ...(r.prefs || {}) }, trips: Array.isArray(r.trips) ? r.trips : [], visited: r.visited && typeof r.visited === "object" ? r.visited : {},
    collections: Array.isArray(r.collections) ? r.collections : [],
  };
}
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const s = localStorage.getItem(KEY);
    if (s) state = migrate(JSON.parse(s));
    else {
      // Chuyển dữ liệu yêu thích từ bản cũ (nếu có) mà không làm mất dữ liệu.
      for (const k of ["daoViet.favorites", "dao-viet-favorites", "daoviet_favorites", "favorites"]) {
        const o = localStorage.getItem(k); if (!o) continue;
        try { const a = JSON.parse(o); if (Array.isArray(a)) { state.fav = a.filter((x) => typeof x === "string"); break; } if (a && typeof a === "object") { state.fav = Object.keys(a).filter((x) => a[x]); break; } } catch { /* bỏ qua */ }
      }
    }
  } catch { storageOk = false; }
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); storageOk = true; } catch { storageOk = false; }
}
export function update(fn: (s: State) => State | void) {
  load();
  const next = fn(state) || state;
  state = { ...next };
  persist();
  subs.forEach((f) => f());
}
function subscribe(cb: () => void) {
  subs.add(cb);
  if (!loaded && typeof window !== "undefined") { load(); queueMicrotask(cb); }
  return () => { subs.delete(cb); };
}
const serverSnap = init();
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => { load(); return sel(state); }, () => sel(serverSnap));
}
export const getState = () => { load(); return state; };

// ---- hành động ----
export const toggleFav = (id: string) => update((s) => { s.fav = s.fav.includes(id) ? s.fav.filter((x) => x !== id) : [...s.fav, id]; });
export const addQueue = (id: string) => { let added = false; update((s) => { if (!s.queue.includes(id)) { s.queue = [...s.queue, id]; added = true; } }); return added; };
export const removeQueue = (ids: string[]) => update((s) => { s.queue = s.queue.filter((x) => !ids.includes(x)); });
export const setLang = (l: Lang) => update((s) => { s.lang = l; });
export const markSeen = (placeId: string, regionId: string) => update((s) => {
  if (s.seenPlaces[0] === placeId && s.seenRegions[0] === regionId) return;
  s.seenPlaces = [placeId, ...s.seenPlaces.filter((x) => x !== placeId)].slice(0, 30);
  s.seenRegions = [regionId, ...s.seenRegions.filter((x) => x !== regionId)].slice(0, 12);
});
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);

export function blankTrip(name: string, p: Partial<Trip> = {}): Trip {
  return { id: uid(), name, createdAt: Date.now(), updatedAt: Date.now(), origin: "", regions: [], startDate: "", days: 3, people: 2, vehicle: "", budget: null, pace: "balanced", level: 2, interests: [], lodging: "", items: [], dayNotes: {}, costs: { transport: null, lodging: null, food: null, tickets: null, fun: null, shopping: null, misc: null, custom: [] }, ...p };
}
export function createTrip(name: string, p: Partial<Trip> = {}) { const t = blankTrip(name, p); update((s) => { s.trips = [...s.trips, t]; s.activeTrip = t.id; }); return t.id; }
export function updateTrip(id: string, fn: (t: Trip) => void) { update((s) => { s.trips = s.trips.map((t) => { if (t.id !== id) return t; const c: Trip = JSON.parse(JSON.stringify(t)); fn(c); c.updatedAt = Date.now(); return c; }); }); }
export const deleteTrip = (id: string) => update((s) => { s.trips = s.trips.filter((t) => t.id !== id); if (s.activeTrip === id) s.activeTrip = s.trips[0]?.id ?? null; });
export const setActiveTrip = (id: string | null) => update((s) => { s.activeTrip = id; });
export function duplicateTrip(id: string) {
  let nid = ""; update((s) => { const t = s.trips.find((x) => x.id === id); if (!t) return; const c: Trip = JSON.parse(JSON.stringify(t)); c.id = uid(); nid = c.id; c.name = t.name + " (bản sao)"; c.createdAt = c.updatedAt = Date.now(); c.items = c.items.map((i) => ({ ...i, uid: uid() })); s.trips = [...s.trips, c]; s.activeTrip = c.id; }); return nid;
}
/** Đưa nhiều địa danh vào chuyến: trả về kết quả chính xác từng điểm; chỉ bỏ khỏi danh sách chọn những điểm đã vào chuyến (hoặc đã có sẵn). */
export function importToTrip(tripId: string, ids: string[], removeFromQueue: boolean) {
  const added: string[] = []; const existing: string[] = [];
  update((s) => {
    const t = s.trips.find((x) => x.id === tripId); if (!t) return;
    const items = [...t.items];
    for (const id of ids) { if (items.some((i) => i.placeId === id)) { existing.push(id); continue; } items.push({ uid: uid(), placeId: id, day: null, slot: "sang", pinned: false, mins: null, note: "", price: null }); added.push(id); }
    s.trips = s.trips.map((x) => (x.id === tripId ? { ...x, items, updatedAt: Date.now() } : x));
    if (removeFromQueue) s.queue = s.queue.filter((q) => !added.includes(q) && !existing.includes(q));
  });
  return { added, existing };
}
export const setVisited = (id: string, v: { date: string; note: string } | null) => update((s) => { const o = { ...s.visited }; if (v) o[id] = v; else delete o[id]; s.visited = o; });
