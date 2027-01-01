// Dạo Việt — Phần tính của hệ thống booking & lập lịch trình cá nhân hóa.
// Đọc/ghi trạng thái URL, tính số ngày/đêm, chính sách giá trẻ em theo từng dịch vụ, cộng tiền minh bạch, xếp lịch nhiều ngày.
// Thiết kế nhận cấu hình điểm đến (mặc định DALAT_CONFIG) để dễ nhân rộng sang các vùng khác.
import { placeById, placeName } from "./data.js";
import { arrange, fitIn, km, legRange } from "./xep-ngay.js";
import {
  AIRPORT, BASE, BUS, CARS, CHILD_AGES, CHILD_HEIGHTS, DALAT_CONFIG, EXTRA_DAY_MEALS,
  EXTRAS, FOODS, HOLIDAYS, ORIGINS, PACES, PARKING, PLACES, PRESETS, RIDES, STAY_AREAS, STAYS, WHEN,
} from "./gia-da-lat.js";

const H = (h, m = 0) => h * 60 + m;
export const MODES = {
  dem: { name: "Xe đêm" },
  sang: { name: "Xe sáng" },
  rieng: { name: "Xe nhà" },
  bay: { name: "Máy bay" },
  san: { name: "Đang ở Đà Lạt" },
};
/** Giờ tới, giờ rời Đà Lạt khách chọn được (phút) */
export const ARRIVE = [H(6), H(8), H(10), H(12), H(14), H(16), H(18)];
export const LEAVE = [H(10), H(12, 45), H(14), H(16), H(18), H(21)];
export const CHECKIN_HOURS = [H(12), H(13), H(14), H(15)];
export const CHECKOUT_HOURS = [H(10), H(11), H(12), H(13)];

export const DEFAULT_CHILD = { h: "h100_120", a: "a6_11" };
/* Mức "1m2 – dưới 1m4" cũ nay tách đôi ở mốc 1m32; link và bản nháp cũ lấy nửa cao hơn để không báo thiếu tiền */
const heightKey = (h) => (h === "h120_140" ? "h132_140" : hasOwn(CHILD_HEIGHTS, h) ? h : DEFAULT_CHILD.h);

export const MAX_ADULTS = 12;
export const MAX_CHILDREN = 8;
export const MAX_GUESTS = MAX_ADULTS + MAX_CHILDREN;
export const MAX_ROOMS = MAX_GUESTS;
export const MAX_ROOM_CAP = MAX_GUESTS;

export const DEFAULTS = {
  g: "cuoi", gm: 0, ngay: "", ngayve: "", n: 2, k: 0, be: [],
  x: "dem", tu: "hcm", tuten: "", den: 0, di: 0, vd: 0, ve: 0,
  d: "may", c: 4,
  o: "larita", oten: "", okhu: "trung-tam", oph: 0, osuc: 0, ci: 0, co: 0, gp: 0,
  nd: "vua",
  p: ["xuanhuong", "lamvien", "nhathotho", "cap-treo-da-lat", "truclam", "chodem", "langbiang", "linhphuoc"],
  m: [], t: ["radar"], xep: "", them: {}, sua: {}, dong: {}, ns: 0, yc: "",
};
export const freshState = () => structuredClone(DEFAULTS);

/** Các khóa riêng tư chỉ lưu cục bộ trên máy người dùng, KHÔNG đưa vào liên kết chia sẻ công khai */
export const PRIVATE_KEYS = new Set(["yc"]);
export const MAX_NIGHTS = 4;
export const MAX_DAYS = MAX_NIGHTS + 1;

/** Kiểm tra thuộc tính sở hữu thực sự (chống lỗi prototype như constructor, __proto__, toString) */
export const hasOwn = (obj, key) => Boolean(obj) && typeof key === "string" && Object.prototype.hasOwnProperty.call(obj, key);

/* ---------- Link: chỉ ghi những gì khác mặc định và không chứa thông tin riêng tư ---------- */
const clamp = (v, lo, hi, or) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : or);
export const MONEY_MAX = 1e8;
const EXTRA_KEYS = ["xang", "trua", "xe", "taxi", "veno", "cafe", "phong", "gui"];
const GROUP_KEYS = ["way", "bed", "ride", "ticket", "eat"];
const ROW_KEY_RE = /^[a-z0-9-]+$/;
const BLOCKED_KEYS = new Set(["constructor", "__proto__", "prototype", "toString", "valueOf"]);
const ISO_RE = /^\d{4}-\d\d-\d\d$/;

