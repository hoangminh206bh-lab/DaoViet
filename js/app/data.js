// Dạo Việt — Data loader, i18n & domain utilities (Pure Vanilla ES Module)
import { GROUP_NAMES } from "./group-names.js";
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
  { id: "tay", key: "macro.tay" },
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

/**
 * Đợi tới khi giao diện thật sự có tác dụng. Safari chạy module trước lúc đó, và còn chờ cả phông chữ Google
 * rồi mới áp dụng CSS, nên ở lần mở đầu tiên bản đồ đo ra khung cao 0 và nằm lệch chỗ.
 */
async function cssReady() {
  const on = () => getComputedStyle(document.documentElement).getPropertyValue("--paper").trim();
  const until = performance.now() + 6000;
  while (!on() && performance.now() < until) await new Promise((next) => setTimeout(next, 25));
}

export function loadCoreData() {
  if (!initPromise) {
    initPromise = Promise.all([
      fetch("./data/index.json").then((r) => { if (!r.ok) throw new Error("index.json " + r.status); return r.json(); }),
      fetch("./data/regions.json").then((r) => { if (!r.ok) throw new Error("regions.json " + r.status); return r.json(); }),
      fetch("./data/legacy-groups.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      fetch("./data/regions-en.json").then((r) => (r.ok ? r.json() : {})).catch(() => ({})),
      import("./store.js").then((m) => loadTexts(m.langStore.get())),
      cssReady(),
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

/** Địa danh đã gộp: mã cũ dẫn về trang mới, để link cũ và danh sách khách đã lưu không bị mất. */
const MERGED_IDS = { "doi-hong-mui-ne": "doi-cat-bay" };
export const currentId = (id) => MERGED_IDS[id] ?? id;
export const placeById = (id) => pMap.get(currentId(id));
export const regionById = (id) => rMap.get(id);
export const placesOfRegion = (rid) => PLACES.filter((p) => p.r === rid);
export const regionIndex = (rid) => REGIONS.findIndex((r) => r.id === rid);

export const asset = (p) => `./img/${p}`;
export const thumb = (id) => asset(`t/${id}.webp`);
export const hero = (id) => asset(`h/${id}.webp`);
export const regionHero = (r) => (r && r.hero ? hero(r.hero) : null);

/* Vị trí ngang của điểm nhấn trong ảnh (0 = mép trái, 1 = mép phải), để khung hẹp trên điện thoại không cắt mất. */
const PHOTO_FOCUS = { "lang-hoa-van-thanh": .85, "puppy-farm": .39, "thac-voi": .9, "thien-vien-van-hanh": .32, "samten-hills": .29, "lang-cu-lan": .6, "thac-pongour": .42, "ky-co": .74, "cho-da-lat": .47,
  "ho-hoan-kiem": .47, "xuanhuong": .45, "doi-che-moc-chau-1": .7, "dong-phong-nha": .42, "chua-tran-quoc": .37, "lang-gom-thanh-ha": .6, "tam-coc-bich-dong": .58, "lamvien": .33, "ban-lac": .3, "hon-mun": .58, "chua-bai-dinh": .58, "toan-canh-phan-thiet": .46, "vuon-quoc-gia-cat-ba": .56, "thap-ba-ponagar": .62,
  "chua-thien-mu": .37, "hang-son-doong": .6, "cho-ben-thanh": .7, "bai-bien-co-thach": .7, "co-do-hoa-lu": .4, "nha-tho-nui-nha-trang": .38, "vuon-quoc-gia-con-dao": .44, "vuon-quoc-gia-cat-tien": .45, "mui-ne": .62,
  "deo-hai-van": .17, "ho-thang-hen": .57, "bao-tang-tra-long-dinh": .69,
  "ganh-da-dia": .3, "thac-dray-nur": .33, "nui-ba-den": .46, "ruong-bac-thang-mu-cang-chai": .6, "hai-dang-ke-ga": .66, "landmark-81": .66,
  "con-phung": .34, "bai-sao": .42, "hon-bay-canh": .62, "cong-to-vo": .41, "lang-chai-cai-beo": .58,
  "yen-tu": .34, "dinh": .36,
  "hang-toi": .57, "dia-dao-cu-chi": .4, "lang-nghe-keo-dua": .55, "ghenh-rang-tien-sa": .7, "bao-tang-cham": .52,
  "bao-tang-the-gioi-ca-phe": .49, "bao-tang-dak-lak": .45, "nha-tho-da-phat-diem": .6, "dinh-cau-cho-dem": .56, "ho-tri-an": .12, "vien-hai-duong-hoc": .58, "chua-tay-an": .3, "cho-noi-phong-dien": .38, "con-tan-phong": .42, "ho-than-tho": .78, "vuon-quoc-gia-phu-quoc": .38,
  "lang-co": .36, "lang-rau-tra-que": .36, "ban-pom-coong": .36, "ho-may-park": .57, "hon-chong": .44, "hon-rom": 0.08, "cu-lao-cham": 0.12, "aqua-adventure": 0.34
};
/** Ảnh đứng: điểm nhấn theo chiều dọc (0 = mép trên) để khung ngang không cắt mất phần chính. Không ghi thì giữ mức chung. */
const PHOTO_FOCUS_Y = { "lang-hoa-van-thanh": .43, "puppy-farm": .35, "thien-vien-van-hanh": .3, "thac-voi": .8, "samten-hills": .72, "ky-co": 1, "cho-da-lat": .4, "caudat": 1, "bien-my-khe": 1, "nhathotho": .17, "cho-xom-luoi": 1, "hai-dang-vung-tau": .02, "cot-moc-km0-ha-giang": .05, "thap-doi-quy-nhon": .1, "thap-banh-it": .1, "my-son": .15, "chua-long-son": .1,
  "lang-bac": 0, "thap-nhan": .1, "thap-po-sah-inu": .06, "lang-khai-dinh": .06, "cau-rong": .92, "bai-sau": .8, "bai-truoc": .7,
  "lang-gom-thanh-ha": .3, "eo-gio": .46, "nui-sam": .45, "la-pan-tan": .42, "dao-ly-son": .5,
  "nha-tho-lon-ha-noi": .3, "lang-chai-mui-ne": .78, "langbiang": .66, "ga": .56, "cot-co-lung-cu": .34, "hon-ba": .64, "deo-khau-pha": .56, "hoang-thanh-thang-long": .36, "ghenh-rang-tien-sa": .04,
  "nha-tho-da-phat-diem": 0, "bao-tang-dak-lak": .8, "ho-tri-an": .9, "ho-than-tho": .1, "vien-hai-duong-hoc": 0, "vuon-quoc-gia-phu-quoc": .55, "dinh-cau-cho-dem": .7, "thich-ca-phat-dai": .3, "nha-tho-con-ga": 0.5, "nha-tho-tan-dinh": 0.62
};
export const photoFocusY = (src) => PHOTO_FOCUS_Y[/\/([a-z0-9-]+)\.webp$/.exec(src || "")?.[1]] ?? null;
export const photoFocus = (src) => PHOTO_FOCUS[/\/([a-z0-9-]+)\.webp$/.exec(src || "")?.[1]] ?? .5;
/** Cùng điểm nhấn đó cho ảnh object-fit: cover không lia (thẻ vùng, ảnh nền nhỏ). */
export const focusStyle = (src) => `object-position:${Math.round(photoFocus(src) * 100)}% 50%;`;

/** Tên nhóm theo ngôn ngữ; không có bản dịch thì trả về chuỗi rỗng để nơi gọi dùng tên vùng. */
export function groupName(rid, gid, lang = "vi") {
  const r = rMap.get(rid);
  const name = r?.groups?.find((x) => x.id === gid)?.name
    ?? LEGACY_GROUPS[rid]?.find((x) => x.id === gid)?.name ?? "";
  if (lang === "vi" || !name) return name;
  return GROUP_NAMES[name]?.[LANG_IDX[lang] - 1] ?? "";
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

export function monthName(m, lang, full = false) {
  const loc = { vi: "vi-VN", en: "en-US", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[lang] || "vi-VN";
  if (lang === "vi") return `Tháng ${m}`;
  return new Intl.DateTimeFormat(loc, { month: full ? "long" : "short" }).format(new Date(2026, m - 1, 1));
}

// Ngày thứ di (0-based) tính từ ngày khởi hành "YYYY-MM-DD"; trả "" nếu chưa chọn ngày
export function tripDate(start, di, lang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(start || "");
  if (!m) return "";
  const loc = { vi: "vi-VN", en: "en-GB", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[lang] || "vi-VN";
  return new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "numeric" })
    .format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + di));
}

export function placeName(p, lang) {
  return (lang !== "vi" && (p?.nm?.[nmKey(lang)] || trText(p?.n, lang))) || p?.n || "";
}

export function regionName(r, lang) {
  if (!r) return "";
  if (lang === "vi") return r.name;
  const i = { en: 0, zh: 1, ko: 2, ja: 3 }[lang];
  return (r.nm && r.nm[i]) || r.name;
}

export const regionTagline = (r, lang) => (!r ? "" : (lang === "vi" ? r.tagline : trText(r.tagline, lang) || r.en || r.tagline));

export const regionEn = (r) => (r && REGIONS_EN[r.id]) || null;

/* Bản dịch tiếng Trung, Hàn, Nhật nằm trong dich-zh.js, dich-ko.js, dich-ja.js; chỉ tải khi khách chọn thứ tiếng đó. */
const texts = {};
export async function loadTexts(lang) {
  if (texts[lang] || !["zh", "ko", "ja"].includes(lang)) return;
  texts[lang] = await import(`./dich-${lang}.js`).then((m) => m.default).catch(() => ({}));
  hayCache.clear();
}
const trText = (s, lang) => texts[lang]?.[s] || "";

export function regionText(r, lang) {
  if (lang === "en") return regionEn(r);
  if (!r || !trText(r.intro, lang)) return null;
  const tr = (s) => trText(s, lang) || s;
  return {
    intro: tr(r.intro), best: tr(r.best), bestNote: tr(r.bestNote), transport: tr(r.transport), food: tr(r.food),
    why: (r.why || []).map(tr), tips: (r.tips || []).map(tr),
  };
}

export function regionBest(r, lang) {
  if (!r) return "";
  if (lang === "vi") return r.best || "";
  if (lang === "en" && REGIONS_EN[r.id]?.best) return REGIONS_EN[r.id].best;
  if (r.best && trText(r.best, lang)) return trText(r.best, lang);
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

/** Đoạn tóm tắt bị cắt dở thì lùi về câu trọn vẹn cuối cùng; không có câu nào đủ dài thì giữ nguyên dấu ba chấm. */
function wholeSentences(s) {
  if (!s || /[.!?。！？]["”’」』)）]?$/.test(s)) return s;
  const cuts = [...s.matchAll(/[.!?](?=\s)|[。！？]/g)];
  const end = cuts.length ? cuts.at(-1).index + 1 : 0;
  if (end >= (/[。！？]/.test(s) ? 16 : 45)) return s.slice(0, end);
  return s.endsWith("…") ? s : `${s}…`;
}

export function placeShort(p, lang) {
  if (!p) return "";
  const s = tidySnippet(p.s);
  return wholeSentences(lang === "vi" ? s : trText(s, lang) || p.se || s);
}

export const shortIsOriginal = (p, lang) => {
  if (lang === "vi" || !p) return false;
  if (lang === "en") return !p.se;
  return !trText(tidySnippet(p.s), lang) && !p.se;
};

export function tx(text, full, lang) {
  if (!text) return "";
  if (lang === "vi") return text;
  return full?.trMap?.[nmKey(lang)]?.[text] ?? (trText(text, lang) || text);
}

export function hasTranslation(full, lang) {
  if (lang === "vi") return true;
  if (full?.intro && trText(full.intro, lang)) return true;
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
  String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().replace(/\s+/g, " ").trim();

// Tên gọi khác của vùng mà khách hay gõ
const REGION_ALIASES = {
  "tp-ho-chi-minh": "hcm tphcm hcmc sg saigon ho chi minh city",
  "ha-noi": "hn hanoi",
  "da-nang": "dn danang",
  "buon-ma-thuot": "bmt",
  "phan-thiet": "binh thuan",
  "mui-ne": "phan thiet binh thuan",
};
const words = (s) => norm(s).replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
const hayCache = new Map();
function placeHay(p, lang) {
  const key = `${lang}:${p.id}`;
  let h = hayCache.get(key);
  if (!h) {
    const r = rMap.get(p.r);
    const name = words(`${p.n} ${placeName(p, lang)} ${(p.aka || []).join(" ")}`);
    const region = words(`${r?.name || ""} ${regionName(r, lang)} ${regionName(r, "en")} ${REGION_ALIASES[p.r] || ""}`);
    const all = ` ${name} ${region} ${words(`${p.s} ${placeShort(p, lang)}`)}`;
    h = { name, region, all, tight: `${name} ${region}`.replaceAll(" ", "") };
    hayCache.set(key, h);
  }
  return h;
}

/**
 * Mức khớp của một địa danh với từ khóa: 0 = không khớp, số càng lớn càng sát.
 * Không phân biệt dấu, thứ tự từ hay cách viết liền ("sapa", "saigon").
 */
export function matchPlace(p, query, lang) {
  const q = words(query);
  if (!q) return 1;
  const h = placeHay(p, lang);
  const tight = q.replaceAll(" ", "");
  if (h.name.includes(q)) return 5;
  if (h.region.includes(q)) return 4;
  if (tight.length >= 4 && h.tight.includes(tight)) return 3;
  if (h.all.includes(q)) return 2;
  return q.split(" ").every((w) => h.all.includes(` ${w}`) || (w.length >= 4 && h.tight.includes(w))) ? 1 : 0;
}

/**
 * Mức khớp thấp nhất còn giữ lại. Từ khóa đã trúng tên nơi hay tên vùng ("hoi an") thì bỏ những nơi chỉ có từng chữ rời
 * nằm rải rác trong câu tả.
 */
const floorCache = new Map();
export function matchFloor(query, lang) {
  const key = `${lang}:${words(query)}`;
  if (!floorCache.has(key)) floorCache.set(key, PLACES.some((p) => matchPlace(p, query, lang) >= 3) ? 2 : 1);
  return floorCache.get(key);
}

/** Vùng có tên (hoặc tên gọi khác) khớp từ khóa. */
export function matchRegion(r, query, lang) {
  const q = words(query);
  if (!q) return false;
  const hay = words(`${r.name} ${regionName(r, lang)} ${regionName(r, "en")} ${REGION_ALIASES[r.id] || ""}`);
  const tight = q.replaceAll(" ", "");
  return ` ${hay}`.includes(` ${q}`) || (tight.length >= 4 && hay.replaceAll(" ", "").includes(tight));
}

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

// Chỉ đường qua các điểm trong một ngày; nơi chưa có tọa độ thì tìm theo tên
export function googleMapsDirUrl(places) {
  const pts = places.slice(0, 11).map((p) => (hasCoords(p) ? `${p.lat},${p.lng}` : `${p.n}, ${rMap.get(p.r)?.name || ""}, Việt Nam`));
  if (!pts.length) return "";
  const u = new URL("https://www.google.com/maps/dir/?api=1&travelmode=driving");
  if (pts.length > 1) u.searchParams.set("origin", pts[0]);
  u.searchParams.set("destination", pts[pts.length - 1]);
  if (pts.length > 2) u.searchParams.set("waypoints", pts.slice(1, -1).join("|"));
  return u.href;
}

export const dayRange = ([a, b]) => (a === b ? String(a) : `${a}–${b}`);

export const esc = (s) =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const LEGAL_RE = /^(?!gồm|đã gồm|incl|含|包含|포함|含み|含む)(?=.*(?:Nghị quyết|NQ-HĐND|Resolution|Trung tâm|Center|Centre|Conservation|thông báo|BQL|Ban Quản lý|Hội trường|Department|\btheo |official|công bố|No\.|decision|决议|管理委员会|保护中心|人民议会|결의|관리위원회|보존센터|인민의회|決議|管理委員会|保存センター|人民評議会))/i;

/** Tách giá vé thành phần khách cần đọc và phần căn cứ (nghị quyết, nơi công bố) để in nhỏ. */
export function ticketParts(tk, full, lang) {
  let text = tx(tk.text, full, lang);
  let basis = "";
  text = text.replace(/\s*[(（]([^()（）]{10,})[)）]/g, (all, inner) => {
    const [src, ...rest] = inner.split(/[;；]\s*/);
    if (basis || !LEGAL_RE.test(src) || /\d[.,]000/.test(src)) return all;
    basis = src;
    const isFull = all.includes("（");
    return rest.length ? (isFull ? `（${rest.join("；")}）` : ` (${rest.join("; ")})`) : "";
  }).trim();
  const amount = tk.amount && !tk.unverified ? fmtMoney(tk.amount, lang) : "";
  const shown = amount && text.replace(/\D+/g, " ").split(" ").join("").includes(String(tk.amount));
  return { amount: shown ? "" : amount, text, basis: basis.charAt(0).toUpperCase() + basis.slice(1) };
}
