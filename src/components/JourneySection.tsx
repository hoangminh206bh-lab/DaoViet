import { useEffect, useMemo, useRef, useState } from "react";
import { photoForRegion, type PhotoCredit } from "../data/visuals";
import { placeInLocale, regionById, regionName, regionPlaces, regions, type Locale, type Place, type Region } from "../lib/data";
import { t } from "../lib/i18n";
import { Icon } from "./Icon";
import { ImageWithCredit } from "./ImageWithCredit";

const journeyOrder = [
  "ha-giang", "ninh-binh", "ha-long", "cao-bang", "sa-pa", "moc-chau", "mai-chau", "mu-cang-chai", "cat-ba", "ha-noi",
  "hue", "da-nang", "hoi-an", "phong-nha", "quy-nhon", "phu-yen", "nha-trang", "ly-son", "da-lat", "buon-ma-thuot",
  "mui-ne", "phan-thiet", "vung-tau", "ho-chi-minh", "ben-tre", "can-tho", "chau-doc", "phu-quoc", "con-dao", "tay-ninh", "dong-nai",
];

function sortedJourneyRegions(): Region[] {
  const byId = new Map(regions.map((region) => [region.id, region]));
  const ordered = journeyOrder.map((id) => byId.get(id)).filter((region): region is Region => Boolean(region));
  return [...ordered, ...regions.filter((region) => !journeyOrder.includes(region.id))];
}

function samplePlaces(regionId: string): Place[] {
  const all = regionPlaces(regionId);
  const coverId = regionById.get(regionId)?.coverPlace;
  const sorted = coverId ? [...all].sort((a, b) => Number(b.id === coverId) - Number(a.id === coverId)) : all;
  return sorted.slice(0, 3);
}

type Props = {
  locale: Locale;
  currentRegionId: string;
  onRegionChange: (id: string) => void;
  favoriteIds: string[];
  selectedIds: string[];
  onFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onOpenPlace: (id: string) => void;
};

