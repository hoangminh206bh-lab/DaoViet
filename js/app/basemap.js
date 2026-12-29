// Dạo Việt — Nền bản đồ dùng chung cho trang Bản đồ, trang địa danh và lịch trình.
// Nhìn xa: nền địa hình không chữ trong img/ban-do/ (cắt từ Natural Earth, phạm vi công cộng, đã tô lại màu)
// + tên vùng và nhãn biển đảo của Việt Nam do trang tự đặt.
// Nhìn gần (từ mức 10): nền đường phố có tên đường, hồ, phường bằng tiếng Việt, xem duong-pho.js.
import { REGIONS, esc, regionById, regionName } from "./data.js";
import { t } from "./shell.js";
import { DAO, LANG_GIENG, VIET_NAM } from "./bien-gioi.js";

/* Ô ảnh có sẵn trong img/ban-do/{z}/{x}/{y}.webp: mức 5 phủ rộng để lót nền, mức 6 và 7 chỉ quanh Việt Nam. [[nam, tây], [bắc, đông]] */
const TERRAIN = [
  { minNativeZoom: 5, maxNativeZoom: 5, bounds: [[-31.9, 45.1], [61.5, 179.9]] },
  { minZoom: 6, minNativeZoom: 6, maxNativeZoom: 6, maxZoom: 6, bounds: [[-11.1, 84.4], [40.9, 134.9]] },
  { minZoom: 7, minNativeZoom: 7, maxNativeZoom: 7, bounds: [[2.9, 95.7], [29.5, 126.5]] },
];
const STREET_FROM = 10;
/* Nền đường phố chỉ phủ đất liền và các đảo gần bờ có trong trang. */
const STREET_BOUNDS = [[8.2, 102], [23.7, 109.8]];

export const VN_BOUNDS = [[7.0, 101.5], [24.2, 117.8]];

const SOVEREIGNTY = {
  vi: { hs: "Quần đảo Hoàng\u00a0Sa (Việt\u00a0Nam)", ts: "Quần đảo Trường\u00a0Sa (Việt\u00a0Nam)", sea: "Biển Đông" },
  en: { hs: "Hoang Sa Archipelago (Vietnam)", ts: "Truong Sa Archipelago (Vietnam)", sea: "East Sea (Biển Đông)" },
  zh: { hs: "Hoang Sa (Vietnam)", ts: "Truong Sa (Vietnam)", sea: "Biển Đông" },
  ko: { hs: "호앙사 군도 (베트남)", ts: "쯔엉사 군도 (베트남)", sea: "Biển Đông (비엔동)" },
  ja: { hs: "ホアンサ諸島（ベトナム）", ts: "チュオンサ諸島（ベトナム）", sea: "Biển Đông（ビエンドン）" },
};

/* Vùng quen tên đặt nhãn trước; vùng còn lại chỉ hiện khi còn chỗ trống. */
const FIRST = ["ha-noi", "da-nang", "tp-ho-chi-minh", "da-lat", "hue", "nha-trang", "ha-giang", "ha-long", "can-tho", "phu-quoc"];

function label(L, layer, latlng, cls, html, size) {
  L.marker(latlng, {
    interactive: false, keyboard: false,
    icon: L.divIcon({ className: "", html: `<div class="${cls}">${html}</div>`, iconSize: size, iconAnchor: [size[0] / 2, size[1] / 2] }),
  }).addTo(layer);
}

/* Ẩn tên vùng nào đè lên nhãn đã đặt trước; nhãn biển đảo luôn giữ. */
function cull(layer, showRegions) {
  const placed = [];
  layer.eachLayer((m) => {
    const el = m.getElement()?.firstElementChild;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const hit = el.classList.contains("map-region-label") && (!showRegions ||
      placed.some((a) => b.left < a.right + 6 && b.right + 6 > a.left && b.top < a.bottom + 2 && b.bottom + 2 > a.top));
    el.style.visibility = hit ? "hidden" : "";
    if (!hit) placed.push(b);
  });
}

