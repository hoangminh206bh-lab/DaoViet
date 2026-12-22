"use client";
import { useT } from "@/lib/i18n";

/** Dịch một câu giao diện ngay trong thành phần máy chủ. */
export function T({ k, params }: { k: string; params?: Record<string, string | number> }) {
  const { t } = useT();
  return <>{t(k, params)}</>;
}
