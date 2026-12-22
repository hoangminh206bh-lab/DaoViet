import { useState, type FormEvent } from "react";
import type { Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { Icon } from "./Icon";
import { HeroSection } from "./HeroSection";
import { JourneySection } from "./JourneySection";
import { Reveal } from "./Reveal";

type Props = {
  locale: Locale;
  activeRegionId: string;
  onRegionChange: (id: string) => void;
  favoriteIds: string[];
  selectedIds: string[];
  onFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onOpenPlace: (id: string) => void;
  onDiscover: (query?: string) => void;
  onPlanner: () => void;
};

export function HomePage({ locale, activeRegionId, onRegionChange, favoriteIds, selectedIds, onFavorite, onSelect, onOpenPlace, onDiscover, onPlanner }: Props) {
  const [query, setQuery] = useState("");

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onDiscover(query.trim());
  };

  const startJourney = () => document.getElementById("journey")?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main id="main-content" className="home-page page-transition">
      <HeroSection locale={locale} onStart={startJourney} onDiscover={() => onDiscover("")} />

      <Reveal className="home-statement page-wrap">
        <div className="home-statement__label">
          <span className="eyebrow">{t(locale, "home.introKicker")}</span>
          <span className="statement-mark" aria-hidden="true">01</span>
        </div>
        <div className="home-statement__copy">
          <h2 className="display-heading">{t(locale, "home.introTitle")}</h2>
          <p>{t(locale, "home.introBody")}</p>
        </div>
      </Reveal>

      <JourneySection
        locale={locale}
        currentRegionId={activeRegionId}
        onRegionChange={onRegionChange}
        favoriteIds={favoriteIds}
        selectedIds={selectedIds}
        onFavorite={onFavorite}
        onSelect={onSelect}
        onOpenPlace={onOpenPlace}
      />

      <Reveal className="home-discovery page-wrap">
        <div className="home-discovery__heading">
          <p className="eyebrow">{t(locale, "home.searchKicker")}</p>
          <h2 className="display-heading">{t(locale, "home.searchTitle")}</h2>
          <p>{t(locale, "home.searchBody")}</p>
        </div>
        <form className="home-search" onSubmit={submitSearch}>
          <label className="search-field">
            <Icon name="search" size={20} />
            <span className="sr-only">{t(locale, "discover.search")}</span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t(locale, "home.searchPlaceholder")} />
          </label>
          <button className="button button--dark" type="submit">{t(locale, "home.searchButton")} <Icon name="arrow-right" size={18} /></button>
          <button className="home-search__filters" type="button" onClick={() => onDiscover("")}>{t(locale, "discover.interests")} · {t(locale, "discover.month")} · {t(locale, "discover.pace")}</button>
        </form>
      </Reveal>

      <Reveal className="home-plan-callout">
        <div className="home-plan-callout__inner page-wrap">
          <div>
            <p className="eyebrow">Dạo Việt · {selectedIds.length} {locale === "vi" ? "điểm đang chọn" : "selected places"}</p>
            <h2 className="display-heading">{t(locale, "home.planTitle")}</h2>
            <p>{t(locale, "home.planBody")}</p>
          </div>
          <button className="button button--light" onClick={onPlanner}>{t(locale, "home.planButton")} <Icon name="arrow-right" size={18} /></button>
        </div>
      </Reveal>
    </main>
  );
}