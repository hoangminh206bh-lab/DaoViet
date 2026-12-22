import type { Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  count: number;
  onView: () => void;
  onImport: () => void;
};

export function SelectionDock({ locale, count, onView, onImport }: Props) {
  if (!count) return null;
  return (
    <aside className="selection-dock" aria-label={t(locale, "saved.selected")}>
      <p aria-live="polite"><strong>{count}</strong> {t(locale, "saved.selectCount", { count })}</p>
      <div>
        <button className="selection-dock__view" onClick={onView}>{t(locale, "saved.selected")}</button>
        <button className="selection-dock__import" onClick={onImport}>{t(locale, "saved.import")} <Icon name="arrow-right" size={18} /></button>
      </div>
    </aside>
  );
}