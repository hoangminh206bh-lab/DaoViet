import { useMemo } from "react";
import { foldText, placeInLocale, places, regionById, regionName, regions, type Locale, type Place } from "../lib/data";
import { interestLabel, interestOptions, monthName, t } from "../lib/i18n";
import { PlaceRow } from "./PlaceRow";
import { Icon } from "./Icon";

export type DiscoveryFilters = {
  query: string;
  regionId: string;
  interests: string[];
  month: string;
  pace: string;
  duration: string;
  limit: number;
};

type Props = {
  filters: DiscoveryFilters;
  setFilters: (patch: Partial<DiscoveryFilters>) => void;
  locale: Locale;
  favoriteIds: string[];
  selectedIds: string[];
  onFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onOpenPlace: (id: string) => void;
};

export const defaultFilters: DiscoveryFilters = {
  query: "",
  regionId: "",
  interests: [],
  month: "",
  pace: "",
  duration: "",
  limit: 18,
};

function matchesPace(place: Place, pace: string): boolean {
  if (!pace) return true;
  if (place.walk == null) return false;
  if (pace === "easy") return place.walk <= 1;
  if (pace === "moderate") return place.walk === 2;
  return place.walk >= 3;
}

function matchesDuration(place: Place, duration: string): boolean {
  if (!duration) return true;
  if (place.hours == null) return false;
  if (duration === "short") return place.hours < 2;
  if (duration === "half") return place.hours >= 2 && place.hours <= 4;
  return place.hours > 4;
}

export function ExplorePage({ filters, setFilters, locale, favoriteIds, selectedIds, onFavorite, onSelect, onOpenPlace }: Props) {
  const foldedQuery = foldText(filters.query);
  const filtered = useMemo(() => places.filter((place) => {
    if (filters.regionId && place.region !== filters.regionId) return false;
    if (filters.interests.length && !filters.interests.some((interest) => place.interests?.includes(interest))) return false;
    if (filters.month && !place.months?.includes(Number(filters.month))) return false;
    if (!matchesPace(place, filters.pace) || !matchesDuration(place, filters.duration)) return false;
    if (!foldedQuery) return true;
    const region = regionById.get(place.region);
    const localized = placeInLocale(place, locale);
    const searchable = [place.name, localized.name, place.tagline, place.reason, place.intro, ...(place.tags || []), region?.n, region?.en].filter(Boolean).join(" ");
    return foldText(searchable).includes(foldedQuery);
  }), [filters, foldedQuery, locale]);
  const shown = filtered.slice(0, filters.limit);
  const hasFilters = Boolean(filters.query || filters.regionId || filters.interests.length || filters.month || filters.pace || filters.duration);

  const update = (patch: Partial<DiscoveryFilters>) => setFilters({ ...patch, limit: 18 });
  const toggleInterest = (id: string) => {
    const interests = filters.interests.includes(id)
      ? filters.interests.filter((item) => item !== id)
      : [...filters.interests, id];
    update({ interests });
  };

  return (
    <main id="main-content" className="page-wrap explore-page page-transition">
      <header className="page-heading">
        <p className="eyebrow">{t(locale, "discover.kicker")}</p>
        <h1 className="display-heading">{t(locale, "discover.title")}</h1>
        <p>{t(locale, "discover.intro", { places: places.length, regions: regions.length })}</p>
      </header>

      <section className="discovery-filters" aria-label={t(locale, "discover.kicker")}>
        <label className="search-field">
          <Icon name="search" size={20} />
          <span className="sr-only">{t(locale, "discover.search")}</span>
          <input type="search" value={filters.query} onChange={(event) => update({ query: event.target.value })} placeholder={t(locale, "discover.search")} />
        </label>

        <div className="filter-selects">
          <label className="field-label">
            <span>{t(locale, "discover.region")}</span>
            <select value={filters.regionId} onChange={(event) => update({ regionId: event.target.value })}>
              <option value="">{t(locale, "discover.allRegions")}</option>
              {regions.map((region) => <option key={region.id} value={region.id}>{regionName(region, locale)}</option>)}
            </select>
          </label>
          <label className="field-label">
            <span>{t(locale, "discover.month")}</span>
            <select value={filters.month} onChange={(event) => update({ month: event.target.value })}>
              <option value="">{t(locale, "discover.anyMonth")}</option>
              {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => <option key={month} value={month}>{monthName(locale, month)}</option>)}
            </select>
          </label>
          <label className="field-label">
            <span>{t(locale, "discover.pace")}</span>
            <select value={filters.pace} onChange={(event) => update({ pace: event.target.value })}>
              <option value="">{t(locale, "discover.anyPace")}</option>
              <option value="easy">{t(locale, "discover.easy")}</option>
              <option value="moderate">{t(locale, "discover.moderate")}</option>
              <option value="active">{t(locale, "discover.active")}</option>
            </select>
          </label>
          <label className="field-label">
            <span>{t(locale, "discover.duration")}</span>
            <select value={filters.duration} onChange={(event) => update({ duration: event.target.value })}>
              <option value="">{t(locale, "discover.anyDuration")}</option>
              <option value="short">{t(locale, "discover.underTwo")}</option>
              <option value="half">{t(locale, "discover.halfDay")}</option>
              <option value="full">{t(locale, "discover.fullDay")}</option>
            </select>
          </label>
        </div>

        <fieldset className="interest-fieldset">
          <legend>{t(locale, "discover.interests")}</legend>
          <div className="interest-options">
            {interestOptions.map((interest) => (
              <label key={interest} className="check-option">
                <input type="checkbox" checked={filters.interests.includes(interest)} onChange={() => toggleInterest(interest)} />
                <span>{interestLabel(locale, interest)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="filter-footnote">
          <p>{t(locale, "discover.unknownSeason")}</p>
          {hasFilters ? <button className="text-action" onClick={() => setFilters(defaultFilters)}><Icon name="close" size={16} /> {t(locale, "discover.clear")}</button> : null}
        </div>
      </section>

      <div className="results-heading">
        <p aria-live="polite">{t(locale, "discover.results", { shown: shown.length, total: filtered.length })}</p>
        <p className="results-heading__note">{t(locale, "discover.selectNote")}</p>
      </div>

      {shown.length ? (
        <div className="place-results">
          {shown.map((place) => (
            <PlaceRow
              key={place.id}
              place={place}
              locale={locale}
              favorite={favoriteIds.includes(place.id)}
              selected={selectedIds.includes(place.id)}
              onFavorite={onFavorite}
              onSelect={onSelect}
              onOpen={onOpenPlace}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>{t(locale, "discover.noResults")}</p>
          <button className="button button--dark" onClick={() => setFilters(defaultFilters)}>{t(locale, "discover.clear")}</button>
        </div>
      )}

      {shown.length < filtered.length ? (
        <div className="show-more-wrap">
          <button className="button button--outline" onClick={() => setFilters({ limit: filters.limit + 18 })}>
            {t(locale, "discover.more", { count: Math.min(18, filtered.length - shown.length) })} <Icon name="arrow-right" size={18} />
          </button>
        </div>
      ) : null}
    </main>
  );
}