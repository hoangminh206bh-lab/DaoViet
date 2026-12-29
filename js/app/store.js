// Dạo Việt — Reactive localStorage Store (Pure Vanilla ES Module, Zero Framework)
import { PLACES, currentId, placeById, regionIndex } from "./data.js";

const PREFIX = "daoviet.v2.";

function makeStore(key, initial, sanitize) {
  let state = initial;
  const load = () => {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        state = sanitize ? sanitize(parsed) : parsed;
      }
    } catch { /* fallback to initial */ }
  };
  load();
  const subs = new Set();
  const notify = () => subs.forEach((f) => { try { f(state); } catch { /* ignore */ } });
  /** Trả về false khi trình duyệt không cho lưu; lúc đó giá trị mới chỉ còn trong thẻ đang mở. */
  const set = (next) => {
    state = typeof next === "function" ? next(state) : next;
    let saved = true;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(state)); } catch { saved = false; }
    notify();
    return saved;
  };
  window.addEventListener("storage", (e) => {
    if (e.key === PREFIX + key && e.newValue !== null) {
      try {
        state = sanitize ? sanitize(JSON.parse(e.newValue)) : JSON.parse(e.newValue);
        notify();
      } catch { /* ignore */ }
    }
  });
  return {
    get: () => state,
    set,
    undo: (prev) => { state = prev; notify(); },
    reload: () => { load(); notify(); },
    subscribe: (fn) => { subs.add(fn); return () => subs.delete(fn); },
  };
}

const cleanIds = (v) =>
  Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x.length > 0).map(currentId))] : [];

export const favStore = makeStore("fav", [], cleanIds);
export const visitedStore = makeStore("visited", [], cleanIds);
/** Lựa chọn lần trước ở trang tính tiền Đà Lạt, viết giống phần đuôi của link */
export const tripStore = makeStore("dalat", "", (v) => (typeof v === "string" ? v : ""));

/** Thêm hoặc bỏ một địa danh. Không lưu được thì trả lại như cũ và báo, để khách không tưởng là đã lưu. */
export function toggleIn(store, id) {
  const prev = store.get();
  if (store.set(prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])) return;
  store.undo(prev);
  document.dispatchEvent(new CustomEvent("dv:nosave"));
}

// Language (vi, en, zh, ko, ja)
const LANG_IDS = ["vi", "en", "zh", "ko", "ja"];
const normalizeLang = (raw) => {
  const s = String(raw || "").trim().toLowerCase();
  if (!s) return "";
  if (s === "zh" || s.startsWith("zh-")) return "zh";
  return LANG_IDS.includes(s) ? s : "";
};
export const langParamValue = (l) => (l === "zh" ? "zh-Hans" : l);
const detectLang = () => {
  const n = (navigator.language || "en").toLowerCase();
  if (n.startsWith("zh")) return "zh";
  if (n.startsWith("ko")) return "ko";
  if (n.startsWith("ja")) return "ja";
  if (n.startsWith("vi")) return "vi";
  // Máy đặt tiếng Anh nhưng đang ở Việt Nam thì vẫn mở bằng tiếng Việt
  if (/^Asia\/(Ho_Chi_Minh|Saigon|Hanoi)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || "")) return "vi";
  return "en";
};
export const langStore = makeStore("lang", detectLang(), (v) => normalizeLang(v) || "vi");

// Liên kết từ trang cũ / trang quốc tế mang theo ?lang=
const urlLang = normalizeLang(new URLSearchParams(location.search).get("lang"));
if (urlLang) langStore.set(urlLang);

// Đồng bộ khóa ngôn ngữ với trang tĩnh lienhe-thanhcong.html (js/i18n.js đọc 'dao-viet.language'),
// cập nhật <html lang> và giữ đồng bộ tham số ?lang= trên URL khi khách đổi ngôn ngữ để F5 không bị quay về ngôn ngữ cũ.
export function syncLangUrl(l = langStore.get()) {
  try {
    const sp = new URLSearchParams(location.search);
    if (!sp.has("lang")) return;
    const nextVal = langParamValue(l);
    if (sp.get("lang") === nextVal) return;
    sp.set("lang", nextVal);
    history.replaceState(null, "", `${location.pathname}?${sp.toString()}${location.hash}`);
  } catch { /* ignore */ }
}

const syncLegacyLang = (l) => {
  try {
    const mapped = langParamValue(l);
    document.documentElement.lang = mapped;
    if (mapped === "vi") localStorage.removeItem("dao-viet.language");
    else localStorage.setItem("dao-viet.language", mapped);
  } catch { /* ignore */ }
  syncLangUrl(l);
};
syncLegacyLang(langStore.get());
langStore.subscribe(syncLegacyLang);

// Reduced motion user preference
export const motionStore = makeStore("reduceMotion", false, (v) => Boolean(v));
export const isReducedMotion = () =>
  motionStore.get() || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

// Trang trí theo mùa: khách chọn Noel, Tết hoặc tắt. Chưa chọn thì tháng 12 hiện Noel, từ 1/1 tới rằm tháng Giêng hiện Tết.
export const festStore = makeStore("fest", "auto", (v) => (["noel", "tet", "off"].includes(v) ? v : "auto"));
export const festNow = (now = new Date()) => {
  const pick = festStore.get();
  if (pick !== "auto") return pick;
  const m = now.getMonth() + 1;
  if (m === 12) return "noel";
  return m === 1 || (m === 2 && now.getDate() <= 20) ? "tet" : "off";
};

// Personalization preferences
export const prefStore = makeStore(
  "prefs",
  { month: new Date().getMonth() + 1, days: 4, pace: "slow", budget: "any", from: "", interests: [], touched: false },
  (v) => {
    const o = v && typeof v === "object" ? v : {};
    const budget = ["low", "mid", "high"].includes(o.budget) ? o.budget : "any";
    const pace = ["mid", "fast"].includes(o.pace) ? o.pace : "slow";
    return {
      month: Math.min(12, Math.max(1, Number(o.month) || 1)),
      days: Math.min(21, Math.max(1, Number(o.days) || 4)),
      pace,
      budget,
      from: typeof o.from === "string" ? o.from : "",
      interests: Array.isArray(o.interests) ? o.interests.filter((x) => typeof x === "string") : [],
      touched: Boolean(o.touched),
    };
  }
);

// Region panorama last viewed place
export const journeyPos = makeStore("journey", {}, (v) => (v && typeof v === "object" ? v : {}));

export function sortedByRegion(ids) {
  return [...ids].filter((i) => placeById(i)).sort((a, b) => regionIndex(placeById(a).r) - regionIndex(placeById(b).r));
}
