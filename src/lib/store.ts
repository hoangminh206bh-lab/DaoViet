"use client";
import { useCallback, useSyncExternalStore } from "react";

/* Kho lưu cục bộ dùng chung toàn site: đọc/ghi localStorage, đồng bộ giữa các thành phần và các tab.
   Nếu trình duyệt chặn localStorage, dữ liệu vẫn giữ trong bộ nhớ của phiên hiện tại. */
const listeners = new Map<string, Set<() => void>>();
const memory = new Map<string, string>();
const cache = new Map<string, { raw: string | null; val: unknown }>();

function rawGet(key: string): string | null {
  try {
    const v = window.localStorage.getItem(key);
    if (v !== null) return v;
  } catch {
    /* bị chặn */
  }
  return memory.get(key) ?? null;
}
function rawSet(key: string, value: string) {
  memory.set(key, value);
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* bị chặn: giữ trong bộ nhớ */
  }
}

function read<T>(key: string, def: T): T {
  const raw = rawGet(key);
  const c = cache.get(key);
  if (c && c.raw === raw) return c.val as T;
  let val: T = def;
  if (raw !== null) {
    try {
      val = JSON.parse(raw) as T;
    } catch {
      val = def;
    }
  }
  cache.set(key, { raw, val });
  return val;
}

function notify(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

let storageBound = false;
function bindStorage() {
  if (storageBound || typeof window === "undefined") return;
  storageBound = true;
  window.addEventListener("storage", (e) => {
    if (e.key) notify(e.key);
  });
}

export function writeStore<T>(key: string, value: T) {
  rawSet(key, JSON.stringify(value));
  notify(key);
}
export function readStore<T>(key: string, def: T): T {
  return read(key, def);
}

export function useStored<T>(key: string, def: T): [T, (v: T | ((p: T) => T)) => void] {
  const subscribe = useCallback(
    (cb: () => void) => {
      bindStorage();
      let set = listeners.get(key);
      if (!set) listeners.set(key, (set = new Set()));
      set.add(cb);
      return () => {
        set!.delete(cb);
      };
    },
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => read(key, def),
    () => def,
  );
  const set = useCallback(
    (v: T | ((p: T) => T)) => {
      const prev = read(key, def);
      writeStore(key, typeof v === "function" ? (v as (p: T) => T)(prev) : v);
    },
    [key, def],
  );
  return [value, set];
}

/* ---- Các khoá và hook cụ thể ---- */
const EMPTY_LIST: string[] = [];
export const KEY_FAV = "dv.fav";
export const KEY_QUEUE = "dv.queue";
export const KEY_PREFS = "dv.prefs";
export const KEY_TRIPS = "dv.trips";
export const KEY_LANG = "dv.lang";

export function useFavorites() {
  const [list, setList] = useStored<string[]>(KEY_FAV, EMPTY_LIST);
  const toggle = useCallback((id: string) => setList((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), [setList]);
  return { list, has: (id: string) => list.includes(id), toggle, set: setList };
}

export function useQueue() {
  const [list, setList] = useStored<string[]>(KEY_QUEUE, EMPTY_LIST);
  const toggle = useCallback((id: string) => setList((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), [setList]);
  const remove = useCallback((id: string) => setList((p) => p.filter((x) => x !== id)), [setList]);
  const clear = useCallback(() => setList([]), [setList]);
  const add = useCallback((ids: string[]) => setList((p) => [...p, ...ids.filter((i) => !p.includes(i))]), [setList]);
  return { list, has: (id: string) => list.includes(id), toggle, remove, clear, add };
}

export type Prefs = { interests: string[]; regions: string[] };
const DEFAULT_PREFS: Prefs = { interests: [], regions: [] };
export function usePrefs() {
  return useStored<Prefs>(KEY_PREFS, DEFAULT_PREFS);
}
