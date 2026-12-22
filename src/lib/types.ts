export type RegionId = "da-lat" | "vung-tau" | "ha-giang" | "phan-thiet";
export type InterestId =
  | "thien-nhien"
  | "chup-anh"
  | "yen-tinh"
  | "phieu-luu"
  | "van-hoa"
  | "am-thuc"
  | "vui-choi";

export type PlaceImage = {
  src: string;
  alt: string;
  caption: string;
  w: number | null;
  h: number | null;
  author: string | null;
  workTitle: string | null;
  sourceUrl: string | null;
  sourceLabel: string | null;
  license: string | null;
  licenseUrl: string | null;
  year: string | null;
};

export type PlaceSource = { label: string; publisher: string | null; url: string; note: string | null };

export type PlaceFull = {
  id: string;
  region: RegionId;
  name: string;
  tagline: string | null;
  groups: string[];
  interests: InterestId[];
  reason: string | null;
  intro: string;
  distinct: string | null;
  story: { title: string; text: string }[];
  experiences: string[];
  preparation: string[];
  safety: string[];
  facts: string[];
  duration: string | null;
  hours: { text: string; status?: string } | null;
  tickets: { label: string; text: string; status?: string }[];
  rules: string[];
  address: string | null;
  lat: number | null;
  lng: number | null;
  coordNote: string | null;
  coordStatus: string | null;
  mapsQuery: string;
  images: PlaceImage[];
  sources: PlaceSource[];
};

export type PlaceLite = {
  id: string;
  region: RegionId;
  name: string;
  tagline: string | null;
  groups: string[];
  interests: InterestId[];
  reason: string | null;
  lat: number | null;
  lng: number | null;
  mapsQuery: string;
  cov: number;
  img: { src: string; alt: string; w: number | null; h: number | null; author: string | null; license: string | null; url: string | null } | null;
};

export type Group = { id: string; name: string; description?: string };
