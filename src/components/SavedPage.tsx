import { placeById, type Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { PlaceRow } from "./PlaceRow";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  tab: "favorites" | "selected";
  onTabChange: (tab: "favorites" | "selected") => void;
  favoriteIds: string[];
  selectedIds: string[];
  onFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onOpenPlace: (id: string) => void;
  onImport: () => void;
};

export function SavedPage({ locale, tab, onTabChange, favoriteIds, selectedIds, onFavorite, onSelect, onOpenPlace, onImport }: Props) {
  const ids = tab === "favorites" ? [...favoriteIds].reverse() : selectedIds;
  const savedPlaces = ids.map((id) => placeById.get(id)).filter((place) => Boolean(place));

  return (
    <main id="main-content" className="page-wrap saved-page page-transition">
      <header className="page-heading">
        <p className="eyebrow">{t(locale, "nav.saved")}</p>
        <h1 className="display-heading">{t(locale, "saved.title")}</h1>
      </header>

      <div className="saved-tabs" role="tablist" aria-label={t(locale, "nav.saved")}>
        <button role="tab" aria-selected={tab === "favorites"} onClick={() => onTabChange("favorites")}>
          {t(locale, "saved.favorites")} <span>{favoriteIds.length}</span>
        </button>
        <button role="tab" aria-selected={tab === "selected"} onClick={() => onTabChange("selected")}>
          {t(locale, "saved.selected")} <span>{selectedIds.length}</span>
        </button>
      </div>

      {tab === "selected" && selectedIds.length ? (
        <div className="saved-import-row">
          <p>{t(locale, "saved.selectCount", { count: selectedIds.length })}</p>
          <button className="button button--dark" onClick={onImport}>{t(locale, "saved.import")} <Icon name="arrow-right" size={18} /></button>
        </div>
      ) : null}

      {savedPlaces.length ? (
        <div className="place-results">
          {savedPlaces.map((place) => (
            <PlaceRow
              key={place!.id}
              place={place!}
              locale={locale}
              favorite={favoriteIds.includes(place!.id)}
              selected={selectedIds.includes(place!.id)}
              onFavorite={onFavorite}
              onSelect={onSelect}
              onOpen={onOpenPlace}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state empty-state--lined">
          <p>{tab === "favorites" ? t(locale, "saved.emptyFavorites") : t(locale, "saved.emptySelected")}</p>
        </div>
      )}
    </main>
  );
}