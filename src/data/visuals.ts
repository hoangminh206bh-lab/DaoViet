import type { Place, PlaceImage } from "../lib/data";

export type PhotoCredit = {
  src: string;
  mobileSrc?: string;
  alt: string;
  caption: string;
  author: string;
  sourceUrl: string;
  sourceLabel: string;
  license: string;
  licenseUrl: string;
};

const pexelsLicense = "https://www.pexels.com/license/";

export const regionPhotos: Record<string, PhotoCredit> = {
  "ha-giang": {
    src: "images/ha-giang.jpg",
    mobileSrc: "images/ha-giang-mobile.jpg",
    alt: "Toàn cảnh thung lũng Đồng Văn giữa những dãy núi xanh.",
    caption: "Ảnh phong cảnh thung lũng Đồng Văn, Hà Giang.",
    author: "Q. Hưng Phạm",
    sourceUrl: "https://www.pexels.com/photo/scenic-view-of-dong-van-valley-in-vietnam-39640885/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
  "ninh-binh": {
    src: "images/ninh-binh.jpg",
    mobileSrc: "images/ninh-binh-mobile.jpg",
    alt: "Một người đội nón nhìn xuống thung lũng và dòng sông Tràng An.",
    caption: "Góc nhìn xuống Tràng An, Ninh Bình.",
    author: "Braven Nguyen",
    sourceUrl: "https://www.pexels.com/photo/man-sitting-on-top-of-a-hill-looking-at-trang-an-ninh-binh-vietnam-13878582/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
  "hoi-an": {
    src: "images/hoi-an.jpg",
    mobileSrc: "images/hoi-an-mobile.jpg",
    alt: "Dòng sông và mái nhà Hội An lên đèn khi trời tối.",
    caption: "Phố ven sông Hội An vào buổi tối.",
    author: "Vietnam Hidden Light",
    sourceUrl: "https://www.pexels.com/photo/aerial-view-of-lantern-lit-river-in-h-i-an-at-night-33501206/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
  "phu-yen": {
    src: "images/phu-yen.jpg",
    mobileSrc: "images/phu-yen-mobile.jpg",
    alt: "Những cột đá bazan hình lục giác ở Gành Đá Đĩa nhìn ra biển.",
    caption: "Gành Đá Đĩa, Phú Yên.",
    author: "Haneul Trac",
    sourceUrl: "https://www.pexels.com/photo/ganh-da-dia-coastal-view-in-phu-yen-vietnam-32008135/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
  "mui-ne": {
    src: "images/mui-ne.jpg",
    mobileSrc: "images/mui-ne-mobile.jpg",
    alt: "Những triền cát rộng ở Mũi Né dưới ánh nắng.",
    caption: "Cồn cát ở Mũi Né, Bình Thuận.",
    author: "Ngoc Nguyen",
    sourceUrl: "https://www.pexels.com/photo/exploring-the-stunning-sand-dunes-of-mui-ne-37854027/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
  "da-lat": {
    src: "images/da-lat.webp",
    mobileSrc: "images/da-lat.webp",
    alt: "Rừng thông Đà Lạt phủ sương sớm.",
    caption: "Phong cảnh rừng thông tại thành phố Đà Lạt.",
    author: "Nguyên Đoàn",
    sourceUrl: "https://www.pexels.com/photo/misty-pine-forest-in-da-l-t-vietnam-31013295/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
  "vung-tau": {
    src: "images/vung-tau.webp",
    mobileSrc: "images/vung-tau.webp",
    alt: "Hoàng hôn trên mặt biển Vũng Tàu.",
    caption: "Mặt biển Vũng Tàu lúc hoàng hôn.",
    author: "Duy Quang",
    sourceUrl: "https://www.pexels.com/photo/sunset-over-the-ocean-in-vung-tau-vietnam-35372427/",
    sourceLabel: "Pexels",
    license: "Pexels License",
    licenseUrl: pexelsLicense,
  },
};

const exactPlacePhotos: Record<string, PhotoCredit> = {
  "trang-an": regionPhotos["ninh-binh"],
  "pho-co-hoi-an": regionPhotos["hoi-an"],
  "ganh-da-dia": regionPhotos["phu-yen"],
};

export function commonsImageUrl(workTitle: string, width = 1400): string {
  return `https://commons.wikimedia.org/wiki/Special:Redirect/file/${encodeURIComponent(workTitle)}?width=${width}`;
}

export function photoFromRecord(image: PlaceImage | undefined): PhotoCredit | null {
  if (!image?.workTitle || image.sourceLabel !== "Wikimedia Commons") return null;
  return {
    src: commonsImageUrl(image.workTitle),
    alt: image.alt || image.caption || image.workTitle,
    caption: image.caption || image.alt || image.workTitle,
    author: image.author || "Wikimedia Commons contributor",
    sourceUrl: image.sourceUrl || "https://commons.wikimedia.org/",
    sourceLabel: image.sourceLabel,
    license: image.license || "Xem trang nguồn",
    licenseUrl: image.licenseUrl || image.sourceUrl || "https://commons.wikimedia.org/",
  };
}

export function photoForPlace(place: Place): PhotoCredit | null {
  const exact = exactPlacePhotos[place.id];
  if (exact) return exact;
  const commons = place.images?.find((image) => image.sourceLabel === "Wikimedia Commons" && image.workTitle);
  return photoFromRecord(commons);
}

export function photoForRegion(regionId: string, places: Place[]): PhotoCredit | null {
  const regionPhoto = regionPhotos[regionId];
  if (regionPhoto) return regionPhoto;
  for (const place of places) {
    const photo = photoForPlace(place);
    if (photo) return photo;
  }
  return null;
}