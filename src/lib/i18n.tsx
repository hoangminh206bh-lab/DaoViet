"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { D } from "./dict";
import { groupName, type IPlace, type Lang, type Region } from "./data";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "vi", label: "Tiếng Việt" }, { id: "en", label: "English" }, { id: "zh", label: "简体中文" }, { id: "ko", label: "한국어" }, { id: "ja", label: "日本語" },
];
const IDX: Record<Lang, number> = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };
const IG: Record<Lang, string> = { vi: "vi", en: "en", zh: "zh-Hans", ko: "ko", ja: "ja" };

interface Ctx {
  lang: Lang; setLang: (l: Lang) => void; t: (k: string, v?: Record<string, string | number>) => string;
  pName: (p: IPlace) => string; rName: (r: Region) => string; rTag: (r: Region) => string; gName: (rid: string, gid: string) => string; igKey: string;
}
const C = createContext<Ctx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setL] = useState<Lang>("vi");
  useEffect(() => {
    try {
      const v = window.localStorage.getItem("daoviet:lang") || window.localStorage.getItem("dao-viet.language") || "";
      const m: Record<string, Lang> = { vi: "vi", en: "en", zh: "zh", "zh-Hans": "zh", "zh-CN": "zh", ko: "ko", ja: "ja" };
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (m[v]) setL(m[v]);
    } catch { /* bỏ qua */ }
  }, []);
  useEffect(() => { document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang; }, [lang]);
  const setLang = useCallback((l: Lang) => { setL(l); try { window.localStorage.setItem("daoviet:lang", l); } catch { /* bỏ qua */ } }, []);
  const value = useMemo<Ctx>(() => {
    const t = (k: string, v?: Record<string, string | number>) => {
      const e = D[k];
      let s = e ? e[IDX[lang]] || e[1] || e[0] : k;
      if (v) for (const [a, b] of Object.entries(v)) s = s.replaceAll(`{${a}}`, String(b));
      return s;
    };
    return {
      lang, setLang, t, igKey: IG[lang],
      pName: (p) => (lang === "vi" ? p.n : p.nm[IG[lang]] || p.n),
      rName: (r) => (lang === "vi" ? r.name : r.nm[IDX[lang] - 1] || r.name),
      rTag: (r) => (lang === "vi" ? r.tagline : r.en || r.tagline),
      gName: (rid, gid) => groupName(rid, gid),
    };
  }, [lang, setLang]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
export function useI18n() {
  const c = useContext(C);
  if (!c) throw new Error("I18nProvider thiếu");
  return c;
}
