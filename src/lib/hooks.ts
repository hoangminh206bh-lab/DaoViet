import { useCallback, useEffect, useState } from "react";
import { loadPlace, type PlaceFull } from "./data";

export function usePlace(id: string | null | undefined) {
  const [state, setState] = useState<{ id: string | null; data: PlaceFull | null; error: boolean }>({ id: null, data: null, error: false });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!id) { setState({ id: null, data: null, error: false }); return; }
    let live = true;
    setState((s) => (s.id === id && s.data ? s : { id, data: null, error: false }));
    loadPlace(id).then((d) => live && setState({ id, data: d, error: false })).catch(() => live && setState({ id, data: null, error: true }));
    return () => { live = false; };
  }, [id, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  const ok = state.id === id;
  return { data: ok ? state.data : null, error: ok && state.error, loading: !!id && (!ok || (!state.data && !state.error)), reload };
}

export function usePlaces(ids: string[]) {
  const key = ids.join(",");
  const [map, setMap] = useState<Record<string, PlaceFull>>({});
  const [failed, setFailed] = useState<string[]>([]);
  const [n, setN] = useState(0);
  useEffect(() => {
    let live = true;
    const todo = ids.filter((i) => !map[i]);
    if (!todo.length) return;
    Promise.allSettled(todo.map((i) => loadPlace(i))).then((res) => {
      if (!live) return;
      const add: Record<string, PlaceFull> = {};
      const bad: string[] = [];
      res.forEach((r, k) => (r.status === "fulfilled" ? (add[todo[k]] = r.value) : bad.push(todo[k])));
      setMap((m) => ({ ...m, ...add }));
      setFailed(bad);
    });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, n]);
  return { map, failed, reload: () => setN((x) => x + 1) };
}

export function useKey(handler: (e: KeyboardEvent) => void, deps: unknown[]) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
      handler(e);
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
