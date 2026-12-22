import { useMemo, useState } from "react";
import { formatCoordinate, foldText, placeById, placeInLocale, places, regionById, regionName, type Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  selectedPlaceId: string;
  onSelectPlace: (id: string) => void;
  onOpenPlace: (id: string) => void;
};

export function MapPage({ locale, selectedPlaceId, onSelectPlace, onOpenPlace }: Props) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(14);
  const located = useMemo(() => places.filter((place) => Boolean(place.coord)), []);
  const folded = foldText(query);
  const filtered = located.filter((place) => {
    if (!folded) return true;
    const region = regionById.get(place.region);
    return foldText([place.name, place.tagline, region?.n, region?.en].filter(Boolean).join(" ")).includes(folded);
  });
  const visible = filtered.slice(0, limit);
  const selected = placeById.get(selectedPlaceId);
  const coordinate = selected ? formatCoordinate(selected) : null;
  const osmUrl = selected?.coord
    ? `https://www.openstreetmap.org/?mlat=${selected.coord.lat}&mlon=${selected.coord.lng}#map=13/${selected.coord.lat}/${selected.coord.lng}`
    : null;
  const embedUrl = selected?.coord
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${selected.coord.lng - 0.16}%2C${selected.coord.lat - 0.1}%2C${selected.coord.lng + 0.16}%2C${selected.coord.lat + 0.1}&layer=mapnik&marker=${selected.coord.lat}%2C${selected.coord.lng}`
    : null;
  const selectedRegion = selected ? regionById.get(selected.region) : undefined;

  return (
    <main id="main-content" className="page-wrap map-page page-transition">
      <header className="page-heading">
        <p className="eyebrow">{t(locale, "nav.map")}</p>
        <h1 className="display-heading">{t(locale, "map.title")}</h1>
        <p>{t(locale, "map.intro")}</p>
        <p className="map-count">{t(locale, "map.count", { mapped: located.length, total: places.length })}</p>
      </header>

      <div className="map-layout">
        <section className="map-stage" aria-label={t(locale, "nav.map")}>
          {embedUrl && selected ? (
            <>
              <iframe key={selected.id} title={`${placeInLocale(selected, locale).name} - OpenStreetMap`} src={embedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
              <div className="map-stage__caption">
                <div>
                  <p className="eyebrow">{regionName(selectedRegion, locale)}</p>
                  <button className="map-stage__place" onClick={() => onOpenPlace(selected.id)}>{placeInLocale(selected, locale).name}</button>
                  <p>{t(locale, "map.coordinate")}: {coordinate}</p>
                  {selected.coord?.note ? <p className="map-stage__note">{selected.coord.note}</p> : null}
                </div>
                <div className="map-stage__links">
                  {selected.coordSource ? <a href={selected.coordSource} target="_blank" rel="noreferrer">{t(locale, "common.openSource")} <Icon name="arrow-up-right" size={15} /></a> : null}
                  {osmUrl ? <a href={osmUrl} target="_blank" rel="noreferrer">{t(locale, "common.viewOnMap")} <Icon name="arrow-up-right" size={15} /></a> : null}
                </div>
              </div>
            </>
          ) : (
            <div className="map-no-coordinate">
              <Icon name="pin" size={24} />
              <p>{t(locale, "map.noCoordinates")}</p>
              <p>{t(locale, "map.credit")}</p>
            </div>
          )}
          <p className="map-credit-line">{t(locale, "map.credit")}</p>
        </section>

        <aside className="map-places" aria-label={t(locale, "map.choose")}>
          <label className="search-field">
            <Icon name="search" size={19} />
            <span className="sr-only">{t(locale, "map.search")}</span>
            <input value={query} onChange={(event) => { setQuery(event.target.value); setLimit(14); }} placeholder={t(locale, "map.search")} />
          </label>
          <p className="map-places__count" aria-live="polite">{filtered.length} / {located.length}</p>
          <div className="map-places__list">
            {visible.map((place) => {
              const region = regionById.get(place.region);
              const active = place.id === selectedPlaceId;
              return (
                <button key={place.id} className={`map-place-option ${active ? "is-active" : ""}`} onClick={() => onSelectPlace(place.id)} aria-current={active ? "true" : undefined}>
                  <span className="map-place-option__marker"><Icon name="pin" size={17} /></span>
                  <span>
                    <strong>{placeInLocale(place, locale).name}</strong>
                    <small>{regionName(region, locale)}</small>
                  </span>
                </button>
              );
            })}
            {!visible.length ? <p className="map-empty">{t(locale, "discover.noResults")}</p> : null}
          </div>
          {visible.length < filtered.length ? <button className="text-action map-more" onClick={() => setLimit((current) => current + 14)}>{t(locale, "common.more")} <Icon name="arrow-right" size={16} /></button> : null}
        </aside>
      </div>
    </main>
  );
}