"use client";
import { useSyncExternalStore, useCallback } from "react";
import { BASE, type Region } from "./data";
import { useStore, type Lang } from "./store";
import { UI } from "./ui-dict";

const CODE: Record<string, string> = { en: "en", zh: "zh", ko: "ko", ja: "ja" };
const dicts: Record<string, Record<string, string>> = {};
const loading = new Set<string>();
let ver = 0; const subs = new Set<() => void>();
function ensure(lang: Lang) {
  if (lang === "vi" || dicts[lang] || loading.has(lang) || typeof window === "undefined") return;
  loading.add(lang);
  fetch(`${BASE}/data/tr/place-${CODE[lang]}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((d) => { dicts[lang] = d; ver++; subs.forEach((f) => f()); });
}
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };

export function useI18n() {
  const lang = useStore((s) => s.lang);
  useSyncExternalStore(sub, () => ver, () => 0);
  ensure(lang);
  /** Văn bản giao diện: khóa là câu tiếng Việt; thiếu bản dịch → giữ tiếng Việt. */
  const t = useCallback((vi: string, vars?: Record<string, string | number>) => {
    let s = lang === "vi" ? vi : UI[lang]?.[vi] ?? vi;
    if (vars) for (const k in vars) s = s.replace(`{${k}}`, String(vars[k]));
    return s;
  }, [lang]);
  /** Nội dung địa danh đã biên soạn (khóa là câu tiếng Việt gốc). */
  const tx = useCallback((vi: string | null | undefined) => { if (!vi) return ""; if (lang === "vi") return vi; return dicts[lang]?.[vi] ?? vi; }, [lang]);
  const untranslated = useCallback((vi: string) => lang !== "vi" && !!dicts[lang] && !dicts[lang][vi], [lang]);
  const rn = useCallback((r: Region) => (lang === "en" ? r.en : r.n), [lang]);
  const rt = useCallback((r: Region) => (lang === "vi" ? r.tag : r.tagEn), [lang]);
  return { lang, t, tx, rn, rt, untranslated };
}
