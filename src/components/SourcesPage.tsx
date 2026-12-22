import { useState } from "react";
import { regionPhotos } from "../data/visuals";
import { foldText, places, regionById, regionName, type Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
};

const sourceBranches = [
  { label: "Base platform · aistudio/platform", url: "https://github.com/hoangminh206bh-lab/DaoViet/tree/aistudio/platform" },
  { label: "Editorial reference · 77 legacy places", url: "https://github.com/hoangminh206bh-lab/DaoViet/tree/arena/claude-editorial-77-reference-20261222" },
  { label: "Cinematic motion reference", url: "https://github.com/hoangminh206bh-lab/DaoViet/tree/arena/claude-cinematic-214-reference-20261222" },
  { label: "Expanded place data · 237 places", url: "https://github.com/hoangminh206bh-lab/DaoViet/tree/arena/claude-expansion-reference-20261222" },
];

export function SourcesPage({ locale }: Props) {
  const [query, setQuery] = useState("");
  const folded = foldText(query);
  const matches = folded ? places.filter((place) => foldText([place.name, place.tagline, place.region].filter(Boolean).join(" ")).includes(folded)).slice(0, 10) : [];
  const mapped = places.filter((place) => place.coord).length;
  const withPhoto = places.filter((place) => place.images?.length).length;

  return (
    <main id="main-content" className="page-wrap sources-page page-transition">
      <header className="page-heading">
        <p className="eyebrow">{t(locale, "nav.sources")}</p>
        <h1 className="display-heading">{t(locale, "sources.title")}</h1>
        <p>{t(locale, "sources.intro")}</p>
      </header>

      <section className="source-intro-grid">
        <div>
          <p className="eyebrow">{t(locale, "sources.data")}</p>
          <p>{places.length} places · {regionById.size} regions · {mapped} sourced coordinates · {withPhoto} image records.</p>
          <p>{t(locale, "sources.translations")}</p>
        </div>
        <div>
          {sourceBranches.map((source) => (
            <a className="source-branch" key={source.label} href={source.url} target="_blank" rel="noreferrer">
              <span>{source.label}</span><Icon name="arrow-up-right" size={17} />
            </a>
          ))}
        </div>
      </section>

      <section className="photo-credits-section">
        <div className="source-section-heading">
          <div>
            <p className="eyebrow">{t(locale, "sources.images")}</p>
            <h2 className="display-heading">{t(locale, "journey.photoCredit")}</h2>
          </div>
          <p>{t(locale, "sources.credits")}</p>
        </div>
        <div className="photo-credit-list">
          {Object.entries(regionPhotos).map(([regionId, photo]) => (
            <article className="photo-credit-row" key={regionId}>
              <div>
                <p className="eyebrow">{regionName(regionById.get(regionId), locale)}</p>
                <h3>{photo.caption}</h3>
              </div>
              <p>{photo.author} · {photo.sourceLabel} · {photo.license}</p>
              <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{t(locale, "common.openSource")} <Icon name="arrow-up-right" size={15} /></a>
            </article>
          ))}
        </div>
      </section>

      <section className="place-source-search">
        <div className="source-section-heading">
          <div>
            <p className="eyebrow">{t(locale, "detail.sources")}</p>
            <h2 className="display-heading">{t(locale, "sources.search")}</h2>
          </div>
        </div>
        <label className="search-field">
          <Icon name="search" size={19} />
          <span className="sr-only">{t(locale, "sources.search")}</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t(locale, "sources.search")} />
        </label>
        {matches.length ? (
          <div className="source-result-list">
            {matches.map((place) => {
              const region = regionById.get(place.region);
              const records: { label: string; url?: string; note?: string | null }[] = [
                ...(place.sources || []).map((source) => ({ label: source.label || source.publisher || "Reference", url: source.url, note: source.note })),
                ...(place.coordSource ? [{ label: "Coordinate source", url: place.coordSource }] : []),
                ...(place.images || []).map((image) => ({ label: `${image.author || "Photo"} · ${image.license || image.sourceLabel || ""}`, url: image.sourceUrl, note: image.modification })),
              ].filter((record, index, all) => record.url && all.findIndex((other) => other.url === record.url) === index);
              return (
                <article className="source-result" key={place.id}>
                  <div>
                    <p className="eyebrow">{regionName(region, locale)}</p>
                    <h3>{place.name}</h3>
                  </div>
                  <div className="source-result__links">
                    {records.length ? records.map((record) => (
                      <a key={record.url} href={record.url} target="_blank" rel="noreferrer">
                        {record.label} <Icon name="arrow-up-right" size={14} />
                        {record.note ? <small>{record.note}</small> : null}
                      </a>
                    )) : <span>{locale === "vi" ? "Chưa có nguồn chi tiết được lưu cho địa danh này." : "No detailed reference is attached to this place."}</span>}
                  </div>
                  <span className="source-result__id">ID: {place.id}</span>
                </article>
              );
            })}
          </div>
        ) : query ? (
          <p className="source-search-empty">{t(locale, "discover.noResults")}</p>
        ) : null}
      </section>
    </main>
  );
}