"use client";
import { useSyncExternalStore } from "react";
import type { Trip } from "./planner";

/* Kho lưu trữ cục bộ (localStorage) có phiên bản, xử lý lỗi và đồng bộ giữa các tab. Không gửi dữ liệu lên máy chủ. */
type Listener = () => void;
const PREFIX = "daoviet:v2:";
export const storageStatus = { ok: true };
const statusListeners = new Set<Listener>();

function persisted<T>(name: string, initial: T, migrate?: (raw: unknown) => T) {
  const key = PREFIX + name;
  let state = initial;
  let loaded = false;
  const ls = new Set<Listener>();
  function load() {
    if (loaded || typeof window === "undefined") return;
    loaded = true;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        const data = parsed && typeof parsed === "object" && "v" in parsed && "data" in parsed ? parsed.data : parsed;
        state = migrate ? migrate(data) : (data as T);
      }
    } catch { storageStatus.ok = false; statusListeners.forEach((l) => l()); }
  }
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      if (e.key === key) { loaded = false; load(); ls.forEach((l) => l()); }
    });
  }
  return {
    get: () => { load(); return state; },
    server: () => initial,
    set(fn: (s: T) => T) {
      load();
      state = fn(state);
      try { window.localStorage.setItem(key, JSON.stringify({ v: 2, data: state })); }
      catch { storageStatus.ok = false; statusListeners.forEach((l) => l()); }
      ls.forEach((l) => l());
    },
    subscribe(l: Listener) { ls.add(l); return () => { ls.delete(l); }; },
  };
}
const arr = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : []);

// ---------- Yêu thích & Danh sách chọn (độc lập)
export interface IdList { ids: string[] }
const favStore = persisted<IdList>("fav", { ids: [] }, (r) => ({ ids: arr((r as IdList)?.ids) }));
const selStore = persisted<IdList>("sel", { ids: [] }, (r) => ({ ids: arr((r as IdList)?.ids) }));
export const useFav = () => useSyncExternalStore(favStore.subscribe, favStore.get, favStore.server);
export const useSel = () => useSyncExternalStore(selStore.subscribe, selStore.get, selStore.server);
export function toggleFav(id: string) {
  const had = favStore.get().ids.includes(id);
  favStore.set((s) => ({ ids: had ? s.ids.filter((x) => x !== id) : [...s.ids, id] }));
  return !had;
}
export function toggleSel(id: string) {
  const had = selStore.get().ids.includes(id);
  selStore.set((s) => ({ ids: had ? s.ids.filter((x) => x !== id) : s.ids.includes(id) ? s.ids : [...s.ids, id] }));
  return !had;
}
export function addSel(ids: string[]) { selStore.set((s) => ({ ids: [...new Set([...s.ids, ...ids])] })); }
export function removeSel(ids: string[]) { selStore.set((s) => ({ ids: s.ids.filter((x) => !ids.includes(x)) })); }
export function clearSel() { selStore.set(() => ({ ids: [] })); }
export function removeFav(id: string) { favStore.set((s) => ({ ids: s.ids.filter((x) => x !== id) })); }

// ---------- Chuyến đi
export interface TripsState { activeId: string | null; trips: Trip[] }
const tripStore = persisted<TripsState>("trips", { activeId: null, trips: [] }, (r) => {
  const t = r as TripsState;
  return { activeId: t?.activeId ?? null, trips: Array.isArray(t?.trips) ? t.trips : [] };
});
export const useTrips = () => useSyncExternalStore(tripStore.subscribe, tripStore.get, tripStore.server);
export const tripsApi = {
  get: () => tripStore.get(),
  set: (fn: (s: TripsState) => TripsState) => tripStore.set(fn),
  update(id: string, fn: (t: Trip) => Trip) {
    tripStore.set((s) => ({ ...s, trips: s.trips.map((t) => (t.id === id ? { ...fn(t), updatedAt: Date.now() } : t)) }));
  },
};

