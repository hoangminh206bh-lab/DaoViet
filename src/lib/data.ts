import placesSource from "../data/places.json";
import regionsSource from "../data/regions.json";
import englishContent from "../data/i18n/en.json";
import japaneseContent from "../data/i18n/ja.json";
import koreanContent from "../data/i18n/ko.json";
import chineseContent from "../data/i18n/zh-Hans.json";

export type Locale = "vi" | "en" | "zh-Hans" | "ko" | "ja";

export type Source = {
  label?: string;
  publisher?: string;
  url?: string;
  note?: string | null;
};

export type PlaceImage = {
  file?: string;
  src?: string;
  alt?: string;
  caption?: string;
  author?: string;
  workTitle?: string;
  sourceUrl?: string;
  sourceLabel?: string;
  license?: string;
  licenseUrl?: string;
  modification?: string;
};

export type Place = {
  id: string;
  region: string;
  name: string;
  kind?: "legacy" | "new";
  groups?: string[];
  interests?: string[];
  tagline?: string;
  reason?: string;
  intro?: string;
  experiences?: string[];
  prep?: string[];
  safety?: string[];
  facts?: string[];
  sections?: { title: string; text: string }[];
  hours?: number | null;
  months?: number[] | null;
  walk?: number | null;
  tags?: string[];
  coord?: { lat: number; lng: number; type?: string; note?: string } | null;
  coordSource?: string | null;
  images?: PlaceImage[];
  sources?: Source[];
  mapsQuery?: string;
};

export type Region = {
  id: string;
  n: string;
  en?: string;
  adm?: string;
  tag?: string;
  tagEn?: string;
  intro?: string;
  best?: string;
  dur?: string;
  tr?: string;
  food?: string;
  tips?: string[];
  pal?: string[];
  motion?: string;
  groups?: { id: string; name: string }[];
  coverPlace?: string;
};

const contentByLocale: Partial<Record<Locale, Record<string, string>>> = {
  en: englishContent,
  ja: japaneseContent,
  ko: koreanContent,
  "zh-Hans": chineseContent,
};

export const places = Object.values(placesSource as Record<string, Place>);
export const regions = regionsSource as Region[];
export const regionById = new Map(regions.map((region) => [region.id, region]));
export const placeById = new Map(places.map((place) => [place.id, place]));

export function placeInLocale(place: Place, locale: Locale): Place {
  const dictionary = contentByLocale[locale];
  if (locale === "vi" || !dictionary || place.kind !== "legacy") return place;

  const translate = (value?: string) => (value ? dictionary[value] ?? value : value);
  return {
    ...place,
    name: translate(place.name) ?? place.name,
    tagline: translate(place.tagline),
    reason: translate(place.reason),
    intro: translate(place.intro),
    experiences: place.experiences?.map((value) => translate(value) ?? value),
    prep: place.prep?.map((value) => translate(value) ?? value),
    safety: place.safety?.map((value) => translate(value) ?? value),
    facts: place.facts?.map((value) => translate(value) ?? value),
    sections: place.sections?.map((section) => ({
      title: translate(section.title) ?? section.title,
      text: translate(section.text) ?? section.text,
    })),
  };
}

export function regionName(region: Region | undefined, locale: Locale): string {
  if (!region) return "Việt Nam";
  if (locale === "en" && region.en) return region.en;
  return contentByLocale[locale]?.[region.n] ?? region.n;
}

export function foldText(value: string): string {
  return value
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .trim();
}

export function regionPlaces(regionId: string): Place[] {
  return places.filter((place) => place.region === regionId);
}

export function formatCoordinate(place: Place): string | null {
  if (!place.coord) return null;
  return `${place.coord.lat.toFixed(5)}, ${place.coord.lng.toFixed(5)}`;
}
