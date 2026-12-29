// Dạo Việt — Nền đường phố khi phóng gần. Dữ liệu OpenStreetMap, lấy từ OpenFreeMap (miễn phí, cho dùng thương mại,
// phải ghi nguồn trên bản đồ: https://openfreemap.org/tos/). Vẽ bằng thư viện protomaps-leaflet trong libs/.
// Tệp này chỉ được tải khi người xem phóng tới mức có đường phố. Không vẽ đường ranh giới, tránh hiện ranh giới sai trên biển.
const TILEJSON = "https://tiles.openfreemap.org/planet";
const CREDIT = '<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';
const FONT = "'Be Vietnam Pro', sans-serif";

let ready = null;
function load() {
  ready ??= Promise.all([
    new Promise((done, fail) => {
      const s = document.createElement("script");
      s.src = "./libs/protomaps-leaflet/protomaps-leaflet.js";
      s.onload = () => done(window.protomapsL);
      s.onerror = () => fail(new Error("Không tải được thư viện bản đồ"));
      document.head.append(s);
    }),
    fetch(TILEJSON).then((r) => { if (!r.ok) throw new Error("OpenFreeMap " + r.status); return r.json(); }),
  ]).catch((err) => { ready = null; throw err; });
  return ready;
}

/* Độ rộng nét đổi dần theo mức phóng: [[mức, rộng], ...] */
const grow = (stops) => (z) => {
  if (z <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [z1, w1] = stops[i], [z0, w0] = stops[i - 1];
    if (z <= z1) return w0 + (w1 - w0) * (z - z0) / (z1 - z0);
  }
  return stops[stops.length - 1][1];
};
const cls = (...names) => (_, f) => names.includes(f.props.class);

function rules(P) {
  const fill = (dataLayer, color, filter, more = {}) => ({ dataLayer, filter, symbolizer: new P.PolygonSymbolizer({ fill: color }), ...more });
  const line = (dataLayer, color, width, filter, more = {}) => ({ dataLayer, filter, symbolizer: new P.LineSymbolizer({ color, width: grow(width), lineCap: "round", lineJoin: "round" }), ...more });
  const big = [[10, 1.6], [13, 3.4], [15, 7], [17, 14]], mid = [[10, .9], [13, 2.4], [15, 5.5], [17, 12]], small = [[13, .8], [15, 3], [17, 8]];
  const edge = (w) => w.map(([z, n]) => [z, n + (z < 13 ? 1 : 2)]);
  const road = (names, color, side, width, minzoom) => [
    line("transportation", side, edge(width), cls(...names), { minzoom }),
    line("transportation", color, width, cls(...names), { minzoom }),
  ];
  const paintRules = [
    fill("landcover", "#dbe6c4", cls("wood", "forest")),
    fill("landcover", "#e9ecd2", cls("grass", "farmland")),
    fill("landcover", "#f6ecc9", cls("sand")),
    fill("park", "#d9e7c2"),
    fill("landuse", "#efe6d8", cls("residential", "suburb", "neighbourhood")),
    fill("landuse", "#ece3ea", cls("hospital", "school", "university", "college"), { minzoom: 13 }),
    fill("water", "#a9dcec"),
    line("waterway", "#a9dcec", [[10, .8], [14, 2], [17, 5]]),
    fill("building", "#e2d8c8", undefined, { minzoom: 15 }),
    line("transportation", "#cdbfa9", [[14, .7], [17, 1.8]], cls("path", "track"), { minzoom: 14 }),
    line("transportation", "#b9b1a6", [[11, .8], [17, 2]], cls("rail"), { minzoom: 11 }),
    ...road(["minor", "service"], "#ffffff", "#ddd0bc", small, 13),
    ...road(["tertiary"], "#ffffff", "#d9c9b1", mid, 11),
    ...road(["secondary"], "#fff0c9", "#dcc08a", mid, 10),
    ...road(["primary"], "#ffdf9c", "#d8ab5c", big, 10),
    ...road(["motorway", "trunk"], "#f6b98c", "#cf8457", big, 10),
  ];

  const names = ["name:vi", "name:latin", "name"];
  const text = (weight, size, color, more = {}) => ({ labelProps: names, fontFamily: FONT, fontWeight: weight, fontSize: size, fill: color, stroke: "#fffdf7", width: 3, lineHeight: 1.25, ...more });
  const place = (kinds, minzoom, maxzoom, ...style) => ({ dataLayer: "place", filter: cls(...kinds), minzoom, maxzoom, sort: (a, b) => (a.rank ?? 99) - (b.rank ?? 99), symbolizer: new P.CenteredTextSymbolizer(text(...style)) });
  const street = (kinds, minzoom, size) => ({ dataLayer: "transportation_name", filter: cls(...kinds), minzoom, symbolizer: new P.LineLabelSymbolizer(text(500, size, "#6b4a2c")) });
  const labelRules = [
    place(["city"], 8, 14, 600, 16, "#23352c"),
    place(["town"], 9, 15, 600, 14, "#23352c"),
    place(["suburb", "quarter"], 11, 17, 500, 12, "#4b5750"),
    place(["village"], 11, 17, 500, 12, "#4b5750"),
    { dataLayer: "water_name", minzoom: 10, symbolizer: new P.CenteredTextSymbolizer(text(500, 12, "#2f6f86", { fontStyle: "italic" })) },
    street(["motorway", "trunk", "primary"], 12, 11),
    street(["secondary", "tertiary"], 13, 11),
    { dataLayer: "poi", minzoom: 15, filter: (z, f) => f.props.rank <= (z >= 17 ? 25 : 8), sort: (a, b) => (a.rank ?? 99) - (b.rank ?? 99), symbolizer: new P.CenteredTextSymbolizer(text(400, 11, "#5a5f58")) },
    street(["minor"], 15, 11),
    place(["neighbourhood", "hamlet"], 14, 18, 400, 11, "#6a746d"),
  ];
  return { paintRules, labelRules };
}

/** Thêm nền đường phố vào bản đồ. Mạng lỗi thì giữ nguyên nền xa, bản đồ vẫn dùng được. */
export async function addStreets(map, { minZoom, maxZoom, bounds }) {
  try {
    const [P, info] = await load();
    const fonts = ["400 12px", "500 12px", "600 14px"].map((f) => document.fonts.load(`${f} ${FONT}`, "Đà Lạt"));
    P.leafletLayer({
      url: info.tiles[0], maxDataZoom: info.maxzoom, minZoom, maxZoom, bounds, attribution: CREDIT, className: "map-street", zIndex: 5,
      backgroundColor: "#f3eee2", tasks: fonts, ...rules(P),
    }).addTo(map);
    return true;
  } catch (err) {
    console.warn("Dạo Việt: chưa tải được nền đường phố,", err.message);
    return false;
  }
}
