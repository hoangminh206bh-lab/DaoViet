"use client";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { KEY_LANG, useStored } from "./store";
import { UI } from "./ui-dict";

export const LANGS: { id: string; label: string }[] = [
  { id: "vi", label: "Tiếng Việt" },
  { id: "en", label: "English" },
  { id: "zh-Hans", label: "简体中文" },
  { id: "ko", label: "한국어" },
  { id: "ja", label: "日本語" },
];
const UI_INDEX: Record<string, number> = { en: 0, "zh-Hans": 1, ko: 2, ja: 3 };

/* Bản dịch nội dung địa danh (khoá = câu tiếng Việt gốc) nạp theo nhu cầu khi đổi ngôn ngữ. */
const dicts: Record<string, Record<string, string>> = {};
const pending = new Set<string>();
let version = 0;
const subs = new Set<() => void>();
const subscribe = (cb: () => void) => {
  subs.add(cb);
  return () => {
    subs.delete(cb);
  };
};

function load(lang: string) {
  if (lang === "vi" || dicts[lang] || pending.has(lang)) return;
  pending.add(lang);
  fetch(`/i18n/content-${lang}.json`)
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((d) => {
      dicts[lang] = d;
      pending.delete(lang);
      version++;
      subs.forEach((s) => s());
    });
}

export function useT() {
  const [lang, setLang] = useStored<string>(KEY_LANG, "vi");
  useSyncExternalStore(subscribe, () => version, () => 0);

  useEffect(() => {
    load(lang);
    document.documentElement.lang = lang === "zh-Hans" ? "zh-Hans" : lang;
  }, [lang]);

  const t = useCallback(
    (vi: string, params?: Record<string, string | number>) => {
      let out = vi;
      if (lang !== "vi") {
        const ui = UI[vi];
        const idx = UI_INDEX[lang];
        out = (ui && (ui[idx] || ui[0])) || dicts[lang]?.[vi] || vi;
      }
      if (params) for (const k of Object.keys(params)) out = out.split(`{${k}}`).join(String(params[k]));
      return out;
    },
    [lang],
  );
  /** Có bản dịch nội dung cho câu này chưa (dùng để báo "chỉ có tiếng Việt"). */
  const loaded = lang === "vi" || !!dicts[lang];
  return { t, lang, setLang, loaded };
}
