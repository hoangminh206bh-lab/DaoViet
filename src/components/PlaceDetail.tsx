import { useMemo } from "react";
import { photoForPlace } from "../data/visuals";
import { formatCoordinate, placeById, placeInLocale, regionById, regionName, type Locale } from "../lib/data";
import { monthName, t } from "../lib/i18n";
import { Icon } from "./Icon";
import { ImageWithCredit } from "./ImageWithCredit";

type Props = {
  placeId: string;
  locale: Locale;
  favorite: boolean;
  selected: boolean;
  onBack: () => void;
  onFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onMap: (id: string) => void;
};

function ListSection({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="detail-copy-section">
      <h2>{title}</h2>
      <ul>{items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}</ul>
    </section>
  );
}

export function PlaceDetail({ placeId, locale, favorite, selected, onBack, onFavorite, onSelect, onMap }: Props) {
  const place = placeById.get(placeId);
  const localized = place ? placeInLocale(place, locale) : null;
  const region = place ? regionById.get(place.region) : undefined;
  const photo = useMemo(() => place ? photoForPlace(place) : null, [place]);
  const imageRecord = place?.images?.find((image) => image.sourceUrl === photo?.sourceUrl);
  const monthList = localized?.months?.length
    ? localized.months.map((month) => monthName(locale, month)).join(", ")
    : null;
  const coordinate = place ? formatCoordinate(place) : null;
  const osmUrl = place?.coord
    ? `https://www.openstreetmap.org/?mlat=${place.coord.lat}&mlon=${place.coord.lng}#map=13/${place.coord.lat}/${place.coord.lng}`
    : null;

  if (!place || !localized) {
    return (
      <main id="main-content" className="page-wrap not-found-page">
        <button className="text-action" onClick={onBack}><Icon name="arrow-left" size={17} /> {t(locale, "common.back")}</button>
        <h1 className="display-heading">{t(locale, "detail.notFound")}</h1>
      </main>
    );
  }

  const coverColor = region?.pal?.[0] || "#d7ded5";

  return (
    <main id="main-content" className="detail-page page-transition" style={{ "--detail-paper": coverColor } as React.CSSProperties}>
      <div className="detail-cover">
        <ImageWithCredit photo={photo} locale={locale} className="detail-cover__media" />
        {photo ? <div className="detail-cover__shade" /> : null}
        <div className="detail-cover__text">
          <button className="detail-back" onClick={onBack}><Icon name="arrow-left" size={18} /> {t(locale, "common.back")}</button>
          <p className="eyebrow">{regionName(region, locale)}</p>
          <h1>{localized.name}</h1>
          {localized.tagline ? <p>{localized.tagline}</p> : null}
        </div>
        {photo ? <span className="detail-cover__caption">{photo.caption}</span> : null}
      </div>

      <div className="detail-actions page-wrap">
        <button className={`text-action ${selected ? "is-selected" : ""}`} onClick={() => onSelect(place.id)} aria-pressed={selected}>
          <Icon name={selected ? "check" : "plus"} size={18} />
          {selected ? t(locale, "common.added") : t(locale, "common.addToSelection")}
        </button>
        <button className={`text-action ${favorite ? "is-selected" : ""}`} onClick={() => onFavorite(place.id)} aria-pressed={favorite}>
          <Icon name="heart" size={18} />
          {favorite ? t(locale, "common.removeFavorite") : t(locale, "common.addFavorite")}
        </button>
        {osmUrl ? <button className="text-action" onClick={() => onMap(place.id)}><Icon name="pin" size={18} /> {t(locale, "common.viewOnMap")}</button> : null}
      </div>

      <div className="detail-layout page-wrap">
        <article className="detail-story">
          <div className="detail-lede">
            <p className="eyebrow">{t(locale, "detail.about")}</p>
            <p>{localized.intro || localized.reason || localized.tagline}</p>
          </div>

          {localized.sections?.length ? (
            <div className="detail-copy-section detail-sections">
              {localized.sections.map((section, index) => (
                <section key={`${section.title}-${index}`}>
                  <h2>{section.title}</h2>
                  <p>{section.text}</p>
                </section>
              ))}
            </div>
          ) : null}

          <ListSection title={t(locale, "detail.experiences")} items={localized.experiences} />
          <ListSection title={t(locale, "detail.knowBefore")} items={localized.prep} />
          <ListSection title={t(locale, "detail.safety")} items={localized.safety} />
          <ListSection title={t(locale, "detail.facts")} items={localized.facts} />

          {photo ? <ImageWithCredit photo={photo} locale={locale} className="detail-inline-photo" showCaption /> : null}

          <section className="detail-copy-section detail-source-list">
            <h2>{t(locale, "detail.sources")}</h2>
            {place.sources?.length ? (
              <ul>
                {place.sources.map((source, index) => (
                  <li key={`${source.url}-${index}`}>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {source.label || source.publisher || source.url} <Icon name="arrow-up-right" size={15} />
                    </a>
                    {source.publisher && source.label ? <span> · {source.publisher}</span> : null}
                    {source.note ? <small>{source.note}</small> : null}
                  </li>
                ))}
              </ul>
            ) : <p>{t(locale, "common.openSource")}</p>}
            {imageRecord ? (
              <p className="detail-photo-credit">
                <strong>{t(locale, "detail.imageSource")}: </strong>
                {imageRecord.author || "Wikimedia Commons"} · {imageRecord.license || "license on source page"} · {" "}
                <a href={imageRecord.sourceUrl} target="_blank" rel="noreferrer">{t(locale, "common.openSource")}</a>
              </p>
            ) : null}
          </section>
        </article>

        <aside className="detail-facts">
          <div className="detail-facts__block">
            <p className="eyebrow">{t(locale, "detail.duration")}</p>
            <p>{localized.hours ? `${localized.hours} ${locale === "vi" ? "giờ" : "hours"}` : t(locale, "detail.noDuration")}</p>
          </div>
          <div className="detail-facts__block">
            <p className="eyebrow">{t(locale, "detail.bestMonths")}</p>
            <p>{monthList || t(locale, "detail.noMonths")}</p>
          </div>
          {place.coord ? (
            <div className="detail-facts__block">
              <p className="eyebrow">{t(locale, "detail.coordinates")}</p>
              <p>{t(locale, "map.coordinate")}: {coordinate}</p>
              {place.coord.note ? <p className="detail-muted">{place.coord.note}</p> : null}
              {place.coordSource ? <a className="source-link" href={place.coordSource} target="_blank" rel="noreferrer">{t(locale, "common.openSource")} <Icon name="arrow-up-right" size={14} /></a> : null}
              {osmUrl ? <button className="text-action" onClick={() => onMap(place.id)}>{t(locale, "common.viewOnMap")}</button> : null}
            </div>
          ) : (
            <div className="detail-facts__block">
              <p className="eyebrow">{t(locale, "detail.coordinates")}</p>
              <p>{t(locale, "map.noCoordinates")}</p>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}