/** Tô nổi Việt Nam: đất liền và các đảo màu vàng nắng có viền xanh đậm, các nước quanh đó phủ mờ. Tới mức có nền đường phố thì cất đi. */
function highlight(map) {
  const L = window.L;
  const pane = map.createPane("nuoc");
  pane.style.zIndex = 220;
  pane.style.pointerEvents = "none";
  const base = { renderer: L.svg({ pane: "nuoc", padding: .4 }), pane: "nuoc", interactive: false };
  const land = L.polygon(VIET_NAM, { ...base, color: "#0f4a3a", weight: 1.8, fillColor: "#ffc233", fillOpacity: .52, lineJoin: "round" });
  const layer = L.layerGroup([
    L.polygon(LANG_GIENG, { ...base, stroke: false, fillColor: "#ece7da", fillOpacity: .8 }),
    L.polygon(VIET_NAM, { ...base, color: "#fffdf5", weight: 6, opacity: .75, fill: false, lineJoin: "round" }),
    land,
    ...DAO.map((at) => L.circleMarker(at, { ...base, radius: 2.6, color: "#0f4a3a", weight: 1.3, fillColor: "#ffc233", fillOpacity: 1 })),
  ]);
  // Càng phóng gần thì càng nhạt, vì lúc đó cả khung đã là Việt Nam
  const sync = () => {
    const z = map.getZoom();
    if (z >= STREET_FROM) { layer.remove(); return; }
    layer.addTo(map);
    land.setStyle({ fillOpacity: z <= 6 ? .52 : z === 7 ? .36 : .24 });
  };
  map.on("zoomend", sync);
  map.whenReady(sync);
}

/* Hình vẽ trên biển, chỉ thấy khi nhìn xa; đặt tránh nhãn Hoàng Sa, Trường Sa và tên vùng. [vĩ độ, kinh độ, hình] */
const SEA_ART = [
  [18.4, 113.0, "thuyen"], [18.7, 116.9, "la-ban"], [11.5, 111.2, "ca-voi"], [12.2, 115.9, "thung"],
  [7.0, 109.4, "thuyen"], [7.6, 102.2, "thung"], [15.5, 117.4, "mua"], [20.8, 114.2, "mua"],
];
const ART_UNTIL = 8;

/** Trang trí bản đồ: hình trên biển, khung viền và cảnh nhỏ ở góc. Hình đổi theo Noel, Tết hay ngày thường trong festive.css. */
function decorate(map) {
  const L = window.L;
  const box = map.getContainer();
  map.createPane("art").style.zIndex = 250;
  const art = L.layerGroup(SEA_ART.map(([lat, lng, name]) => L.marker([lat, lng], {
    pane: "art", interactive: false, keyboard: false,
    icon: L.divIcon({ className: `map-art map-art--${name}`, iconSize: [0, 0] }),
  })));
  const frame = document.createElement("div");
  frame.className = "map-frame";
  frame.setAttribute("aria-hidden", "true");
  frame.innerHTML = '<div class="map-frame__corner"></div>';
  box.append(frame);
  box.classList.toggle("is-small", box.clientWidth < 560);
  const sync = () => {
    const z = map.getZoom();
    if (z <= ART_UNTIL) art.addTo(map); else art.remove();
    box.style.setProperty("--art", String(Math.min(1.7, 0.62 * 1.45 ** (z - 5))));
  };
  map.on("zoomend", sync);
  map.whenReady(sync);
  // Mở khung thông tin thì cất khung viền để không che chữ
  map.on("popupopen", () => frame.classList.add("is-away"));
  map.on("popupclose", () => frame.classList.remove("is-away"));
}

/** Chỉnh khung nhìn cho đủ các ghim, ghim nào rơi vào cảnh nhỏ ở góc hay nút phóng thì dời cả khung sang phải. */
export function fitPins(map, points, maxZoom) {
  const box = map.getContainer();
  const small = box.clientWidth < 560;
  const fit = (left) => map.fitBounds(points, { paddingTopLeft: [left, 40], paddingBottomRight: [40, 34], maxZoom, animate: false });
  fit(40);
  // Cỡ cảnh nhỏ ở góc theo .map-frame__corner trong festive.css
  const bare = (document.documentElement.dataset.fest || "off") === "off" || (small && box.classList.contains("map-canvas"));
  const w = bare ? 0 : small ? 84 : 140, h = w * 0.73;
  const hidden = points.some((at) => {
    const p = map.latLngToContainerPoint(at);
    return (p.x < w + 16 && p.y > box.clientHeight - h - 16) || (p.x < 66 && p.y < 150);
  });
  if (hidden) fit(Math.max(74, w + 20));
}