export function JourneySection({ locale, currentRegionId, onRegionChange, favoriteIds, selectedIds, onFavorite, onSelect, onOpenPlace }: Props) {
  const orderedRegions = useMemo(sortedJourneyRegions, []);
  const initialIndex = Math.max(0, orderedRegions.findIndex((region) => region.id === currentRegionId));
  const [shownPhoto, setShownPhoto] = useState<PhotoCredit | null>(() => photoForRegion(currentRegionId, regionPlaces(currentRegionId)));
  const [previousPhoto, setPreviousPhoto] = useState<PhotoCredit | null>(null);
  const [failedPhoto, setFailedPhoto] = useState<PhotoCredit | null>(null);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const requestId = useRef(0);
  const pendingIndex = useRef(initialIndex);
  const touchStart = useRef<number | null>(null);
  const currentIndex = Math.max(0, orderedRegions.findIndex((region) => region.id === currentRegionId));
  const currentRegion = orderedRegions[currentIndex];
  const featuredPlaces = useMemo(() => samplePlaces(currentRegion.id), [currentRegion.id]);
  const sectionStyle = {
    "--scene-paper": currentRegion.pal?.[0] || "#e4e8de",
    "--scene-ink": currentRegion.pal?.[1] || "#18302b",
    "--scene-accent": currentRegion.pal?.[2] || "#b37b4d",
  } as React.CSSProperties;

  useEffect(() => {
    pendingIndex.current = currentIndex;
  }, [currentIndex]);

  function chooseRegion(nextIndex: number) {
    const clampedIndex = Math.max(0, Math.min(orderedRegions.length - 1, nextIndex));
    const nextRegion = orderedRegions[clampedIndex];
    if (!nextRegion || nextRegion.id === currentRegion.id || pending) return;
    const nextPhoto = photoForRegion(nextRegion.id, regionPlaces(nextRegion.id));
    pendingIndex.current = clampedIndex;
    const request = ++requestId.current;
    setPending(true);

    const commit = (availablePhoto: PhotoCredit | null) => {
      if (request !== requestId.current) return;
      setPreviousPhoto(availablePhoto ? shownPhoto : null);
      setShownPhoto(availablePhoto);
      setFailedPhoto(availablePhoto ? null : nextPhoto);
      setPhotoFailed(!availablePhoto);
      onRegionChange(nextRegion.id);
      setPending(false);
      setRevealing(true);
      window.setTimeout(() => {
        if (request !== requestId.current) return;
        setPreviousPhoto(null);
        setRevealing(false);
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 950);
    };

    if (!nextPhoto) {
      commit(null);
      return;
    }

    const mobile = window.matchMedia("(max-width: 767px)").matches;
    const image = new Image();
    image.onload = () => commit(nextPhoto);
    image.onerror = () => commit(null);
    image.src = mobile ? nextPhoto.mobileSrc || nextPhoto.src : nextPhoto.src;
  }

  function stepRegion(delta: number) {
    chooseRegion(pendingIndex.current + delta);
  }

  function handleKeyboard(event: React.KeyboardEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("button, select, input, textarea, a")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      stepRegion(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepRegion(-1);
    }
  }

  return (
    <section id="journey" className="journey-section" aria-labelledby="journey-title">
      <div className="section-intro section-intro--journey">
        <div>
          <p className="eyebrow">{t(locale, "home.journeyKicker")}</p>
          <h2 id="journey-title" className="display-heading">{t(locale, "home.journeyTitle")}</h2>
        </div>
        <p className="section-intro__copy">{t(locale, "home.journeyBody")}</p>
      </div>

      <div
        className={`journey-scene ${currentRegion.motion ? `motion-${currentRegion.motion}` : ""}`}
        style={sectionStyle}
        role="region"
        aria-label={`${t(locale, "journey.regionLabel")}: ${regionName(currentRegion, locale)}`}
        tabIndex={0}
        onKeyDown={handleKeyboard}
        onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }}
        onTouchEnd={(event) => {
          if (touchStart.current === null) return;
          const delta = event.changedTouches[0]?.clientX - touchStart.current;
          if (Math.abs(delta) > 54) stepRegion(delta < 0 ? 1 : -1);
          touchStart.current = null;
        }}
      >
        {previousPhoto ? (
          <img className="journey-scene__image journey-scene__image--previous" src={previousPhoto.src} alt="" aria-hidden="true" />
        ) : null}
        {shownPhoto && !photoFailed ? (
          <picture className={`journey-scene__picture ${revealing ? "is-revealing" : ""}`} key={shownPhoto.src}>
            {shownPhoto.mobileSrc ? <source media="(max-width: 767px)" srcSet={shownPhoto.mobileSrc} /> : null}
            <img className="journey-scene__image" src={shownPhoto.src} alt={shownPhoto.alt} fetchPriority="high" decoding="async" />
          </picture>
        ) : (
          <div className="journey-scene__landscape-fallback" aria-label={t(locale, "common.noPhoto")} role="img">
            <span>{t(locale, photoFailed ? "common.photoUnavailable" : "common.noPhoto")}</span>
            {photoFailed && failedPhoto ? <a href={failedPhoto.sourceUrl} target="_blank" rel="noreferrer">{t(locale, "common.openSource")}</a> : null}
          </div>
        )}
        <div className="journey-scene__shade" />

        <div className="journey-scene__topline">
          <span>{t(locale, "journey.counter", { current: currentIndex + 1, total: orderedRegions.length })}</span>
          <span className="journey-scene__live" aria-live="polite">{pending ? t(locale, "common.loading") : regionName(currentRegion, locale)}</span>
        </div>

        <div className="journey-scene__copy">
          <p className="journey-scene__kicker">{t(locale, "journey.regionLabel")}</p>
          <h3>{regionName(currentRegion, locale)}</h3>
          <p>{locale === "en" ? currentRegion.tagEn || currentRegion.tag : currentRegion.tag}</p>
          <button className="journey-scene__info-button" onClick={() => setInfoOpen((open) => !open)} aria-expanded={infoOpen}>
            {infoOpen ? t(locale, "journey.closeInfo") : t(locale, "journey.openInfo")}
            <Icon name={infoOpen ? "minus" : "arrow-right"} size={18} />
          </button>
        </div>

        <div className="journey-scene__controls" aria-label={t(locale, "journey.regionLabel")}>
          <button className="scene-arrow" onClick={() => stepRegion(-1)} disabled={currentIndex === 0 || pending} aria-label={t(locale, "common.previous")}>
            <Icon name="arrow-left" size={21} />
          </button>
          <label className="chapter-select-wrap">
            <span className="sr-only">{t(locale, "journey.regionLabel")}</span>
            <select value={currentRegion.id} onChange={(event) => chooseRegion(orderedRegions.findIndex((region) => region.id === event.target.value))} disabled={pending}>
              {orderedRegions.map((region) => <option key={region.id} value={region.id}>{regionName(region, locale)}</option>)}
            </select>
            <Icon name="chevron-down" size={17} />
          </label>
          <button className="scene-arrow" onClick={() => stepRegion(1)} disabled={currentIndex === orderedRegions.length - 1 || pending} aria-label={t(locale, "common.next")}>
            <Icon name="arrow-right" size={21} />
          </button>
        </div>
      </div>

      {infoOpen ? (
        <div className="journey-notes" style={sectionStyle}>
          <div className="journey-notes__story">
            <p className="eyebrow">{regionName(currentRegion, locale)}</p>
            <p>{currentRegion.intro || currentRegion.tag}</p>
            {currentRegion.best ? <p className="journey-notes__season"><strong>{locale === "vi" ? "Mùa gợi ý" : "Season"}</strong>{currentRegion.best}</p> : null}
            {shownPhoto ? <ImageWithCredit photo={shownPhoto} locale={locale} showCaption /> : null}
          </div>
          <div className="journey-notes__places">
            <div className="journey-notes__heading">
              <h4>{t(locale, "journey.placesInRegion")}</h4>
              <span>{t(locale, "journey.regionCount", { count: regionPlaces(currentRegion.id).length })}</span>
            </div>
            {featuredPlaces.map((place) => {
              const localized = placeInLocale(place, locale);
              const favorite = favoriteIds.includes(place.id);
              const selected = selectedIds.includes(place.id);
              return (
                <article className="journey-place" key={place.id}>
                  <div>
                    <button className="journey-place__name" onClick={() => onOpenPlace(place.id)}>{localized.name}</button>
                    <p>{localized.tagline || localized.reason}</p>
                  </div>
                  <div className="journey-place__actions">
                    <button className={`icon-action ${favorite ? "is-favorite" : ""}`} onClick={() => onFavorite(place.id)} aria-label={favorite ? t(locale, "common.removeFavorite") : t(locale, "common.addFavorite")} aria-pressed={favorite}>
                      <Icon name="heart" size={18} />
                    </button>
                    <button className={`icon-action ${selected ? "is-selected" : ""}`} onClick={() => onSelect(place.id)} aria-label={selected ? t(locale, "common.removeFromSelection") : t(locale, "common.addToSelection")} aria-pressed={selected}>
                      <Icon name={selected ? "check" : "plus"} size={18} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : null}
    </section>
  );
}