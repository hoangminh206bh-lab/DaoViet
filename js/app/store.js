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
  const set = (next) => {
    state = typeof next === "function" ? next(state) : next;
    try { localStorage.setItem(PREFIX + key, JSON.stringify(state)); } catch { /* quota */ }
    notify();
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
    reload: () => { load(); notify(); },
    subscribe: (fn) => { subs.add(fn); return () => subs.delete(fn); },
  };
}

const cleanIds = (v) =>
  Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === "string" && x.length > 0).map(currentId))] : [];

export const favStore = makeStore("fav", [], cleanIds);
export const basketStore = makeStore("basket", [], cleanIds);
export const visitedStore = makeStore("visited", [], cleanIds);

export const toggleIn = (store, id) =>
  store.set((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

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
  { month: new Date().getMonth() + 1, days: 4, pace: "slow", budget: "any", interests: [], touched: false },
  (v) => {
    const o = v && typeof v === "object" ? v : {};
    const budget = ["low", "mid", "high"].includes(o.budget) ? o.budget : "any";
    const pace = ["mid", "fast"].includes(o.pace) ? o.pace : "slow";
    return {
      month: Math.min(12, Math.max(1, Number(o.month) || 1)),
      days: Math.min(21, Math.max(1, Number(o.days) || 4)),
      pace,
      budget,
      interests: Array.isArray(o.interests) ? o.interests.filter((x) => typeof x === "string") : [],
      touched: Boolean(o.touched),
    };
  }
);

// Region panorama last viewed place
export const journeyPos = makeStore("journey", {}, (v) => (v && typeof v === "object" ? v : {}));

// Trip planner
const uid = () => Math.random().toString(36).slice(2, 9);
export const newId = uid;
export const newDay = (items = []) => ({ id: uid(), items, note: "", lodging: 0, food: 0, transport: 0, other: 0 });
const num = (x) => (typeof x === "number" && Number.isFinite(x) && x >= 0 ? x : 0);

export const planStore = makeStore(
  "plan",
  { days: [newDay()], people: 2, pace: 3, start: "", placeNotes: {} },
  (v) => {
    const o = v && typeof v === "object" ? v : {};
    const seen = new Set();
    const days = (Array.isArray(o.days) ? o.days : []).map((d) => ({
      id: typeof d?.id === "string" ? d.id : uid(),
      items: cleanIds(d?.items).filter((x) => (seen.has(x) ? false : (seen.add(x), true))),
      note: typeof d?.note === "string" ? d.note : "",
      lodging: num(d?.lodging),
      food: num(d?.food),
      transport: num(d?.transport),
      other: num(d?.other),
    }));
    return {
      days: days.length ? days : [newDay()],
      people: Math.max(1, Math.round(num(o.people)) || 2),
      pace: Math.min(8, Math.max(1, Math.round(num(o.pace)) || 3)),
      start: typeof o.start === "string" ? o.start : "",
      placeNotes: o.placeNotes && typeof o.placeNotes === "object" ? o.placeNotes : {},
    };
  }
);

export const plannedIds = (plan) => new Set((plan?.days || []).flatMap((d) => d.items));

export function importToPlan(ids) {
  const cur = planStore.get();
  const have = plannedIds(cur);
  const fresh = ids.filter((id) => placeById(id) && !have.has(id));
  const skipped = ids.length - fresh.length;
  if (!fresh.length) return { added: 0, skipped };

  const sorted = [...fresh].sort((a, b) => {
    const pa = placeById(a), pb = placeById(b);
    const ra = regionIndex(pa.r), rb = regionIndex(pb.r);
    return ra - rb || (pb.lat ?? 0) - (pa.lat ?? 0);
  });

  const days = cur.days.map((d) => ({ ...d, items: [...d.items] }));
  for (const id of sorted) {
    let target = days.find(
      (d) => d.items.length < cur.pace && (d.items.length === 0 || placeById(d.items[d.items.length - 1])?.r === placeById(id)?.r)
    );
    if (!target) target = days.find((d) => d.items.length < cur.pace && d.items.length === 0);
    if (!target) {
      target = newDay();
      days.push(target);
    }
    target.items.push(id);
  }
  planStore.set({ ...cur, days });
  return { added: fresh.length, skipped };
}

// Các trang 3D và trang chi tiết cũ (đã gỡ) từng lưu lựa chọn ở khóa riêng, dạng "dalat:ga".
// Lấy ra một lần rồi xóa khóa cũ để điểm đã gỡ không quay lại.
const LEGACY_QUEUE_KEY = "dao-viet.trip-queue.v1";
export const legacyKeyToId = (key) => String(key || "").trim().split(":").pop();
export function takeLegacyQueue() {
  if (!PLACES.length) return [];
  try {
    const raw = localStorage.getItem(LEGACY_QUEUE_KEY);
    if (!raw) return [];
    localStorage.removeItem(LEGACY_QUEUE_KEY);
    const items = JSON.parse(raw)?.items;
    return cleanIds(Array.isArray(items) ? items.map(legacyKeyToId) : []).filter((id) => placeById(id));
  } catch { return []; }
}

// Saved multiple trips
export const savedTripsStore = makeStore("savedTrips", [], (v) =>
  Array.isArray(v)
    ? v.filter((t) => t && typeof t.id === "string" && typeof t.name === "string" && t.plan && Array.isArray(t.plan.days))
    : []
);

// Travel Journal
export const journalStore = makeStore("journal", [], (v) =>
  Array.isArray(v)
    ? v.filter((e) => e && typeof e.id === "string" && typeof e.text === "string")
        .map((e) => ({ id: e.id, date: String(e.date || ""), place: String(e.place || ""), title: String(e.title || ""), text: e.text }))
    : []
);

export function sortedByRegion(ids) {
  return [...ids].filter((i) => placeById(i)).sort((a, b) => regionIndex(placeById(a).r) - regionIndex(placeById(b).r));
}