// ---------- Hồ sơ sở thích (chỉ khi người dùng chủ động chọn)
export interface Profile {
  interests: string[]; companions: string[]; activity: "low" | "high" | null; budget: "low" | "mid" | "high" | null;
  days: number | null; vehicle: string | null; pace: "cham" | "vua" | "nhanh" | null; origin: string | null; month: number | null; unseen: boolean;
}
export const EMPTY_PROFILE: Profile = { interests: [], companions: [], activity: null, budget: null, days: null, vehicle: null, pace: null, origin: null, month: null, unseen: false };
const profStore = persisted<Profile>("profile", EMPTY_PROFILE, (r) => ({ ...EMPTY_PROFILE, ...(r as Partial<Profile>) }));
export const useProfile = () => useSyncExternalStore(profStore.subscribe, profStore.get, profStore.server);
export const setProfile = (fn: (p: Profile) => Profile) => profStore.set(fn);
export const resetProfile = () => profStore.set(() => EMPTY_PROFILE);

// ---------- Nhật ký
export interface Journal { visited: Record<string, { date: string; note: string }>; notes: Record<string, string>; collections: { id: string; name: string; ids: string[] }[] }
const jStore = persisted<Journal>("journal", { visited: {}, notes: {}, collections: [] }, (r) => {
  const j = r as Partial<Journal>;
  return { visited: j?.visited ?? {}, notes: j?.notes ?? {}, collections: Array.isArray(j?.collections) ? j.collections : [] };
});
export const useJournal = () => useSyncExternalStore(jStore.subscribe, jStore.get, jStore.server);
export const journalApi = { set: (fn: (j: Journal) => Journal) => jStore.set(fn) };

// ---------- Đã xem gần đây
export interface Recent { places: string[]; regions: string[] }
const recStore = persisted<Recent>("recent", { places: [], regions: [] }, (r) => ({ places: arr((r as Recent)?.places), regions: arr((r as Recent)?.regions) }));
export const useRecent = () => useSyncExternalStore(recStore.subscribe, recStore.get, recStore.server);
export function pushRecent(kind: "places" | "regions", id: string) {
  const cur = recStore.get()[kind];
  if (cur[0] === id) return;
  recStore.set((s) => ({ ...s, [kind]: [id, ...s[kind].filter((x) => x !== id)].slice(0, 12) }));
}
// ---------- Đã gợi ý bất ngờ (tránh lặp)
const surpriseStore = persisted<IdList>("surprise", { ids: [] }, (r) => ({ ids: arr((r as IdList)?.ids) }));
export const surpriseApi = { get: () => surpriseStore.get().ids, push: (id: string) => surpriseStore.set((s) => ({ ids: [...s.ids.filter((x) => x !== id), id].slice(-40) })), reset: () => surpriseStore.set(() => ({ ids: [] })) };

export function useStorageOk() {
  return useSyncExternalStore((l) => { statusListeners.add(l); return () => { statusListeners.delete(l); }; }, () => storageStatus.ok, () => true);
}

// ---------- Thông báo nhỏ
let toastMsg: { id: number; text: string } | null = null;
const toastListeners = new Set<Listener>();
export function toast(text: string) {
  toastMsg = { id: Date.now(), text };
  toastListeners.forEach((l) => l());
  const id = toastMsg.id;
  setTimeout(() => { if (toastMsg && toastMsg.id === id) { toastMsg = null; toastListeners.forEach((l) => l()); } }, 2600);
}
export const useToast = () => useSyncExternalStore((l) => { toastListeners.add(l); return () => { toastListeners.delete(l); }; }, () => toastMsg, () => null);

// ---------- Vị trí cuộn / bộ lọc theo phiên (khôi phục khi quay lại)
export const sess = {
  get<T>(k: string, d: T): T { try { const v = window.sessionStorage.getItem("daoviet:" + k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } },
  set(k: string, v: unknown) { try { window.sessionStorage.setItem("daoviet:" + k, JSON.stringify(v)); } catch { /* bỏ qua */ } },
};