/** Xác thực ngày lịch thực tế theo UTC (loại bỏ 31/02, 29/02 năm không nhuận, 31/04, tháng 13...) */
export function isValidIsoDate(iso) {
  if (typeof iso !== "string" || !ISO_RE.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const shiftIsoDate = (iso, daysDelta) => {
  if (!isValidIsoDate(iso)) return "";
  return new Date(Date.parse(iso) + daysDelta * 864e5).toISOString().slice(0, 10);
};

export function syncKids(st) {
  const list = Array.isArray(st.be) ? st.be : [];
  const next = [];
  for (let i = 0; i < st.k; i++) {
    const cur = list[i] || {};
    next.push({
      h: heightKey(cur.h),
      a: hasOwn(CHILD_AGES, cur.a) ? cur.a : DEFAULT_CHILD.a,
    });
  }
  st.be = next;
  return next;
}
export const childProfiles = (st) => syncKids({ k: st.k, be: st.be });

function parseKids(raw, count) {
  const parts = (raw || "").split(".").filter(Boolean);
  const out = [];
  for (let i = 0; i < count; i++) {
    const [h, a] = (parts[i] || "").split(":");
    out.push({
      h: heightKey(h),
      a: hasOwn(CHILD_AGES, a) ? a : DEFAULT_CHILD.a,
    });
  }
  return out;
}
const flatKids = (arr) => (arr || []).map((x) => `${x.h}:${x.a}`).join(".");

/** Xác thực & khử trùng lặp địa danh trong tham số xep trên URL */
export function sanitizeXep(raw, selectedIds, cfg = DALAT_CONFIG) {
  if (!raw || !/^[01]:[a-z0-9._-]*$/.test(raw)) return "";
  const [flag, text = ""] = raw.split(":");
  const allowed = new Set((selectedIds || []).filter((id) => hasOwn(cfg.places, id) && !cfg.places[id].night));
  if (allowed.has("cap-treo-da-lat") && allowed.has("truclam")) allowed.delete("truclam");
  const seen = new Set();
  let totalKept = 0;
  const cleanedSlots = text.split("_").map((slotStr) => {
    const ids = slotStr.split(".").filter((id) => {
      if (!id || !allowed.has(id) || seen.has(id)) return false;
      seen.add(id);
      totalKept++;
      return true;
    });
    return ids.join(".");
  });
  return totalKept ? `${flag}:${cleanedSlots.join("_")}` : "";
}

/** Trạng thái loại ngày: tự động theo lịch thực tế hay khách chủ động ghi đè thủ công */
export function effectiveDayType(st, cfg = DALAT_CONFIG) {
  if (!isValidIsoDate(st.ngay)) {
    return { g: hasOwn(cfg.when, st.g) ? st.g : "cuoi", autoG: null, autoWhy: "", isOverride: false, mode: "manual_no_date" };
  }
  const rn = rawNights(st);
  const safeEnd = st.ngayve && isValidIsoDate(st.ngayve) && rn !== null && rn >= 0 && rn <= MAX_NIGHTS ? st.ngayve : "";
  const auto = kindOf(st.ngay, safeEnd, cfg);
  const curG = hasOwn(cfg.when, st.g) ? st.g : auto.g;
  const isOverride = Boolean(st.gm) && curG !== auto.g;
  return {
    g: isOverride ? curG : auto.g,
    autoG: auto.g,
    autoWhy: auto.why,
    isOverride,
    mode: isOverride ? "manual_override" : "auto_from_dates",
  };
}

export function fromQuery(q, cfg = DALAT_CONFIG) {
  const st = freshState();
  const num = (key, lo, hi) => { if (q.has(key)) st[key] = clamp(parseInt(q.get(key), 10), lo, hi, st[key]); };
  const one = (key, all) => { const hit = all.find((v) => String(v) === q.get(key)); if (hit !== undefined) st[key] = hit; };
  const many = (key, ok) => { if (q.has(key)) st[key] = q.get(key).split(".").filter((id, i, all) => ok(id) && all.indexOf(id) === i); };
  const money = (key, all) => {
    (q.get(key) || "").split(".").forEach((x) => {
      const [k, v] = x.split(":");
      if (all.includes(k) && Number(v) > 0) st[key][k] = clamp(Number(v), 0, MONEY_MAX, 0);
    });
  };
  num("n", 1, MAX_ADULTS); num("k", 0, MAX_CHILDREN); num("oph", 0, MAX_ROOMS); num("osuc", 0, MAX_ROOM_CAP);
  num("gm", 0, 1);
  ["vd", "ve", "gp", "ns"].forEach((key) => num(key, 0, MONEY_MAX));
  one("g", Object.keys(cfg.when));
  one("x", Object.keys(MODES));
  one("tu", Object.keys(cfg.origins));
  one("o", [...Object.keys(cfg.stays), "khac"]);
  one("okhu", Object.keys(cfg.stayAreas));
  one("d", Object.keys(cfg.rides));
  one("c", Object.keys(cfg.cars).map(Number));
  one("nd", Object.keys(cfg.paces));
  one("den", ARRIVE); one("di", LEAVE);
  if (!asksArrival(st)) st.den = 0; // link cũ có giờ tới của xe đêm, xe sáng, xe nhà thì bỏ qua
  one("ci", CHECKIN_HOURS); one("co", CHECKOUT_HOURS);
  many("p", (id) => hasOwn(cfg.places, id));
  many("t", (id) => hasOwn(cfg.extras, id));
  many("m", (id) => st.p.includes(id));
  money("them", EXTRA_KEYS);
  money("sua", GROUP_KEYS);
  (q.get("dong") || "").split(".").forEach((x) => {
    const [k, v] = x.split(":");
    if (k && ROW_KEY_RE.test(k) && !BLOCKED_KEYS.has(k) && Number(v) > 0) st.dong[k] = clamp(Number(v), 0, MONEY_MAX, 0);
  });
  if (isValidIsoDate(q.get("ngay"))) st.ngay = q.get("ngay");
  if (isValidIsoDate(q.get("ngayve"))) st.ngayve = q.get("ngayve");
  if (q.has("tuten")) st.tuten = String(q.get("tuten")).trim().slice(0, 60);
  if (q.has("oten")) st.oten = String(q.get("oten")).trim().slice(0, 80);
  // Đồng bộ loại ngày theo ngày thực tế trừ khi khách chủ động gắn cờ ghi đè thủ công (gm=1)
  if (st.ngay) {
    const dt = effectiveDayType(st, cfg);
    st.g = dt.g;
    st.gm = dt.isOverride ? 1 : 0;
  } else {
    st.gm = 0;
  }
  // KHÔNG đọc yc từ URL để tránh rò rỉ yêu cầu riêng tư/thông tin cá nhân qua liên kết chia sẻ
  st.xep = sanitizeXep(q.get("xep"), st.p, cfg);
  st.be = parseKids(q.get("be"), st.k);
  return st;
}

const flat = (key, v) => {
  if (key === "be") return flatKids(v);
  if (Array.isArray(v)) return v.join(".");
  if (typeof v === "object" && v !== null) return Object.entries(v).filter(([, n]) => n).map(([k, n]) => `${k}:${n}`).join(".");
  return String(v);
};

export function toQuery(st, q = new URLSearchParams(), cfg = DALAT_CONFIG) {
  syncKids(st);
  const dt = effectiveDayType(st, cfg);
  const snapshot = { ...st, g: dt.g, gm: dt.isOverride ? 1 : 0 };
  for (const key of Object.keys(DEFAULTS)) {
    if (PRIVATE_KEYS.has(key)) { q.delete(key); continue; }
    const val = flat(key, snapshot[key]), def = flat(key, DEFAULTS[key]);
    if (key === "g" || val !== def) q.set(key, val); else q.delete(key);
  }
  q.delete("s"); // lựa chọn cũ "vào phòng sớm", nay là lời nhắc trong lịch
  return q;
}
export const hasChoices = (q) => Object.keys(DEFAULTS).some((key) => !PRIVATE_KEYS.has(key) && q.has(key));

/* ---------- Ngày đi, số ngày/đêm & xác thực thời gian chuyến đi ---------- */
const DAY = 864e5;
const WEEK = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

/** Số đêm thô theo 2 ô ngày (null nếu chưa chọn đủ cả ngày đi và ngày về hợp lệ; KHÔNG cắt ngầm) */
export function rawNights(st) {
  if (!isValidIsoDate(st.ngay) || !isValidIsoDate(st.ngayve)) return null;
  return Math.round((Date.parse(st.ngayve) - Date.parse(st.ngay)) / DAY);
}

/** Ngày kết thúc tối đa hợp lệ (5 ngày 4 đêm) tính từ ngày khởi hành */
export function maxEndDate(ngay) {
  return shiftIsoDate(ngay, MAX_NIGHTS);
}

/** Số đêm của chuyến đi. Mặc định 1 đêm (2 ngày 1 đêm) nếu chưa chọn ngày về. Không cắt ngầm nếu vượt ngưỡng. */
export function tripNights(st) {
  const rn = rawNights(st);
  if (rn === null) return 1;
  return rn;
}
export const tripDays = (st) => tripNights(st) + 1;
export const tripSpanLabel = (st) => {
  if (!st.ngay && st.ngayve) return "Chưa có ngày khởi hành";
  if ((st.ngay && !isValidIsoDate(st.ngay)) || (st.ngayve && !isValidIsoDate(st.ngayve))) return "Ngày chưa hợp lệ";
  const days = tripDays(st), nights = tripNights(st);
  if (nights < 0) return "Khoảng ngày chưa hợp lệ";
  return nights ? `${days} ngày ${nights} đêm` : "1 ngày (đi về trong ngày)";
};

/** Tên ngày thứ i của chuyến: "Thứ Bảy 2/1" */
export function dateName(st, i = 0) {
  if (!isValidIsoDate(st.ngay)) return "";
  const d = new Date(Date.parse(st.ngay) + i * DAY);
  return `${WEEK[d.getUTCDay()]} ${d.getUTCDate()}/${d.getUTCMonth() + 1}`;
}

/** Chỉ hỏi giờ tới khi khách biết trước (giờ bay, hoặc đang ở Đà Lạt). Xe đêm, xe sáng, xe nhà thì ước tính rồi nhắc trong lịch. */
export const asksArrival = (st) => st.x === "bay" || st.x === "san";

/** Còn thiếu ngày nào: phải đủ cả hai mới lưu được hồ sơ chuyến đi */
export const missingDates = (st) => [!isValidIsoDate(st.ngay) && "ngày tới", !isValidIsoDate(st.ngayve) && "ngày rời"].filter(Boolean);

/** Ngày lên xe, lên máy bay hai chiều. Xe đêm phải đi từ tối hôm trước ngày tới. */
export function travelDays(st, cfg = DALAT_CONFIG) {
  if (missingDates(st).length || rawNights(st) < 0 || st.x === "san") return { go: null, back: null };
  const night = st.x === "dem" ? -1 : 0, last = tripNights(st), leave = hours(st, cfg).leave;
  const time = leave >= H(18) ? "tối" : leave >= H(12) ? "chiều" : "sáng";
  return {
    go: st.x !== "bay" && cfg.origins[st.tu]?.overDay ? null : { iso: shiftIsoDate(st.ngay, night), text: `${st.x === "dem" ? "tối " : st.x === "bay" ? "" : "sáng "}${dateName(st, night)}` },
    back: { iso: st.ngayve, text: `${time} ${dateName(st, last)}` },
  };
}

/** Toàn bộ khoảng ngày của chuyến rơi vào loại ngày nào: có dính ngày lễ thì tính lễ, dính T7/CN thì tính cuối tuần */
export function kindOf(ngay, ngayve = "", cfg = DALAT_CONFIG) {
  if (!isValidIsoDate(ngay)) return { g: "cuoi", why: "" };
  const raw = isValidIsoDate(ngayve) ? Math.round((Date.parse(ngayve) - Date.parse(ngay)) / DAY) : 1;
  const nights = clamp(raw, 0, MAX_NIGHTS, 1);
  const days = Array.from({ length: nights + 1 }, (_, i) => new Date(Date.parse(ngay) + i * DAY));
  const holiday = cfg.holidays.find(([a, b]) => days.some((d) => { const iso = d.toISOString().slice(0, 10); return iso >= a && iso <= b; }));
  if (holiday) return { g: "le", why: holiday[2] };
  return { g: days.some((d) => d.getUTCDay() % 6 === 0) ? "cuoi" : "thuong", why: "" };
}

/** Xác thực toàn bộ thời gian chuyến đi trước khi tạo lịch trình & hồ sơ */
export function validateTrip(st, cfg = DALAT_CONFIG) {
  const errors = [];

  if (st.ngay && !isValidIsoDate(st.ngay)) {
    errors.push({
      code: "date_invalid",
      field: "ngay",
      text: `Ngày khởi hành "${st.ngay}" không tồn tại trên lịch thực tế. Hãy chọn lại ngày hợp lệ.`,
      fix: { text: "Xóa ngày khởi hành sai", change: { ngay: "", gm: 0, xep: "" } },
    });
  }
  if (st.ngayve && !isValidIsoDate(st.ngayve)) {
    errors.push({
      code: "date_invalid",
      field: "ngayve",
      text: `Ngày kết thúc "${st.ngayve}" không tồn tại trên lịch thực tế. Hãy chọn lại ngày hợp lệ.`,
      fix: { text: "Xóa ngày kết thúc sai", change: { ngayve: "", xep: "" } },
    });
  }
  if (errors.length) return { ok: false, errors };

  if (!st.ngay && st.ngayve) {
    const suggestedStart = shiftIsoDate(st.ngayve, -1);
    errors.push({
      code: "date_missing_start",
      field: "ngay",
      text: `Bạn đã chọn ngày kết thúc (${st.ngayve}) nhưng chưa chọn ngày khởi hành. Hãy bổ sung ngày khởi hành để tính đúng số đêm và loại ngày.`,
      fix: suggestedStart ? { text: `Đặt ngày khởi hành ${suggestedStart} (2N1Đ)`, change: { ngay: suggestedStart, gm: 0, xep: "" } } : null,
    });
    return { ok: false, errors };
  }

  const rn = rawNights(st);

  if (rn !== null && rn < 0) {
    errors.push({
      code: "date_order",
      field: "ngayve",
      text: `Ngày kết thúc (${st.ngayve}) đang sớm hơn ngày khởi hành (${st.ngay}). Hãy chọn ngày kết thúc từ ${st.ngay} trở đi.`,
      fix: { text: "Đặt lại đi về trong ngày", change: { ngayve: st.ngay, gm: 0, xep: "" } },
    });
  } else if (rn !== null && rn > MAX_NIGHTS) {
    const capDate = maxEndDate(st.ngay);
    errors.push({
      code: "date_max",
      field: "ngayve",
      text: `Công cụ hiện hỗ trợ tối đa ${MAX_DAYS} ngày ${MAX_NIGHTS} đêm (tối đa tới ${capDate}). Khoảng ${st.ngay} → ${st.ngayve} là ${rn + 1} ngày ${rn} đêm nên chưa tự cắt ngắn để tránh sai lệch hồ sơ.`,
      fix: { text: `Đặt lại ${MAX_DAYS} ngày ${MAX_NIGHTS} đêm (đến ${capDate})`, change: { ngayve: capDate, gm: 0, xep: "" } },
    });
  }

  // Kiểm tra giờ đến / giờ rời với chuyến đi về trong ngày (0 đêm)
  if (rn === 0) {
    const hrs = hours(st, cfg);
    const nextIso = shiftIsoDate(st.ngay, 1);
    if (hrs.leave <= hrs.arrive) {
      errors.push({
        code: "time_order",
        field: "di",
        text: `Chuyến đi về trong ngày có ${st.x === "bay" ? "giờ bay rời Liên Khương" : "giờ rời Đà Lạt"} (${about(hrs.leave)}) sớm hơn hoặc trùng ${st.x === "bay" ? "giờ đáp" : "giờ tới"} (${about(hrs.arrive)}). Hãy đổi giờ rời muộn hơn hoặc chuyển sang ở lại qua đêm.`,
        fix: hrs.arrive < H(18) && !(st.x === "rieng" && !nearRoad(st, cfg))
          ? { text: "Đổi giờ rời sang 21 giờ", change: { di: H(21), xep: "" } }
          : (nextIso ? { text: "Chuyển sang 2 ngày 1 đêm", change: { ngayve: nextIso, gm: 0, xep: "" } } : null),
      });
    } else if (hrs.cityLeave - hrs.cityArrive < 60) {
      const flyDetail = st.x === "bay"
        ? `Đáp Liên Khương cỡ ${about(hrs.arrive)} (về tới trung tâm cỡ ${about(hrs.cityArrive)}) và bay về lúc ${about(hrs.leave)} (cần rời trung tâm cỡ ${about(hrs.cityLeave)} để kịp di chuyển ${cfg.airportDistKm} km và làm thủ tục) — không còn đủ thời gian tham quan trong ngày.`
        : `Khoảng thời gian ở Đà Lạt (từ ${about(hrs.cityArrive)} đến ${about(hrs.cityLeave)}) quá ngắn dưới 1 giờ để lập lịch trình.`;
      const lateLeaveCity = H(21) - (hrs.depBuf || 0);
      errors.push({
        code: "time_too_short",
        field: "di",
        text: flyDetail,
        fix: lateLeaveCity - hrs.cityArrive >= 90
          ? { text: "Đổi giờ rời sang 21 giờ", change: { di: H(21), xep: "" } }
          : (nextIso ? { text: "Chuyển sang 2 ngày 1 đêm", change: { ngayve: nextIso, gm: 0, xep: "" } } : null),
      });
    }
  }

  return { ok: errors.length === 0, errors };
}

/* ---------- Số và chữ ---------- */
export const vnd = (n) => Math.round(n).toLocaleString("vi-VN");
export const range = ([lo, hi]) => (lo === hi ? `${vnd(lo)}đ` : `${vnd(lo)}–${vnd(hi)}đ`);
const million = (n) => (Math.round(n / 1e5) / 10).toLocaleString("vi-VN");
export const short = ([lo, hi]) => (million(lo) === million(hi) ? million(lo) : `${million(lo)}–${million(hi)}`);
const pair = (x) => (Array.isArray(x) ? x : [x, x]);
const times = (x, n) => pair(x).map((v) => v * n);
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const clock = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
/** Giờ trong ngày nói cỡ chừng, tròn nửa tiếng: "7 giờ rưỡi" */
export const about = (min) => { const r = Math.round(min / 30) * 30; return `${Math.floor(r / 60)} giờ${r % 60 ? " rưỡi" : ""}`; };
/** Độ dài cỡ chừng, tròn 15 phút: "1 giờ rưỡi", "45 phút" */
export const lasts = (min) => {
  const r = Math.max(15, Math.round(min / 15) * 15), h = Math.floor(r / 60), m = r % 60;
  return h ? `${h} giờ${m === 30 ? " rưỡi" : m ? ` ${m} phút` : ""}` : `${m} phút`;
};
/** Khoảng thời gian: "30–45 phút", "1,5–2 giờ" */
const span = ([lo, hi]) => (lo === hi ? (lo >= 60 ? lasts(lo) : `${lo} phút`) : lo >= 60 && lo % 30 === 0 && hi % 30 === 0 ? `${(lo / 60).toLocaleString("vi-VN")}–${(hi / 60).toLocaleString("vi-VN")} giờ` : `${lo}–${hi} phút`);
export const nameOf = (id) => placeName(placeById(id), "vi");

/* ---------- Khách, lưu trú, phương tiện ---------- */
export const people = (st) => st.n + st.k;
export const originName = (st, cfg = DALAT_CONFIG) => (st.tu === "khac" && st.tuten ? st.tuten : cfg.origins[st.tu]?.name || "Tỉnh, thành khác");

export function stayOf(st, cfg = DALAT_CONFIG) {
  const baseStay = hasOwn(cfg.stays, st.o) ? cfg.stays[st.o] : null;
  if (baseStay) {
    const customName = baseStay.sourceType === "category" && st.oten ? st.oten : baseStay.name;
    const areaKey = baseStay.sourceType === "category" && hasOwn(cfg.stayAreas, st.okhu) ? st.okhu : baseStay.area;
    return {
      ...baseStay,
      name: customName,
      area: areaKey,
      inAt: baseStay.sourceType === "category" && st.ci ? st.ci : baseStay.inAt,
      outAt: baseStay.sourceType === "category" && st.co ? st.co : baseStay.outAt,
    };
  }
  const area = hasOwn(cfg.stayAreas, st.okhu) ? st.okhu : "trung-tam";
  return {
    name: st.oten || "Chỗ bạn tự chọn",
    type: "khac",
    sourceType: "custom",
    area,
    where: cfg.stayAreas[area]?.name || "Trung tâm",
    inAt: st.ci || H(14),
    outAt: st.co || H(12),
    early: null,
    bag: "Hỏi trước lễ tân hoặc chủ nhà về gửi hành lý",
    kidPolicy: "Hỏi trực tiếp chỗ nghỉ về phụ thu trẻ em.",
  };
}

export function stayBase(st, cfg = DALAT_CONFIG) {
  const s = stayOf(st, cfg);
  return (hasOwn(cfg.stayAreas, s.area) && cfg.stayAreas[s.area].at) || cfg.base;
}

const byBus = (st) => st.x === "dem" || st.x === "sang";
const rents = (st) => st.x !== "rieng" && st.d !== "khong";

/** Ghép phòng sao cho đủ chỗ mà rẻ nhất. */
function pickRooms(rooms, n) {
  const best = [{ cost: 0, list: [] }];
  for (let i = 1; i <= n; i++) {
    best[i] = rooms.map((r) => { const b = best[Math.max(0, i - r[1])]; return { cost: b.cost + r[2], list: [...b.list, r] }; })
      .reduce((a, b) => (b.cost < a.cost ? b : a));
  }
  const count = new Map();
  best[n].list.forEach((r) => count.set(r[0], (count.get(r[0]) || 0) + 1));
  const capacity = best[n].list.reduce((sum, r) => sum + r[1], 0);
  return {
    cost: best[n].cost,
    roomsCount: best[n].list.length,
    unitCap: null,
    minRooms: best[n].list.length,
    capacity,
    underCapacity: capacity < n,
    text: [...count].map(([name, c]) => `${c} ${name}`).join(" + "),
    verified: true,
  };
}

export function roomOf(st, id = st.o, cfg = DALAT_CONFIG) {
  const n = people(st);
  const s = hasOwn(cfg.stays, id) ? cfg.stays[id] : null;
  if (s && s.rooms) return pickRooms(s.rooms, n);
  const customCap = id === st.o && st.osuc > 0 ? clamp(st.osuc, 1, MAX_ROOM_CAP, 2) : 0;
  const unitCap = customCap || s?.unitCap || 2;
  const unitName = s?.unitName || "phòng";
  const minRooms = Math.min(MAX_ROOMS, Math.max(1, Math.ceil(n / unitCap)));
  const count = id === st.o && st.oph > 0 ? clamp(st.oph, 1, MAX_ROOMS, minRooms) : minRooms;
  const capacity = count * unitCap;
  const underCapacity = capacity < n;
  return {
    cost: id === st.o ? st.gp : 0,
    roomsCount: count,
    unitCap,
    unitName,
    minRooms,
    capacity,
    underCapacity,
    text: (id === st.o && st.gp)
      ? `${count} ${unitName} (${capacity} khách), giá bạn nhập`
      : `${count} ${unitName} (sức chứa ${capacity} khách, chưa có giá)`,
    verified: false,
  };
}

/** Giá và tiền xe theo ngày đi: ngày lễ có giá riêng thì lấy giá đó */
export const priceOf = (st, id, cfg = DALAT_CONFIG) => {
  if (!hasOwn(cfg.places, id)) return {};
  const g = effectiveDayType(st, cfg).g;
  return { ...cfg.places[id], ...(g === "le" ? cfg.places[id].le : null) };
};
export const rideDay = (st, r, cfg = DALAT_CONFIG) => (effectiveDayType(st, cfg).g === "le" && r.le ? r.day.map((v, i) => Math.round(v * r.le[i])) : r.day);
/** Thuê mấy xe máy: hai người một chiếc, nhưng không nhiều hơn số người lớn cầm lái */
export const bikesFor = (st, cfg = DALAT_CONFIG) => Math.min(Math.ceil(people(st) / cfg.rides.may.seats), st.n);
/** Luật Trật tự, an toàn giao thông đường bộ, Điều 33: mỗi xe chở thêm 1 người, chở trẻ dưới 12 tuổi thì được 2. Trẻ em ở trang này đều dưới 12 tuổi. */
export const bikesFit = (st) => st.k <= st.n * 2;
export const carsFor = (st, size, cfg = DALAT_CONFIG) => Math.ceil(people(st) / (cfg.cars[size].passengers ?? cfg.cars[size].seats));

/** Đề xuất cỡ xe ô tô hợp lý theo số hành khách (4 chỗ -> 4 khách, 7 chỗ -> 6 khách, 16 chỗ -> 15 khách) */
export function recommendedCar(n, cfg = DALAT_CONFIG) {
  const sizes = Object.keys(cfg.cars).map(Number).sort((a, b) => a - b);
  const capOf = (sz) => cfg.cars[sz].passengers ?? cfg.cars[sz].seats;
  const one = sizes.find((sz) => capOf(sz) >= n);
  if (one) return { size: one, count: 1, maxPerCar: capOf(one), needMultiple: false };
  const biggest = sizes.at(-1);
  const maxPerCar = capOf(biggest);
  const count = Math.ceil(n / maxPerCar);
  return { size: biggest, count, maxPerCar, needMultiple: count > 1 };
}

/** Đếm số bé miễn vé / giá trẻ em / tính giá người lớn theo đúng chính sách của TỪNG dịch vụ */
export function ticket(st, x) {
  const kids = childProfiles(st);
  const say = (p) => (pair(p)[1] ? range(pair(p)) : "miễn phí");
  if (!kids.length) {
    return [times(x.adult, st.n), `${say(x.adult)} × ${st.n} người`];
  }
  const rule = x.kidRule;
  if (!rule || rule.freeUnder === null || x.kid === null) {
    const kidPrice = x.kid ?? x.adult;
    const parts = [`${say(x.adult)} × ${st.n} người lớn`];
    parts.push(`${say(kidPrice)} × ${kids.length} trẻ em (${rule?.note || "chưa rõ giá trẻ em, tính như người lớn"})`);
    return [plus(times(x.adult, st.n), times(kidPrice, kids.length)), parts.join(", ")];
  }
  let freeK = 0, kidK = 0, adultK = 0;
  const uncertain = new Map();
  for (const c of kids) {
    if (rule.split?.[c.h]) {
      uncertain.set(c.h, (uncertain.get(c.h) || 0) + 1);
      continue;
    }
    const cm = CHILD_HEIGHTS[c.h]?.cm ?? 110;
    if (cm < rule.freeUnder || rule.freeAges?.includes(c.a)) freeK++;
    else if (cm < rule.kidUnder) kidK++;
    else adultK++;
  }
  let total = times(x.adult, st.n + adultK);
  if (kidK) total = plus(total, times(x.kid ?? x.adult, kidK));
  const parts = [`${say(x.adult)} × ${st.n} người lớn`];
  const fmtH = (cm) => (cm % 100 === 0 ? `${cm / 100}m` : `${Math.floor(cm / 100)}m${cm % 10 ? cm % 100 : (cm % 100) / 10}`);
  if (adultK) parts.push(`${say(x.adult)} × ${adultK} trẻ từ ${fmtH(rule.kidUnder)}`);
  if (kidK) parts.push(`${say(x.kid)} × ${kidK} trẻ em`);
  if (freeK) parts.push(`miễn phí × ${freeK} ${rule.freeText || `bé dưới ${fmtH(rule.freeUnder)}`}`);
  for (const [height, count] of uncertain) {
    const [lo, hi] = rule.split[height];
    const prices = [lo === "free" ? 0 : pair(x[lo])[0], pair(x[hi])[1]];
    total = plus(total, times(prices, count));
    parts.push(`${say(prices)} × ${count} trẻ (${CHILD_HEIGHTS[height].name})`);
  }
  if (uncertain.size) parts.push(rule.note);
  return [total, parts.join(", ")];
}

/** Cộng tiền theo lịch đã xếp. blanks: khoản chưa có giá; sum đã gồm phần khách nhập. */
export function bill(st, plan, cfg = DALAT_CONFIG) {
  if (plan?.invalid) {
    return {
      invalid: true,
      errors: plan.errors || [],
      lacks: [],
      groups: [],
      blanks: [],
      sum: [0, 0],
      perPerson: [0, 0],
      missing: 0,
      missingRoom: false,
      warnings: [],
      verifiedRows: 0,
      officialRows: 0,
      secondaryRows: 0,
      days: 0,
      nights: 0,
    };
  }
  const dtInfo = effectiveDayType(st, cfg), dayG = dtInfo.g;
  const n = people(st), days = tripDays(st), nights = tripNights(st), rideDays = plan?.rideDays ?? days;
  const kids = childProfiles(st);
  const groups = [], blanks = [], warnings = [];
  const dong = st.dong && typeof st.dong === "object" ? st.dong : {};
  const group = (key, name, rawRows) => {
    if (!rawRows.length) return;
    const rows = rawRows.map((r) => {
      const rowOwn = r.id && !r.none && hasOwn(dong, r.id) && Number(dong[r.id]) > 0 ? Number(dong[r.id]) : 0;
      if (!rowOwn) return { ...r, was: r.sum, own: 0 };
      return {
        ...r,
        was: r.sum,
        own: rowOwn,
        sum: [rowOwn, rowOwn],
        how: `bạn nhập (mức tham khảo ${range(r.sum)})`,
        src: undefined,
      };
    });
    const sum = rows.reduce((a, r) => plus(a, r.sum), [0, 0]), own = st.sua[key] || 0;
    groups.push({ key, name, rows, was: sum, own, sum: own ? [own, own] : sum });
  };
  const blank = (key, text) => blanks.push({ key, text, own: st.them[key] || 0 });
  const going = st.p.filter((id) => hasOwn(cfg.places, id) && !plan.left.includes(id));

  // 1. Di chuyển hai chiều
  const way = [];
  if (byBus(st) || st.x === "bay") {
    const what = st.x === "bay" ? "Vé máy bay" : "Vé xe khách";
    const infantCount = kids.filter((c) => c.a === "u2").length;
    const fareSeats = st.x === "bay" ? n : Math.max(st.n, n - infantCount); // xe khách bé <2 tuổi thường ngồi chung lòng (nhưng vẫn ghi rõ)
    const seatNote = infantCount && byBus(st) ? ` (${infantCount} bé <2 tuổi ngồi cùng người lớn; hỏi nhà xe nếu cần ghế riêng)` : infantCount && st.x === "bay" ? ` (gồm ${infantCount} bé <2 tuổi, hãng bay có mức vé riêng)` : "";
    const fare = (id, name, own, known, field) => {
      const when = field === "vd" ? trip.go : trip.back, day = when ? `${when.text}, ` : "";
      if (own) way.push({ id, name, how: `${day}${vnd(own)}đ × ${fareSeats} người, giá bạn nhập${seatNote}`, sum: times(own, fareSeats) });
      else if (known) way.push({ id, name, how: `${day}${vnd(known.price)}đ × ${fareSeats} người${seatNote}`, sum: times(known.price, fareSeats), src: known.src });
      else {
        way.push({ id, name, how: `${day}${fareSeats} người`, sum: [0, 0], none: true, field });
        if (!st.sua.way) blanks.push({ text: name, field });
      }
    };
    const trip = travelDays(st, cfg);
    const isHcmBus = byBus(st) && st.tu === "hcm";
    fare("way-vd", `${what} chiều đi`, st.vd, isHcmBus && cfg.bus, "vd");
    fare("way-ve", `${what} chiều về`, st.ve, isHcmBus && cfg.bus.back ? { price: cfg.bus.back, src: cfg.bus.src } : null, "ve");
    if (st.x === "bay") {
      way.push({ id: "way-sb", name: "Xe buýt sân bay", how: `${vnd(cfg.airport.price)}đ × ${n} người × 2 lượt`, sum: times(cfg.airport.price, n * 2), src: cfg.airport.src });
    }
  }
  if (st.x === "rieng") blank("xang", "Xăng, phí đường bộ hai chiều");
  group("way", st.x === "bay" ? "Máy bay" : "Xe khách", way);

  // 2. Lưu trú (theo số đêm)
  const room = roomOf(st, st.o, cfg), s = stayOf(st, cfg), sleep = [];
  const missingRoom = nights > 0 && !room.cost;
  if (nights > 0) {
    if (room.cost) {
      const nightText = `${room.text}, ${nights} đêm`;
      sleep.push({ id: "bed-phong", name: s.name, how: nightText, sum: times(room.cost, nights), src: room.verified ? s.src : undefined });
    } else {
      blanks.push({ text: `Tiền phòng (${nights} đêm)`, field: "gp" });
    }
    group("bed", "Chỗ ngủ", sleep);
    if (room.underCapacity) {
      const unitLabel = room.unitName || "phòng";
      warnings.push({
        kind: "stay_capacity",
        fixRooms: room.minRooms,
        text: `Đoàn ${n} người nhưng đang chọn ${room.roomsCount} ${unitLabel} (sức chứa ${room.capacity} khách, thiếu ${n - room.capacity} chỗ).`,
      });
    }
  }

  // 3. Di chuyển nội thành (theo số ngày)
  const bike = rents(st) && st.d === "may", bikes = bikesFor(st, cfg);
  if (bike) {
    const r = cfg.rides.may, day = rideDay(st, r, cfg);
    group("ride", "Xe trong phố", [{
      id: "ride-may",
      name: r.name,
      how: `${range(day)} × ${bikes} ${r.unit} × ${rideDays} ngày${dayG === "le" ? ", đã cộng 30–50% ngày lễ" : ""}`,
      sum: times(day, bikes * rideDays),
      src: r.src,
    }]);
    if (!bikesFit(st)) {
      const rec = recommendedCar(n, cfg);
      warnings.push({
        kind: "bike_short",
        fixCar: rec.size,
        fixCount: rec.count,
        text: `Mỗi xe máy chỉ được chở thêm tối đa 2 bé dưới 12 tuổi, mà đoàn có ${st.n} người lớn cầm lái và ${st.k} bé.`,
      });
    }
    blank("xang", "Xăng xe máy");
  } else if (rents(st)) {
    const car = cfg.cars[st.c], count = carsFor(st, st.c, cfg), cap = car.passengers ?? car.seats;
    if (car.day) {
      group("ride", "Xe trong phố", [{
        id: "ride-oto",
        name: `Ô tô ${st.c} chỗ có tài xế`,
        how: `${range(car.day)} × ${count} xe (tối đa ${cap} khách/xe) × ${rideDays} ngày, xe chạy tới 17 giờ 30, buổi tối tính thêm`,
        sum: times(car.day, count * rideDays),
        src: car.src,
      }]);
    } else {
      blank("xe", `Thuê ${count} xe ${st.c} chỗ (tối đa ${cap} khách/xe), ${rideDays} ngày`);
    }
    const rec = recommendedCar(n, cfg);
    if (st.c < rec.size && count > rec.count) {
      warnings.push({
        kind: "car_size",
        fixCar: rec.size,
        fixCount: rec.count,
        text: `Nhóm ${n} người đang tính ${count} xe ${st.c} chỗ (tối đa ${cap} khách/xe). Chọn ${rec.count} xe ${rec.size} chỗ sẽ gọn hơn.`,
      });
    } else if (rec.needMultiple && st.c === rec.size) {
      warnings.push({
        kind: "car_multi",
        text: `Đoàn ${n} người vượt sức chứa 1 xe ${rec.size} chỗ (${rec.maxPerCar} khách/xe), hiện tính ${rec.count} xe ${rec.size} chỗ.`,
      });
    }
  } else if (st.x !== "rieng") {
    blank("taxi", "Taxi, xe công nghệ trong phố");
  }

  // 4. Vé tham quan & trải nghiệm bổ sung
  const seen = [], unknown = [];
  going.forEach((id) => {
    const x = priceOf(st, id, cfg), notes = [x.how, dayG === "le" && x.le && "giá ngày lễ"].filter(Boolean);
    if (x.adult) {
      const [sum, how] = ticket(st, x);
      seen.push({ id: `p-${id}`, name: nameOf(id), how: [how, ...notes].join(", "), sum, src: x.src });
    } else if (!x.free) {
      unknown.push(nameOf(id));
    }
  });
  st.t.filter((id) => hasOwn(cfg.extras, id) && going.includes(cfg.extras[id].at)).forEach((id) => {
    const x = cfg.extras[id], [sum, how] = ticket(st, x);
    seen.push({ id: `e-${id}`, name: x.name, how: `${how}, ${x.note}`, sum, src: x.src });
  });
  group("ticket", "Vé tham quan", seen);
  if (unknown.length) blank("veno", `Vé ${unknown.join(", ")} (chưa xác minh giá)`);

  // 5. Ăn uống & gửi xe
  const eat = cfg.foods.map((f, idx) => [f, idx]).filter(([f]) => plan.meals.has(f.part)).map(([f, idx]) => {
    const q = Math.ceil(n / (f.per || 1));
    return { id: `f-${f.part}-${idx}`, name: f.name, how: `${f.meal}, ${range(f.price)} × ${q}${f.unit ? ` ${f.unit}` : ""}`, sum: times(f.price, q), src: f.src };
  });
  // Bữa ăn các ngày ở giữa nếu chuyến đi >= 3 ngày (tái dùng bảng giá đã có nguồn)
  for (let di = 2; di < days; di++) {
    const dNum = di + 1;
    if (plan.meals.has(`sang${dNum}`)) {
      const m = cfg.extraDayMeals.sang;
      eat.push({ id: `f-sang${dNum}`, name: m.name, how: `sáng ngày ${dNum}, ${range(m.price)} × ${n}`, sum: times(m.price, n), src: m.src });
    }
    if (plan.meals.has(`trua${dNum}`)) {
      const m = cfg.extraDayMeals.trua;
      eat.push({ id: `f-trua${dNum}`, name: m.name, how: `trưa ngày ${dNum}, ${range(m.price)} × ${n}`, sum: times(m.price, n), src: m.src });
    }
    if (plan.meals.has(`toi${dNum}`)) {
      const m = cfg.extraDayMeals.toi;
      eat.push({ id: `f-toi${dNum}`, name: m.name, how: `tối ngày ${dNum}, ${range(m.price)} × ${n}`, sum: times(m.price, n), src: m.src });
    }
  }
  if (bike && plan.meals.has("cho")) {
    eat.push({ id: "f-guicho", name: "Gửi xe máy ở chợ đêm", how: `${range(cfg.parking.price)} × ${bikes}`, sum: times(cfg.parking.price, bikes), src: cfg.parking.src });
  }
  group("eat", "Ăn uống", eat);
  if (plan.lunchOnRoad || plan.dinnerOnRoad) blank("trua", !plan.dinnerOnRoad ? "Ăn trưa dọc đường" : plan.lunchOnRoad ? "Ăn trưa, ăn tối dọc đường" : "Ăn tối dọc đường");
  if ((bike || st.x === "rieng") && going.filter((id) => id !== cfg.nightId).length >= 2) {
    blank("gui", bike && plan.meals.has("cho") ? "Gửi xe tại các điểm tham quan ban ngày" : "Gửi xe khi đi chơi");
  }
  blank("cafe", "Cà phê, quà mang về");
  blank("phong", "Dự phòng phát sinh");

  // Kiểm tra các cảnh báo giá bất thường / dữ liệu chưa xác minh
  const oddChecks = [
    oddMoney(st, "vd", st.vd, cfg),
    oddMoney(st, "ve", st.ve, cfg),
    oddMoney(st, "gp", st.gp, cfg),
    ...groups.filter((g) => g.own).map((g) => oddGroup(st, g, cfg)),
    ...groups.flatMap((g) => g.rows.filter((r) => r.own).map((r) => oddMoney(st, r.was, r.own, cfg))),
  ].filter(Boolean);
  oddChecks.forEach((msg) => warnings.push({ kind: "odd_price", text: msg }));
  if (dayG === "le") {
    warnings.push({ kind: "holiday_unverified", text: "Ngày lễ mới có giá riêng của xe máy, Thác Prenn và Thung lũng Tình Yêu; giá phòng, xe khách và ô tô có tài xế ngày lễ có thể cao hơn." });
  }

  const sum = groups.reduce((a, g) => plus(a, g.sum), pair(blanks.reduce((a, b) => a + (b.own || 0), 0)));
  const perPerson = sum.map((v) => Math.round(v / n));
  const allRows = groups.flatMap((g) => g.rows);
  const verifiedRows = allRows.filter((r) => r.src).length;
  const officialRows = allRows.filter((r) => r.src && cfg.src[r.src]?.[2] === "official").length;
  const secondaryRows = allRows.filter((r) => r.src && cfg.src[r.src]?.[2] === "secondary").length;
  const missing = blanks.filter((b) => !b.own && b.key !== "phong" && b.key !== "gui").length;
  // Khoản lớn chưa có số: phải nói ngay cạnh tổng tiền, đừng để khách tưởng tổng đã đủ
  const open = (key) => blanks.some((b) => (b.key || b.field) === key && !b.own);
  const lacks = [
    open("gp") && "tiền phòng",
    open("xe") && "thuê ô tô",
    st.x === "rieng" && open("xang") && "xăng, phí đường bộ",
    (open("vd") || open("ve")) && `${st.x === "bay" ? "vé máy bay" : "vé xe khách"}${open("vd") && open("ve") ? "" : open("vd") ? " chiều đi" : " chiều về"}`,
  ].filter(Boolean);
  return { invalid: false, errors: [], lacks, groups, blanks, sum, perPerson, missing, missingRoom, warnings, verifiedRows, officialRows, secondaryRows, days, nights };
}

/** Nhập gộp cả mục: mục còn khoản chưa có giá thì trang chỉ biết một phần, không so mức cao được */
export const oddGroup = (st, g, cfg = DALAT_CONFIG) => (g.rows.some((r) => r.none) && g.own >= g.was[0] * 0.3 && g.own >= 1000 ? "" : oddMoney(st, g.was, g.own, cfg));

/** Số khách nhập có gì lạ không: trả về câu nhắc, không cấm nhập. what: vd, ve, gp, hoặc khoảng tiền trang đã tính để so. */
export function oddMoney(st, what, v, cfg = DALAT_CONFIG) {
  if (!v) return "";
  if (v < 1000) return "Số này tính bằng đồng, hình như thiếu số 0.";
  if (Array.isArray(what) && !what[1]) return ""; // trang chưa có số nào để so
  if (Array.isArray(what)) return v < what[0] * 0.3 ? `Thấp hơn nhiều so với mức trang tính, ${range(what)}.` : v > what[1] * 3 ? `Cao hơn nhiều so với mức trang tính, ${range(what)}.` : "";
  if (what === "gp") {
    if (v < 50000 * people(st)) return "Tính ra dưới 50.000đ một người một đêm, xem lại có thiếu số 0 không.";
    if (v > 20000000) return "Trên 20 triệu một đêm, kiểm tra lại xem có dư số 0 không.";
    return "";
  }
  if (what !== "vd" && what !== "ve") return "";
  const [lo, hi] = cfg.bus.usual;
  if (byBus(st) && st.tu === "hcm") return v < lo * 0.7 || v > hi * 1.6 ? `Vé TP.HCM – Đà Lạt thường từ ${range(cfg.bus.usual)} một lượt. Xem lại số vừa nhập.` : "";
  return v < 50000 ? "Thấp bất thường, xem lại có thiếu số 0 không." : "";
}

/* ---------- Gợi ý điểm đến theo sở thích, ngân sách và thời gian ---------- */
export function suggestPlaces(st, presetKey = "auto", cfg = DALAT_CONFIG) {
  if (presetKey !== "auto" && hasOwn(cfg.presets, presetKey)) {
    return [...cfg.presets[presetKey].ids];
  }
  const kids = childProfiles(st);
  const hasYoungKid = kids.some((c) => c.a === "u2" || c.a === "a2_5");
  const lowBudget = st.ns > 0 && st.ns / people(st) <= 1800000;
  let pool;
  if (lowBudget) pool = [...cfg.presets.tietkiem.ids];
  else if (hasYoungKid) pool = [...cfg.presets.giadinh.ids];
  else pool = [...cfg.presets.tieuchuan.ids];

  // Nếu đi 3–5 ngày, gợi ý mở rộng thêm điểm hay cùng hướng tuyến
  const days = tripDays(st);
  if (days >= 3) {
    ["datanla", "tuyenlam", "ga", "caudat", "dinh", "vuonhoa"].forEach((id) => {
      if (!pool.includes(id) && (!lowBudget || cfg.places[id]?.free)) pool.push(id);
    });
  }
  // Cắt gọn vừa thời gian nếu đi 1 ngày hoặc nhịp thư thả
  if (days === 1) pool = pool.slice(0, 4);
  return pool;
}

/* ---------- Giờ giấc & thuật toán xếp lịch ---------- */
function openingHours(place, dayType) {
  if (dayType === "le" && place.holidayOpen) return place.holidayOpen;
  return dayType === "cuoi" && place.weekend ? place.weekend : place.open;
}

/** Chuyến lẫn ngày thường với cuối tuần (hay ngày lễ) thì lấy giờ ngày thường cho chắc, khỏi tới nơi gặp giờ nghỉ trưa */
function openType(st, cfg) {
  const g = effectiveDayType(st, cfg).g;
  if (!isValidIsoDate(st.ngay)) return g;
  const same = Array.from({ length: Math.max(1, tripDays(st)) }, (_, i) => shiftIsoDate(st.ngay, i)).every((iso) => kindOf(iso, iso, cfg).g === g);
  return same ? g : "thuong";
}

/** Cách đi chưa hợp với quãng đường thì nhắc một câu, kèm cách đi nên đổi sang. Trả về null khi không có gì phải nhắc. */
export function wayHint(st, cfg = DALAT_CONFIG) {
  const o = cfg.origins[st.tu], from = originName(st, cfg);
  if (!o || st.x === "bay" || st.x === "san") return null;
  if (o.overDay) return { text: `Đường bộ từ ${from} mất hơn một ngày. Đi máy bay thì giờ tới trong lịch mới đúng.`, x: "bay" };
  if (o.preferFly) return { text: `Đường bộ từ ${from} chừng ${o.roadHours} tiếng một chiều. Đi máy bay thì có thêm thời gian chơi.`, x: "bay" };
  if (st.x === "dem" && nearRoad(st, cfg)) return { text: `Từ ${from} lên chỉ chừng ${o.roadHours} tiếng, đi xe sáng là vừa.`, x: "sang" };
  if (!o.roadHours && st.x !== "dem") return { text: `Giờ tới đang ước chừng. Bạn ở gần hay xa hơn thì ngày đầu sẽ rộng hay hẹp hơn.`, x: "" };
  return null;
}

export const at = (id) => { const p = placeById(id); return [p.lat, p.lng]; };
const middle = ([lo, hi]) => Math.ceil((lo + hi) / 10) * 5;

/** Rời Đà Lạt buổi chiều thì gọi là gì */
const afternoon = (m) => (m >= H(17, 30) ? "Chiều tối" : m >= H(16) ? "Cuối chiều" : "Chiều");
const START = H(6); // xe sáng, xe nhà: coi như rời nhà lúc 6 giờ
const quarter = (min) => Math.round(min / 15) * 15;
const nearRoad = (st, cfg) => { const h = cfg.origins[st.tu]?.roadHours; return Boolean(h) && h <= 5; };
/** Xe sáng, xe nhà tới lúc mấy giờ và nên về lúc mấy giờ: lấy mốc của chặng roadBase rồi co giãn theo số tiếng đường của từng nơi (chưa rõ thì giữ nguyên mốc).
 *  Lễ đi đường xa có thể lố qua nửa đêm, chặn ở 23 giờ rưỡi để lịch không nhảy sang ngày khác.
 *  Về bằng xe nhà: rời sao cho tới nhà cỡ 20 giờ, không sớm hơn 7 giờ, không trễ hơn 15 giờ để qua đèo lúc trời còn sáng. */
function roadTimes(st, cfg) {
  const { day } = cfg.when[effectiveDayType(st, cfg).g], far = (cfg.origins[st.tu]?.roadHours || cfg.roadBase) / cfg.roadBase;
  const home = H(20, 15) - (cfg.when.thuong.day - START) * far;
  return { come: Math.min(H(23, 30), quarter(START + (day - START) * far)), home: quarter(Math.min(H(15), Math.max(H(7), home))) };
}

/** Giờ tới và rời điểm du lịch. Khi đi máy bay: phân biệt giờ đáp/bay ở Liên Khương với giờ tới/rời trung tâm (đã cộng đệm lấy hành lý, di chuyển 28 km và làm thủ tục). */
export function hours(st, cfg = DALAT_CONFIG) {
  const dayG = effectiveDayType(st, cfg).g;
  const road = roadTimes(st, cfg), busHome = nearRoad(st, cfg) ? H(18) : H(21);
  const [arriveAuto, leaveAuto] = {
    dem: [H(6), busHome],
    sang: [road.come, busHome],
    rieng: [road.come, road.home],
    bay: [H(10), H(16)],
    san: [H(7, 30), H(21)],
  }[st.x];
  const arrive = st.den || arriveAuto;
  const leave = st.di || leaveAuto;
  if (st.x === "bay") {
    const fb = cfg.flightBuffers || { landToCityMin: 90, cityToFlightMin: 135, holidayAddMin: 15 };
    const extra = dayG === "le" ? (fb.holidayAddMin || 0) : 0;
    const landBuf = fb.landToCityMin + extra;
    const depBuf = fb.cityToFlightMin + extra;
    return {
      arrive,
      leave,
      cityArrive: arrive + landBuf,
      cityLeave: leave - depBuf,
      landBuf,
      depBuf,
      auto: [arriveAuto, leaveAuto],
    };
  }
  return { arrive, leave, cityArrive: arrive, cityLeave: leave, landBuf: 0, depBuf: 0, auto: [arriveAuto, leaveAuto] };
}

/** Phụ trội thời gian (phút/điểm) khi đi cùng trẻ nhỏ (<6 tuổi) hoặc đoàn đông (>=6 người) — ước tính của Dạo Việt */
export function groupSlowdown(st) {
  const kids = childProfiles(st);
  const young = kids.reduce((mx, c) => Math.max(mx, CHILD_AGES[c.a]?.slow || 0), 0);
  const crowd = people(st) >= 6 ? 10 : 0;
  return { extraMin: young + crowd, young, crowd };
}

/** Ở chơi mấy phút theo nhịp đi + đặc điểm đoàn, khoảng hiện ra cho khách, và xếp hàng nhiều nhất mấy phút */
function visit(st, id, cfg = DALAT_CONFIG) {
  const dayG = effectiveDayType(st, cfg).g;
  const extra = Object.entries(cfg.extras).find(([k, x]) => x.at === id && st.t.includes(k))?.[1];
  const { go, wait } = { ...cfg.places[id], ...(extra && { go: extra.go, wait: extra.wait }) }, mid = middle(go);
  const slow = groupSlowdown(st).extraMin;
  const [playRaw, showRaw] = { cham: [go[1], [mid, go[1]]], vua: [mid, go], nhieu: [go[0], [go[0], mid]] }[st.nd];
  const play = playRaw + slow;
  const show = [showRaw[0] + slow, showRaw[1] + slow];
  return { play, show, wait: wait?.[Object.keys(cfg.when).indexOf(dayG)] || 0 };
}

const RIDE = 25; // phút ngồi cáp treo sang Trúc Lâm rồi về
/** Có cả cáp treo lẫn thiền viện thì gộp làm một: ngồi cáp sang, thăm thiền viện rồi quay lại đồi Robin */
export const paired = (p) => p.includes("cap-treo-da-lat") && p.includes("truclam");

/** Chia chuyến đi (1–5 ngày, mặc định 2 ngày 1 đêm) thành từng buổi. Xác thực thời gian hợp lệ trước khi tạo kế hoạch. */
export function schedule(st, tries, cfg = DALAT_CONFIG) {
  const check = validateTrip(st, cfg);
  if (!check.ok) {
    return {
      invalid: true,
      errors: check.errors,
      days: [],
      left: [...st.p.filter((id) => hasOwn(cfg.places, id))],
      meals: new Set(),
      early: false,
      lunchOnRoad: false,
      dinnerOnRoad: false,
      rideDays: 0,
      long: false,
      mine: false,
      paceNote: "",
      base: stayBase(st, cfg),
      lists: [],
      slotInfo: [],
    };
  }

  const dayG = effectiveDayType(st, cfg).g, openG = openType(st, cfg);
  const s = stayOf(st, cfg), day = cfg.when[dayG], late = dayG === "le", hrs = hours(st, cfg);
  const arrive = hrs.cityArrive, leave = hrs.cityLeave;
  const days = tripDays(st), nights = tripNights(st);
  const base = stayBase(st, cfg);
  const here = st.x === "san", own = st.x === "rieng", fly = st.x === "bay", bus = byBus(st), hcm = st.tu === "hcm";
  const early = arrive < H(8, 30), lunch = arrive < H(12, 30), bike = rents(st) && st.d === "may";
  const picked = st.p.filter((id) => hasOwn(cfg.places, id) && !cfg.places[id].night), cable = paired(picked);
  const units = picked.filter((id) => !(cable && id === "truclam")).map((id) => {
    const v = visit(st, id, cfg), both = cable && id === "cap-treo-da-lat", play = both ? visit(st, "truclam", cfg).play + RIDE : v.play;
    return {
      id, both, ...v, play, at: at(id), min: play + v.wait,
      open: openingHours(cfg.places[id], openG),
      early: cfg.places[id].early,
      sector: cfg.places[id].sector || "center",
      must: st.m.includes(id) || (both && st.m.includes("truclam")),
    };
  });

  // Tạo khung buổi đi chơi cho từng ngày (dùng cityArrive / cityLeave để không chồng lên thời gian ra sân bay)
  const daySlots = [];
  if (days === 1) {
    const from1 = arrive + (here ? 30 : fly ? 15 : 45);
    const am1 = { name: "Buổi sáng", from: from1, to: Math.min(H(12), leave - 30), dayIdx: 0 };
    const pm1 = { name: "Buổi chiều", from: Math.max(H(13, 15) + day.late, from1), to: Math.min(late ? H(16, 45) : H(17, 30), leave - (fly ? 30 : 45)), dayIdx: 0 };
    const s1 = [];
    if (am1.to - am1.from >= 60) s1.push(am1);
    if (pm1.to - pm1.from >= 60) s1.push(pm1);
    if (!s1.length && leave - from1 >= 45) s1.push({ name: "Buổi đi chơi", from: from1, to: Math.max(from1, leave - 30), dayIdx: 0 });
    daySlots.push(s1);
  } else {
    // Ngày 1
    const first = [];
    if (arrive < H(11)) {
      const from = late && st.x === "dem" && !st.den ? H(9) : arrive + (here ? 30 : early ? 90 : fly ? 30 : 60);
      const to = here ? H(11, 45) : s.inAt - 80;
      if (to - from >= 60) first.push({ name: "Buổi sáng", from, to, tired: early && !here, dayIdx: 0 });
    }
    const rested = here ? Math.max(H(13, 30), arrive) : lunch ? Math.max(s.inAt, arrive + 60) + 75 : Math.max(s.inAt, arrive) + 60;
    const noon = rested + (lunch ? day.late : 0);
    first.push({ name: lunch ? "Buổi chiều" : "Cuối chiều", from: noon, to: Math.max(noon, H(17, 45)), dayIdx: 0 });
    daySlots.push(first);

    // Các ngày ở giữa (khi đi >= 3 ngày)
    for (let di = 1; di < days - 1; di++) {
      daySlots.push([
        { name: "Buổi sáng", from: H(7, 30), to: H(12), dayIdx: di },
        { name: "Buổi chiều", from: H(13, 30) + day.late, to: late ? H(17) : H(17, 30), dayIdx: di },
      ]);
    }

    // Ngày cuối: mọi khung tham quan kết thúc tối thiểu 30 phút trước khi rời trung tâm (đã trừ đệm ra sân bay khi đi máy bay)
    const am = { name: "Buổi sáng", from: H(7, 30), to: Math.min(H(12, 15), leave - 30), dayIdx: days - 1 };
    const pm = { name: "Buổi chiều", from: H(13, 15) + day.late, to: Math.min(late ? H(16, 45) : H(17, 15), leave - (fly ? 30 : 60)), dayIdx: days - 1 };
    const last = [];
    if (am.to - am.from >= 60) last.push(am);
    if (pm.to - pm.from >= 60) last.push(pm);
    daySlots.push(last);
  }

  const lastIdx = days - 1;
  const lastDaySlots = daySlots[lastIdx];
  const wholeLast = lastDaySlots.length > 1
    ? { name: "Đi cả ngày", from: lastDaySlots[0].from, to: lastDaySlots.at(-1).to, meal: 75, dayIdx: lastIdx }
    : null;

  const baseSlots = daySlots.flat();
  const wholeSlots = wholeLast ? [...daySlots.slice(0, lastIdx).flat(), wholeLast] : null;

  const legOf = (a, b) => legRange(a, b, day.jam)[1], rest = cfg.paces[st.nd].rest;
  const usable = (slotArr) => slotArr.map((x) => ({ ...x, to: Math.max(x.from, x.to - rest - (x.meal ? 30 : 0)) }));
  const fit = (slotArr, start) => arrange(
    units,
    usable(slotArr),
    base,
    legOf,
    { start, tries }
  );

  // Khách tự đổi thứ tự thì giữ đúng như vậy, đã lọc & khử trùng lặp ID để tránh lặp địa danh từ URL
  const cleanXep = sanitizeXep(st.xep, st.p, cfg);
  const [flag, text = ""] = cleanXep.split(":");
  const lists = text.split("_").map((x) => x.split(".").map((id) => units.find((u) => u.id === id)).filter(Boolean));
  const useWholeFlag = flag === "1" && !!wholeSlots;
  const targetSlots = useWholeFlag ? wholeSlots : baseSlots;
  const mine = !!cleanXep && (flag === "0" || !!wholeSlots) && lists.length === targetSlots.length;
  let long = mine && useWholeFlag, plan;
  if (mine) {
    plan = fit(targetSlots, lists);
  } else {
    plan = fit(baseSlots);
    const full = wholeSlots && plan.left.length ? fit(wholeSlots) : null;
    const weigh = (x) => x.left.reduce((n, u) => n + (u.must ? 50 : 1), 0);
    if (full && weigh(full) < weigh(plan)) { plan = full; long = true; }
  }
  const slots = long ? wholeSlots : baseSlots;

  /** Gợi ý 2–3 địa danh chưa chọn còn vừa giờ mở cửa & quỹ thời gian của buổi trống */
  const suggestedSoFar = new Set();
  const suggestForEmptySlot = (slot) => {
    const effTo = Math.max(slot.from, slot.to - rest - (slot.meal ? 30 : 0));
    if (effTo - slot.from < 55) return [];
    const lowBudget = st.ns > 0 && st.ns / people(st) <= 1800000;
    const isMorning = slot.from < H(12);
    const fits = (id) => {
      const p = cfg.places[id];
      if (!p || p.night || st.p.includes(id)) return null;
      // Đã chọn cáp treo hoặc Trúc Lâm thì nơi kia sẽ nhập vào cùng buổi đó, không lấp được buổi này
      if (!paired(st.p) && paired([...st.p, id])) return null;
      const pt = at(id);
      const leg = legOf(base, pt);
      const v = visit(st, id, cfg);
      const min = v.play + v.wait;
      const openList = openingHours(p, openG) || [[H(5), H(22)]];
      const arrivalAt = slot.from + leg;
      const open = openList.find(([a, b]) => Math.max(arrivalAt, a) + min <= b);
      if (!open || open[0] - arrivalAt > 30) return null;
      const endAt = Math.max(arrivalAt, open[0]) + min + legOf(pt, base);
      if (endAt > effTo + 10) return null;
      const dist = km(base, pt);
      const pr = priceOf(st, id, cfg);
      // Ưu tiên điểm gần nếu mới xuống xe, ưu tiên điểm sớm cho buổi sáng, điểm đã rõ giá/miễn phí trước
      const score = (slot.tired && dist > 6 ? 120 : 0)
        + (p.early && !isMorning ? 30 : p.early && isMorning ? -18 : 0)
        + (lowBudget && !pr.free ? 40 : 0)
        + (!pr.free && !pr.adult ? 25 : 0)
        + dist * 1.5;
      return { id, name: nameOf(id), free: Boolean(pr.free), adult: pr.adult || 0, score };
    };
    const allCand = Object.keys(cfg.places).map(fits).filter(Boolean).sort((a, b) => a.score - b.score);
    const fresh = allCand.filter((c) => !suggestedSoFar.has(c.id));
    const picked = (fresh.length >= 2 ? fresh : [...fresh, ...allCand.filter((c) => suggestedSoFar.has(c.id))]).slice(0, 3);
    picked.forEach((c) => suggestedSoFar.add(c.id));
    return picked.map(({ id, name, free, adult }) => ({ id, name, free, adult }));
  };

  /** Một buổi đi chơi: các nơi ghé và thời gian chia vào đâu */
  const outing = (i) => {
    const { name, from, to, meal = 0 } = slots[i], { rows, back, over, shut } = plan.slots[i];
    const part = { name, slot: i, when: to - from >= 60 ? `${about(from)} đến ${about(to)}` : "" };
    if (!rows.length) {
      const suggestions = suggestForEmptySlot(slots[i]);
      return {
        ...part,
        empty: true,
        suggestions,
        rows: [{ k: "cup", text: "Buổi trống", note: suggestions.length ? "" : to - from < 90 ? "Còn ít giờ, dạo quanh chỗ ở" : "Ngồi cà phê hoặc chọn thêm ở mục 4" }],
      };
    }
    let pos = base;
    const total = { go: back, wait: 0, play: 0, meal };
    const out = rows.flatMap(({ unit: u, leg }) => {
      const way = `đi ${span(legRange(pos, u.at, day.jam))}`, queue = u.wait >= 10 ? `, xếp hàng có khi ${u.wait} phút` : "", closed = shut.includes(u.id) ? ". Tới lúc này đã đóng cửa" : "";
      pos = u.at;
      total.go += leg; total.wait += u.wait; total.play += u.play;
      if (!u.both) return [{ id: u.id, move: true, must: u.must, note: `${way}, ghé ${span(u.show)}${queue}${closed}` }];
      return [
        { id: u.id, move: true, must: u.must, note: `${way}, ngồi cáp 12 phút${queue}${u.wait >= 20 ? ". Nên đặt vé trước" : ""}${closed}` },
        { id: "truclam", note: `ghé ${span(visit(st, "truclam", cfg).show)} rồi ngồi cáp về` },
      ];
    });
    return { ...part, rows: out, over: over > 10 ? over : 0, load: { ...total, free: Math.max(0, to - from - total.go - total.wait - total.play - meal) } };
  };

  // Tìm index các buổi theo từng ngày
  const slotIdxByDay = Array.from({ length: days }, () => []);
  slots.forEach((sl, idx) => slotIdxByDay[sl.dayIdx].push(idx));

  const originText = originName(st, cfg), boarding = travelDays(st, cfg).go?.text;
  const { roadHours: roadHrs, overDay } = cfg.origins[st.tu] || {}, roadText = roadHrs ? `đường chừng ${roadHrs.toLocaleString("vi-VN")} tiếng` : "";
  const deep = !here && arrive >= H(20); // tới nơi đã khuya: ăn tối dọc đường, chợ đêm dời sang tối sau
  const fromNote = overDay ? `Đường bộ từ ${originText} mất hơn một ngày, nhớ đi sớm hơn`
    : st.x === "dem" ? (hcm ? `Đi chuyến rời TP.HCM ${boarding ? `${boarding}, ` : ""}lúc 22 đến 24 giờ${late ? ", ngày lễ có thể trễ vài tiếng" : ""}`
      : `Đi chuyến đêm từ ${originText}${boarding ? `, lên xe ${boarding}` : ""}${roadText ? `, ${roadText}` : ""}${late ? ", ngày lễ có thể trễ hơn" : ""}`)
      : roadText ? `Rời ${originText} lúc 6 giờ, ${roadText}` : `Từ ${originText}, giờ tới là ước chừng`;
  const arrival = here ? [] : bus ? [{ k: "bus", text: "Xuống xe ở bến Đà Lạt", note: fromNote }]
    : fly ? [{ k: "plane", text: "Đáp Liên Khương, về phố", note: `Cách ${cfg.airportDistKm} km, chừng ${lasts(hrs.landBuf)} cả lấy hành lý` }]
      : [{ k: "car", text: "Tới Đà Lạt", note: fromNote }];

  const inNote = `Phòng nhận khách từ ${clock(s.inAt)}`;
  const bags = { k: "bag", text: bike ? "Gửi đồ, nhận xe máy" : "Gửi đồ ở chỗ nghỉ", note: s.bag || "Phòng chưa có đâu, hỏi trước lễ tân có giữ đồ không" };
  const breakfast1 = { k: "eat", text: "Bánh mì xíu mại", note: here && bike ? "Rồi đi nhận xe máy" : "" };
  const settle = here ? (bike ? [{ k: "bike", text: "Nhận xe máy", note: "" }] : []) : nights > 0 ? [...arrival, bags] : arrival;
  const came = here ? "" : fly
    ? `đáp Liên Khương cỡ ${about(hrs.arrive)} · tới phố cỡ ${about(hrs.cityArrive)}`
    : `tới nơi cỡ ${st.x === "dem" && !st.den ? day.bus : about(arrive)}`;

  const pack = here ? (bike ? [{ k: "bike", text: "Trả xe máy", note: "" }] : []) : nights > 0 ? [{ k: "bag", text: bike ? "Lấy đồ, trả xe máy" : "Lấy đồ", note: "" }] : (bike ? [{ k: "bike", text: "Trả xe máy", note: "" }] : []);
  const nightLeave = leave >= H(19);
  const home = here ? [] : own
    ? [{ k: "car", text: `Lên đường về ${originText}`, note: [leave >= H(16) ? "Qua đèo lúc trời tối, hay có sương, nhớ chạy chậm" : dayG === "thuong" ? "Qua đèo lúc trời còn sáng" : "Cuối kỳ nghỉ đèo hay kẹt, về sớm được thì đỡ", roadText].filter(Boolean).join(", ") }]
    : fly ? [{ k: "plane", text: "Ra sân bay Liên Khương", note: `Chừa ${lasts(hrs.depBuf)} đi đường và làm thủ tục` }]
      : [{
        k: "bus", text: nightLeave ? "Lên xe đêm về" : "Lên xe về",
        note: !hcm ? `Về ${originText}${overDay ? ", đường bộ mất hơn một ngày" : roadText ? `, ${roadText}` : ""}` : late ? `Có thể về trễ, đừng hẹn việc ngay sau đó` : nightLeave ? "Sáng sớm tới TP.HCM" : "Đường chừng 7 tiếng",
      }];
  const gone = here ? "" : fly
    ? `rời phố cỡ ${about(hrs.cityLeave)} · bay lúc ${about(hrs.leave)}`
    : `rời Đà Lạt cỡ ${st.x !== "rieng" && nightLeave && !st.di ? "21 đến 23 giờ" : about(leave)}`;

  const daysOut = [];
  const meals = new Set();
  let nightDay = 0;

  if (days === 1) {
    const d1 = [];
    if (arrival.length || bike || early) d1.push({ name: early ? "Sáng sớm" : "Bắt đầu", when: came, rows: [...arrival, ...(bike ? [{ k: "bike", text: "Nhận xe máy", note: "" }] : []), ...(early ? [breakfast1] : [])] });
    if (early) meals.add("sang1");
    const idxs = slotIdxByDay[0];
    if (idxs.length >= 2) {
      d1.push(outing(idxs[0]));
      d1.push({ name: "Trưa", rows: [{ k: "eat", text: "Bánh ướt lòng gà", note: late ? "Giờ trưa quán đông, có khi phải chờ bàn" : "" }] });
      meals.add("trua1");
      d1.push(outing(idxs[1]));
    } else if (idxs.length === 1) {
      const noon = lunch && leave >= H(12, 45) ? [{ name: "Trưa", rows: [{ k: "eat", text: "Bánh ướt lòng gà", note: "" }] }] : [];
      const after = slots[idxs[0]].from >= H(13); // buổi chiều thì ăn trưa trước, buổi ngắn vắt qua trưa thì chơi xong mới ăn
      d1.push(...(after ? noon : []), outing(idxs[0]), ...(after ? [] : noon));
      if (noon.length) meals.add("trua1");
    }
    if (nightLeave) {
      d1.push({ name: "Tối", when: gone, rows: [{ k: "eat", text: "Lẩu gà lá é", note: "" }, ...(st.p.includes(cfg.nightId) ? [{ id: cfg.nightId, note: `ghé ${span(cfg.places[cfg.nightId].go)}` }] : []), ...pack, ...home] });
      meals.add("toi1");
      if (st.p.includes(cfg.nightId)) meals.add("cho");
    } else if (pack.length || home.length) {
      d1.push({ name: leave < H(12) ? "Trước trưa" : leave < H(13) && !meals.has("trua1") ? "Trưa" : afternoon(leave), when: gone, rows: [...pack, ...home] });
    }
    daysOut.push(d1.filter((x) => x.rows.length));
  } else {
    // Chợ đêm: tối đầu; tới khuya quá thì dời sang tối thứ hai nếu lúc đó còn ở Đà Lạt
    if (deep) nightDay = days >= 3 || nightLeave ? 1 : -1;
    if (!st.p.includes(cfg.nightId)) nightDay = -1;
    const market = (di) => (di === nightDay ? [{ id: cfg.nightId, note: `ghé ${span(cfg.places[cfg.nightId].go)}${dayG === "thuong" ? "" : ", 19 đến 22 giờ đông nhất, khó gửi xe"}` }] : []);
    if (nightDay >= 0) meals.add("cho");
    const lateBike = (di) => (bike && deep && di === 1 ? [{ k: "bike", text: "Nhận xe máy", note: "Tối qua tới khuya nên sáng nay mới cần xe" }] : []);
    // NGÀY 1
    const d1 = [];
    const d1Slots = slotIdxByDay[0];
    if (early) {
      d1.push({
        name: "Sáng sớm", when: came,
        rows: [...arrival, breakfast1, ...(here ? [] : [bags])],
      });
      meals.add("sang1");
    } else if (lunch || here) {
      d1.push({ name: arrive < H(11) ? "Sáng" : lunch ? "Trưa" : "Chiều", when: came, rows: settle });
    } else {
      if (roadHrs && (own || bus)) {
        d1.push({ name: "Sáng", when: st.den ? "" : "đi từ 6 giờ", rows: [{ k: own ? "car" : "bus", text: `Rời ${originText}`, note: `${late ? `Ngày thường ${roadText}, ngày lễ lâu hơn` : roadText.replace("đường", "Đường")}, ${deep ? "ăn trưa, ăn tối" : "ăn trưa"} dọc đường` }] });
      }
      d1.push({ name: deep ? "Tối" : arrive >= H(17) ? "Chiều tối" : "Chiều", when: came, rows: [...(roadHrs && (own || bus) ? [] : arrival), { k: "key", text: bike && !deep ? "Nhận phòng, nhận xe máy" : "Nhận phòng, nghỉ chân", note: inNote }] });
    }
    if (d1Slots.length > 1) d1.push(outing(d1Slots[0]));
    if (lunch) {
      d1.push({
        name: arrive >= H(11) ? "Ăn trưa" : "Trưa",
        rows: [{ k: "eat", text: "Bánh ướt lòng gà", note: late ? "Giờ trưa quán đông, có khi phải chờ bàn" : "" },
          ...(here ? [{ k: "bed", text: "Về nghỉ trưa", note: "" }] : [{ k: "key", text: "Nhận phòng, tắm rửa, ngủ một giấc", note: inNote }])],
      });
      meals.add("trua1");
    }
    const lastD1 = d1Slots.at(-1);
    if (arrive < H(17) || plan.slots[lastD1].rows.length) d1.push(outing(lastD1));
    if (!deep) {
      d1.push({ name: "Tối", rows: [{ k: "eat", text: "Lẩu gà lá é", note: "" }, ...market(0)] });
      meals.add("toi1");
    }
    daysOut.push(d1.filter((x) => x.rows.length));

    // CÁC NGÀY Ở GIỮA (nếu chuyến >= 3 ngày)
    for (let di = 1; di < days - 1; di++) {
      const dNum = di + 1;
      const midSlots = slotIdxByDay[di];
      const dm = [
        { name: "Sáng sớm", rows: [{ k: "eat", text: dNum === 2 ? "Bánh căn" : cfg.extraDayMeals.sang.name, note: "" }, ...lateBike(di)] },
        outing(midSlots[0]),
        { name: "Trưa", rows: [{ k: "eat", text: dNum === 2 ? "Nem nướng" : cfg.extraDayMeals.trua.name, note: "" }, { k: "bed", text: "Nghỉ trưa tại chỗ nghỉ", note: "" }] },
        outing(midSlots[1]),
        { name: "Tối", rows: [{ k: "eat", text: dNum === 2 ? "Bún hoặc cơm trong chợ" : cfg.extraDayMeals.toi.name, note: "" }, ...market(di)] },
      ];
      meals.add(`sang${dNum}`); meals.add(`trua${dNum}`); meals.add(`toi${dNum}`);
      daysOut.push(dm);
    }

    // NGÀY CUỐI (tách bạch bữa ăn/tham quan với thời điểm rời phố ra sân bay)
    const dLastNum = days;
    const lastSlots = slotIdxByDay[lastIdx];
    const rush = leave < H(8, 30); // đi luôn từ sáng sớm thì không gửi đồ lại
    const dLast = [
      {
        name: "Sáng sớm",
        rows: [
          ...(leave >= H(8, 30) ? [{ k: "eat", text: dLastNum === 2 ? "Bánh căn" : cfg.extraDayMeals.sang.name, note: "" }] : []),
          ...lateBike(lastIdx),
          ...(here ? [] : [{ k: "bag", text: rush ? (fly ? "Trả phòng sớm, chuẩn bị ra sân bay" : "Trả phòng sớm, chuẩn bị lên đường") : "Trả phòng, gửi lại đồ", note: `Hạn trả phòng ${clock(s.outAt)}` }]),
        ],
      },
      ...(lastSlots.length ? [outing(lastSlots[0])] : []),
    ];
    if (leave >= H(8, 30)) meals.add(`sang${dLastNum}`);
    const noonMeal = { k: "eat", text: dLastNum === 2 ? "Nem nướng" : cfg.extraDayMeals.trua.name, note: long ? "Đi luôn qua trưa, ghé ăn lúc nào tiện đường" : "" };
    if (leave < H(12, 30)) {
      dLast.push({ name: leave < H(9, 30) ? "Sáng" : "Trước trưa", when: gone, rows: [...(!rush ? pack : bike ? [{ k: "bike", text: "Trả xe máy", note: "" }] : []), ...home] });
    } else if (leave <= H(14, 15)) {
      dLast.push({ name: "Trưa", when: gone, rows: [noonMeal, ...pack, ...home] });
      meals.add(`trua${dLastNum}`);
    } else {
      dLast.push({ name: "Trưa", rows: [noonMeal] });
      meals.add(`trua${dLastNum}`);
      if (!long && lastSlots.length > 1) dLast.push(outing(lastSlots[1]));
      if (nightLeave) {
        dLast.push({ name: "Tối", when: gone, rows: [...pack, { k: "eat", text: dLastNum === 2 ? "Bún hoặc cơm trong chợ" : cfg.extraDayMeals.toi.name, note: "" }, ...market(lastIdx), ...home] });
        meals.add(`toi${dLastNum}`);
      } else {
        dLast.push({ name: afternoon(leave), when: gone, rows: [...pack, ...home] });
      }
    }
    daysOut.push(dLast.filter((x) => x.rows.length));
  }

  // Tới sớm, tới trễ thì chưa đi chưa biết: nhắc ngay ở buổi đầu thay vì bắt chọn trước
  if (!here && daysOut[0]?.length) {
    const first = slots.findIndex((x, i) => x.dayIdx === 0 && plan.slots[i].rows.length);
    const heed = { early: early && nights > 0, late: first < 0 ? "" : slots[first].name.toLowerCase() };
    if (heed.early || heed.late) daysOut[0][0].heed = heed;
  }

  const slow = groupSlowdown(st);
  const paceNote = slow.extraMin
    ? `Đã cộng thêm ${slow.extraMin} phút mỗi điểm vì ${[slow.young && "có trẻ nhỏ", slow.crowd && "nhóm đông người"].filter(Boolean).join(" và ")} (ước tính của Dạo Việt).`
    : "";

  const nightSkipped = st.p.includes(cfg.nightId) && !meals.has("cho");
  const leftIds = [
    ...plan.left.flatMap((u) => (u.both ? [u.id, "truclam"] : [u.id])),
    ...(nightSkipped ? [cfg.nightId] : []),
  ];

  return {
    invalid: false,
    errors: [],
    days: daysOut,
    left: leftIds,
    meals,
    early,
    lunchOnRoad: (!lunch && !here && !fly) || ((own || bus) && days > 1 && leave < H(12, 30)),
    dinnerOnRoad: deep,
    rideDays: days - (deep && days > 1 ? 1 : 0),
    long,
    mine,
    paceNote,
    base,
    hours: hrs,
    lists: plan.slots.map((x) => x.rows.map((r) => r.unit.id)),
    slotInfo: slots.map((x, i) => {
      const { over, shut } = plan.slots[i];
      return { day: x.dayIdx, name: x.name, tight: x.to - x.from < 60, over, shut: shut.length };
    }),
    fitIn: (slot, ids, id) => {
      const unit = (x) => units.find((u) => u.id === x), res = fitIn(usable(slots)[slot], ids.map(unit), unit(id), base, legOf, slots.length);
      return res && { ids: res.order.map((u) => u.id), cost: res.cost };
    },
  };
}

/* ---------- Khách tự đổi lịch: đụng tới nơi nào thì chỉ nơi đó đổi chỗ, các nơi khác giữ nguyên ---------- */
const packed = (plan, lists) => `${plan.long ? 1 : 0}:${lists.map((x) => x.join(".")).join("_")}`;

/** Thêm một nơi vào đúng buổi khách bấm. Trả về { p, xep }. */
export function putInto(st, plan, id, slot) {
  if (!plan.lists[slot]) return null;
  return { p: [...new Set([...st.p, id])], xep: packed(plan, plan.lists.map((x, i) => (i === slot ? [...x, id] : x))) };
}

/**
 * Muốn đổi buổi cho một nơi thì được những buổi nào. state: here (đang ở đây), ok (còn chỗ), swap (buổi đã kín, đổi chỗ với nơi `other` thì cả hai đều kịp), full (không kịp).
 * Chọn được thì kèm xep để ghi vào trạng thái. Thứ tự trong buổi do trang tự xếp cho ít đi đường nhất.
 */
export function slotChoices(plan, id) {
  const from = plan.lists.findIndex((x) => x.includes(id));
  if (from < 0) return [];
  const rest = plan.lists.map((x) => x.filter((y) => y !== id));
  const xepOf = (next) => packed(plan, rest.map((x, i) => next[i] || x));
  return plan.slotInfo.map((info, slot) => {
    const it = { slot, day: info.day, name: info.name, empty: !rest[slot].length };
    if (slot === from) return { ...it, state: "here" };
    if (info.tight) return null;
    const room = plan.fitIn(slot, rest[slot], id);
    if (room) return { ...it, state: "ok", xep: xepOf({ [slot]: room.ids }) };
    let best = null;
    for (const other of rest[slot]) {
      const a = plan.fitIn(slot, rest[slot].filter((x) => x !== other), id), b = a && plan.fitIn(from, rest[from], other);
      if (b && (!best || a.cost + b.cost < best.cost)) best = { other, cost: a.cost + b.cost, xep: xepOf({ [slot]: a.ids, [from]: b.ids }) };
    }
    return best ? { ...it, state: "swap", other: best.other, xep: best.xep } : { ...it, state: "full" };
  }).filter(Boolean);
}

/** Bỏ một nơi mà không xáo các nơi còn lại. Bỏ cáp treo thì Trúc Lâm vẫn đứng ở buổi đó. */
export function dropped(st, plan, id) {
  const stay = id === "cap-treo-da-lat" && paired(st.p) ? ["truclam"] : [];
  return {
    p: st.p.filter((x) => x !== id),
    m: st.m.filter((x) => x !== id),
    xep: packed(plan, plan.lists.map((x) => x.flatMap((y) => (y === id ? stay : [y])))),
  };
}

/** Vì sao một nơi không vào được lịch, và đổi gì thì kịp: { why, fix: { text, change } } */
export function explain(st, plan, id, cfg = DALAT_CONFIG) {
  if (!hasOwn(cfg.places, id)) return { why: "Địa danh không nằm trong cấu hình hiện tại.", fix: null };
  if (cfg.places[id].night) {
    return {
      why: tripDays(st) === 1 ? "Điểm này mở buổi tối, chuyến đi về sớm nên không kịp ghé." : "Tối đầu tới nơi đã khuya, hôm sau lại về trước tối nên không kịp ghé.",
      fix: { text: "Rời Đà Lạt buổi tối thì kịp", change: { di: H(21), xep: "" } },
    };
  }
  const dayG = effectiveDayType(st, cfg).g;
  const with2 = paired(st.p) && (id === "cap-treo-da-lat" || id === "truclam"), m = [...new Set([...st.m, id])];
  const better = (change) => { const r = schedule({ ...st, m, ...change }, 24, cfg); return !r.left.includes(id) && r.left.every((x) => plan.left.includes(x)); };
  const alone = !schedule({ ...st, p: with2 ? ["cap-treo-da-lat", "truclam"] : [id], m: [], xep: "" }, 6, cfg).left.length;
  const seen = plan.lists.flat().filter((x) => !st.m.includes(x));
  const swap = alone && [...seen].sort((a, b) => visit(st, b, cfg).play - visit(st, a, cfg).play).slice(0, 5).map((x) => [x, { p: st.p.filter((y) => y !== x) }]).find(([, change]) => better(change));
  const u = visit(st, id, cfg), need = (with2 ? visit(st, "truclam", cfg).play + RIDE : u.play) + u.wait + 2 * legRange(stayBase(st, cfg), at(id), cfg.when[dayG].jam)[1];
  const open = openingHours(cfg.places[id], openType(st, cfg));
  const days = tripDays(st);
  const why = alone
    ? `${days === 2 ? "Hai" : days} ngày đã kín giờ${st.m.length ? " (ưu tiên giữ các nơi gắn sao)" : ""}.`
    : `Mở cửa ${clock(open[0][0])} đến ${clock(open.at(-1)[1])}, cả đi lẫn ghé mất chừng ${lasts(need)}. Không buổi nào đủ.`;

  const addDayChange = isValidIsoDate(st.ngay) && tripNights(st) < MAX_NIGHTS
    ? { ngayve: shiftIsoDate(st.ngay, tripNights(st) + 1), gm: 0 }
    : null;

  const other = [
    st.nd !== "nhieu" && ["Ghé nhanh hơn thì kịp", { nd: "nhieu" }],
    (st.x === "sang" || st.x === "rieng") && !st.den && !nearRoad(st, cfg) && !cfg.origins[st.tu]?.overDay && ["Đi xe đêm thì kịp", { x: "dem", di: 0 }],
    dayG !== "thuong" && !st.ngay && ["Đi ngày thường thì kịp", { g: "thuong" }],
    addDayChange && ["Thêm 1 ngày thì kịp", addDayChange],
  ].filter(Boolean);

  const hit = swap ? [`Bỏ ${nameOf(swap[0])} thì kịp`, swap[1]] : other.find(([, change]) => better({ ...change, xep: "" }));
  if (hit) return { why, fix: { text: hit[0], change: { m, ...(swap ? {} : { xep: "" }), ...hit[1] } } };
  return { why, fix: alone && !st.m.includes(id) ? { text: "Xếp nơi này trước", change: { m, xep: "" } } : null };
}

export { km, PRESETS, ORIGINS, CHILD_HEIGHTS, CHILD_AGES, STAY_AREAS };
