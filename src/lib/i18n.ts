import { DICT } from "./dict";
import { langStore } from "./store";
import type { Lang } from "./data";

const IDX: Record<Lang, number> = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };
export type TFn = (key: string, vars?: Record<string, string | number>) => string;

export function translate(l: Lang, key: string, vars?: Record<string, string | number>): string {
  const row = DICT[key];
  let s = row ? row[IDX[l]] || row[1] || row[0] : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}
export function useLang(): Lang { return langStore.use(); }
export function useT(): TFn {
  const l = useLang();
  return (key, vars) => translate(l, key, vars);
}
export const monthName = (m: number, l: Lang) =>
  new Intl.DateTimeFormat({ vi: "vi-VN", en: "en-US", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[l], { month: l === "vi" ? "numeric" : "long" }).format(new Date(2025, m - 1, 1)).replace(/^(\d+)$/, (x) => "T" + x);