/** regionsFrom: từ mức phóng nào thì hiện tên vùng (trang Bản đồ tự ghi tên vùng ở mức xa hơn). */
export function addBaseMap(map, lang, { regionsFrom = 0 } = {}) {
  const L = window.L;
  // Leaflet ghi nhãn nút bằng tiếng Anh, nên dựng lại nút phóng to, thu nhỏ theo ngôn ngữ đang đọc
  if (map.zoomControl) {
    const { position } = map.zoomControl.options;
    map.zoomControl.remove();
    map.zoomControl = L.control.zoom({ position, zoomInTitle: t("map.in"), zoomOutTitle: t("map.out") }).addTo(map);
  }
  map.on("popupopen", (e) => e.popup.getElement()?.querySelector(".leaflet-popup-close-button")?.setAttribute("aria-label", t("close")));
  map.attributionControl?.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noreferrer">Leaflet</a>');
  TERRAIN.forEach((o, i) => L.tileLayer("./img/ban-do/{z}/{x}/{y}.webp", { maxZoom: 17, zIndex: i + 1, ...o }).addTo(map));
  let streets = null;
  const near = () => {
    if (map.getZoom() < STREET_FROM || streets) return;
    streets = import("./duong-pho.js").then((m) => m.addStreets(map, { minZoom: STREET_FROM, maxZoom: 17, bounds: STREET_BOUNDS }))
      .then((ok) => { if (!ok) streets = null; });
  };
  map.on("zoomend", near);
  map.whenReady(near);

  highlight(map);

  const s = SOVEREIGNTY[lang] || SOVEREIGNTY.vi;
  const labels = L.layerGroup();
  label(L, labels, [16.5, 112.5], "map-sovereignty-label", `★ ${esc(s.hs)}`, [106, 50]);
  label(L, labels, [9.6, 113.2], "map-sovereignty-label", `★ ${esc(s.ts)}`, [106, 50]);
  label(L, labels, [13.4, 112.9], "map-sea-label", esc(s.sea).replace(/ ?(?=[(（])/, "<br>"), [140, 36]);
  const rest = REGIONS.map((r) => r.id).filter((id) => !FIRST.includes(id));
  [...FIRST, ...rest].map(regionById).filter((r) => r?.center).forEach((r) => {
    label(L, labels, [r.center[0], r.center[1]], "map-region-label", esc(regionName(r, lang)), [90, 16]);
  });

  /* Nền đường phố đã có sẵn tên nên tới mức đó thì cất nhãn vùng đi. */
  const sync = () => {
    if (map.getZoom() < STREET_FROM) {
      if (!map.hasLayer(labels)) labels.addTo(map);
      requestAnimationFrame(() => { if (map.hasLayer(labels)) cull(labels, map.getZoom() >= regionsFrom); });
    } else if (map.hasLayer(labels)) labels.remove();
  };
  map.on("zoomend", sync);
  map.whenReady(sync);
  decorate(map);
}

/** Ghim có tên, đặt đúng chỗ của địa danh. */
export function namedPin(latlng, name, [edge, color]) {
  const L = window.L;
  return L.marker(latlng, {
    title: name,
    icon: L.divIcon({
      className: "",
      html: `<svg class="map-pin" viewBox="0 0 32 42" width="32" height="42" aria-hidden="true"><path d="M16 41C16 41 30 25.6 30 15.6A14 14 0 0 0 2 15.6C2 25.6 16 41 16 41Z" fill="${esc(color)}" stroke="${esc(edge)}" stroke-width="2.5"/><circle cx="16" cy="15.5" r="5" fill="${esc(edge)}"/></svg>`,
      iconSize: [32, 42], iconAnchor: [16, 41],
    }),
  }).bindTooltip(esc(name), { permanent: true, direction: "top", offset: [0, -42], className: "map-pin-name" });
}
