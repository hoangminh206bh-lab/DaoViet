// Dạo Việt — Data loader, i18n & domain utilities (Pure Vanilla ES Module)
import { DICT } from "./dict.js";

export const LANGS = [
  { id: "vi", label: "VI", native: "Tiếng Việt" },
  { id: "en", label: "EN", native: "English" },
  { id: "zh", label: "中文", native: "中文（简体）" },
  { id: "ko", label: "한국어", native: "한국어" },
  { id: "ja", label: "日本語", native: "日本語" },
];

export const MACROS = [
  { id: "bac", key: "macro.bac" },
  { id: "trung", key: "macro.trung" },
  { id: "nam", key: "macro.nam" },
];

export const INTERESTS = [
  "thien-nhien", "chup-anh", "yen-tinh", "phieu-luu", "van-hoa", "am-thuc", "vui-choi", "nghi-duong",
  "bien-dao", "ve-dem", "dia-phuong", "kien-truc", "lang-man", "di-bo-nhe", "trong-nha", "gia-dinh",
];

export let PLACES = [];
export let REGIONS = [];
export let LEGACY_GROUPS = {};
export let REGIONS_EN = {};

let pMap = new Map();
let rMap = new Map();
let initPromise = null;

export function loadCoreData() {
  if (!initPromise) {
    initPromise = Promise.all([
      fetch("./data/index.json").then((r) => { if (!r.ok) throw new Error("index.json " + r.status); return r.json(); }),
      fetch("./data/regions.json").then((r) => { if (!r.ok) throw new Error("regions.json " + r.status); return r.json(); }),
      fetch("./data/legacy-groups.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch("./data/regions-en.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
    ]).then(([places, regions, lg, regEn]) => {
      PLACES = places;
      REGIONS = regions;
      LEGACY_GROUPS = lg || {};
      REGIONS_EN = regEn || {};
      pMap = new Map(PLACES.map((p) => [p.id, p]));
      rMap = new Map(REGIONS.map((r) => [r.id, r]));
      return { PLACES, REGIONS, LEGACY_GROUPS, REGIONS_EN };
    });
  }
  return initPromise;
}

export const placeById = (id) => pMap.get(id);
export const regionById = (id) => rMap.get(id);
export const placesOfRegion = (rid) => PLACES.filter((p) => p.r === rid);
export const regionIndex = (rid) => REGIONS.findIndex((r) => r.id === rid);

export const asset = (p) => `./img/${p}`;
export const thumb = (id) => asset(`t/${id}.webp`);
export const hero = (id) => asset(`h/${id}.webp`);
export const regionHero = (r) => (r && r.hero ? hero(r.hero) : null);

export function groupName(rid, gid) {
  const r = rMap.get(rid);
  const g = r?.groups?.find((x) => x.id === gid);
  if (g) return g.name;
  const lg = LEGACY_GROUPS[rid]?.find((x) => x.id === gid);
  return lg?.name ?? "";
}

const LANG_IDX = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };
const nmKey = (l) => (l === "zh" ? "zh-Hans" : l);

export function tFor(lang, key, vars) {
  const row = DICT[key];
  let s = row ? (row[LANG_IDX[lang] ?? 0] || row[0]) : key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, String(v));
    }
  }
  return s;
}

export function monthName(m, lang) {
  const loc = { vi: "vi-VN", en: "en-US", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[lang] || "vi-VN";
  if (lang === "vi") return `Tháng ${m}`;
  return new Intl.DateTimeFormat(loc, { month: "short" }).format(new Date(2026, m - 1, 1));
}

export function placeName(p, lang) {
  return (lang !== "vi" && p?.nm && p.nm[nmKey(lang)]) || p?.n || "";
}

export function regionName(r, lang) {
  if (!r) return "";
  if (lang === "vi") return r.name;
  const i = { en: 0, zh: 1, ko: 2, ja: 3 }[lang];
  return (r.nm && r.nm[i]) || r.name;
}

export const regionTagline = (r, lang) => (!r ? "" : (lang === "vi" ? r.tagline : r.en || r.tagline));

export const regionEn = (r) => (r && REGIONS_EN[r.id]) || null;

export function regionBest(r, lang) {
  if (!r) return "";
  if (lang === "vi") return r.best || "";
  if (lang === "en" && REGIONS_EN[r.id]?.best) return REGIONS_EN[r.id].best;
  const ms = Array.isArray(r.bestM) ? [...new Set(r.bestM)].sort((a, b) => a - b) : [];
  if (!ms.length) return r.best || "";
  const ranges = [];
  let start = ms[0], prev = ms[0];
  for (let i = 1; i < ms.length; i++) {
    if (ms[i] === prev + 1) { prev = ms[i]; }
    else { ranges.push([start, prev]); start = prev = ms[i]; }
  }
  ranges.push([start, prev]);
  // Merge year-wrap range (e.g. [1,3] + [11,12] -> [11,3])
  if (ranges.length > 1 && ranges[0][0] === 1 && ranges[ranges.length - 1][1] === 12) {
    const first = ranges.shift();
    const last = ranges.pop();
    ranges.unshift([last[0], first[1]]);
  }
  const sep = lang === "en" ? " & " : " / ";
  return ranges.map(([a, b]) => (a === b ? monthName(a, lang) : `${monthName(a, lang)} – ${monthName(b, lang)}`)).join(sep);
}

function tidySnippet(s) {
  if (!s) return "";
  if (s.length === 150 && !/[.!?…]$/.test(s)) {
    return s.replace(/\s+\S*$/, "").replace(/[,;:\-–—\s]+$/, "") + "…";
  }
  return s;
}

export function placeShort(p, lang) {
  if (!p) return "";
  return lang === "vi" ? tidySnippet(p.s) : (p.se || tidySnippet(p.s));
}

export const shortIsOriginal = (p, lang) => lang !== "vi" && !p?.se;

export function tx(text, full, lang) {
  if (!text) return "";
  if (lang === "vi" || !full?.trMap) return text;
  return full.trMap[nmKey(lang)]?.[text] ?? text;
}

export function hasTranslation(full, lang) {
  if (lang === "vi") return true;
  const map = full?.trMap?.[nmKey(lang)];
  if (!map) return false;
  return full.intro ? Boolean(map[full.intro]) : Object.keys(map).length > 0;
}

export function haversineKm(a, b) {
  const R = 6371, d = Math.PI / 180;
  const dLat = (b[0] - a[0]) * d, dLng = (b[1] - a[1]) * d;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * d) * Math.cos(b[0] * d) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

export const hasCoords = (p) => p && typeof p.lat === "number" && typeof p.lng === "number";

export const norm = (s) =>
  String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();

const placeCache = new Map();
export function loadPlace(id) {
  let p = placeCache.get(id);
  if (!p) {
    p = fetch(`./data/places/${encodeURIComponent(id)}.json`).then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
    p.catch(() => placeCache.delete(id));
    placeCache.set(id, p);
  }
  return p;
}

let creditsPromise = null;
export function loadCredits() {
  if (!creditsPromise) {
    creditsPromise = fetch("./data/credits.json").then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    });
    creditsPromise.catch(() => { creditsPromise = null; });
  }
  return creditsPromise;
}

export const fmtMoney = (n, lang) =>
  new Intl.NumberFormat({ vi: "vi-VN", en: "en-US", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[lang] || "vi-VN").format(Math.round(n)) + " ₫";

export const mapsUrl = (lat, lng) => `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=15/${lat}/${lng}`;
export const googleMapsUrl = (lat, lng) => `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;

export const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
