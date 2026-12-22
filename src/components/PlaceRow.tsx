import type { Locale, Place } from "../lib/data";
import { placeInLocale, regionById, regionName } from "../lib/data";
import { t } from "../lib/i18n";
import { photoForPlace } from "../data/visuals";
import { ImageWithCredit } from "./ImageWithCredit";
import { Icon } from "./Icon";

type Props = {
  place: Place;
  locale: Locale;
  favorite: boolean;
  selected: boolean;
  onFavorite: (id: string) => void;
  onSelect: (id: string) => void;
  onOpen: (id: string) => void;
};

export function PlaceRow({ place, locale, favorite, selected, onFavorite, onSelect, onOpen }: Props) {
  const localized = placeInLocale(place, locale);
  const region = regionById.get(place.region);
  const photo = photoForPlace(place);

  return (
    <article className="place-row">
      <button className="place-row__photo" onClick={() => onOpen(place.id)} aria-label={`${t(locale, "common.readStory")}: ${localized.name}`}>
        <ImageWithCredit photo={photo} locale={locale} />
      </button>
      <div className="place-row__copy">
        <div className="place-row__meta">
          <span>{regionName(region, locale)}</span>
          {place.hours ? <span>{place.hours} {locale === "vi" ? "giờ tham khảo" : "h suggested"}</span> : null}
        </div>
        <button className="place-row__title" onClick={() => onOpen(place.id)}>{localized.name}</button>
        <p>{localized.tagline || localized.reason || localized.intro}</p>
        <div className="place-row__actions">
          <button className={`text-action ${selected ? "is-selected" : ""}`} onClick={() => onSelect(place.id)} aria-pressed={selected}>
            <Icon name={selected ? "check" : "plus"} size={17} />
            {selected ? t(locale, "common.added") : t(locale, "common.addToSelection")}
          </button>
          <button className={`icon-action ${favorite ? "is-favorite" : ""}`} onClick={() => onFavorite(place.id)} aria-label={favorite ? t(locale, "common.removeFavorite") : t(locale, "common.addFavorite")} aria-pressed={favorite}>
            <Icon name="heart" size={19} />
          </button>
          <button className="text-action text-action--read" onClick={() => onOpen(place.id)}>
            {t(locale, "common.readStory")} <Icon name="arrow-up-right" size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}