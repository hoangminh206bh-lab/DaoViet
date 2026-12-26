// Dạo Việt — International Visitor Guide (Unified Editorial Shell, 5 languages)
import {
  PLACES,
  REGIONS,
  esc,
  hero,
  loadCoreData,
  loadPlace,
  matchPlace,
  norm,
  placeById,
  placeName,
  placeShort,
  placesOfRegion,
  regionById,
  regionHero, focusStyle,
  regionName,
  thumb,
  tx,
} from "./data.js";
import { favBtnHtml, icon, initShell, noPhotoArt, observeReveals, selectBtnHtml, setTheme, showLoadError, t } from "./shell.js";
import { favStore, langStore } from "./store.js";

const CURATED_REGIONS = [
  { legacy: "dalat", id: "da-lat", cover: "./images/final/dalat-mist-desktop.webp", uiKey: "dalat", descKey: "dalatDesc" },
  { legacy: "vung-tau", id: "vung-tau", cover: "./images/final/vung-tau-sunset-desktop.webp", uiKey: "vt", descKey: "vtDesc" },
  { legacy: "ha-giang", id: "ha-giang", cover: "./images/ha-giang/hero.webp", uiKey: "hg", descKey: "hgDesc" },
  { legacy: "phan-thiet", id: "phan-thiet", cover: "./images/phan-thiet/hero.webp", uiKey: "pt", descKey: "ptDesc" },
];

const VI_UI = {
  rightsNote: "Giấy phép ảnh không xác nhận riêng quyền đối với tác phẩm xuất hiện trong ảnh.",
  home: "Tổng quan",
  regions: "Bốn vùng chọn lọc",
  title: "Việt Nam, theo nhịp riêng của bạn",
  tagline: "Ấn bản cẩm nang chọn lọc · 5 ngôn ngữ",
  intro: "Khám phá {count} địa danh tiêu biểu ở Đà Lạt, Vũng Tàu, Hà Giang và Phan Thiết — hoặc mở toàn bộ 245 địa danh thuộc 31 vùng đất.",
  explore: "Khám phá vùng đất",
  browseAll: "Xem tất cả 31 vùng đất",
  all: "Tất cả điểm đến",
  dalat: "Đà Lạt",
  vt: "Vũng Tàu",
  hg: "Hà Giang",
  pt: "Phan Thiết",
  dalatDesc: "Rừng thông, mặt hồ, đồi chè và kiến trúc di sản giữa cao nguyên.",
  vtDesc: "Mũi đá, hai bờ biển và ký ức kiến trúc của thành phố biển.",
  hgDesc: "Đèo đá vôi, hẻm vực xanh ngọc, phố cổ và thung lũng ruộng bậc thang.",
  ptDesc: "Bãi biển lộng gió, đồi cát trắng đỏ, làng chài và tháp Chăm cổ.",
  places: "Địa danh nổi bật",
  search: "Tìm địa danh",
  searchPlaceholder: "Nhập tên địa danh bằng tiếng Việt hoặc ngôn ngữ khác…",
  noResults: "Không có địa danh phù hợp. Hãy thử từ khóa khác.",
  countResults: "Kết quả phù hợp",
  place: "Xem điểm đến",
  localName: "Tên tiếng Việt · tiện tra bản đồ và biển chỉ dẫn",
  tip: "Lưu ý trước khi đi",
  details: "Mở trang chi tiết đầy đủ",
  map: "Tìm trên Google Maps",
  mapNote: "Tìm theo tên địa danh, không phải lối vào hay chỉ đường đã xác minh.",
  add: "Đưa vào lịch trình",
  favorites: "Địa danh yêu thích",
  emptyFavorites: "Chưa có địa danh yêu thích nào.",
  storageNote: "Danh sách yêu thích được đồng bộ ngay trên trình duyệt này.",
  planner: "Lập lịch trình",
  plannerDesc: "Sắp xếp địa danh theo ngày, dự toán chi phí và mở chỉ đường Google Maps trên công cụ Chuyến đi của Dạo Việt.",
  openPlanner: "Mở công cụ Lập chuyến đi",
  plannerSteps: "Chọn các điểm đến bạn thích, bấm mở Chuyến đi để phân bổ theo ngày, ghi chú và in lịch trình.",
  plannerNotice: "Trang này chọn {count} địa danh tiêu biểu của 4 vùng, có đủ 5 ngôn ngữ. Mở trang Khám phá để xem cả 245 địa danh thuộc 31 vùng.",
  coast: "Hành trình ven biển",
  coastDesc: "Đọc bán đảo Vũng Tàu qua ba góc nhìn: núi và mũi đá, hai bờ biển và ký ức phố biển.",
  coastOpen: "Mở Hành trình ven biển",
  ridge: "Núi và mũi đá",
  ridgeDesc: "Nhìn sự tiếp nối giữa Núi Nhỏ và mũi đá phía nam bán đảo.",
  shore: "Hai bờ biển",
  shoreDesc: "So sánh Bãi Sau mở ra biển đông và Bãi Trước ôm vịnh phía tây.",
  heritage: "Ký ức phố biển",
  heritageDesc: "Đối chiếu không gian đình làng biển với biệt thự trên sườn Núi Lớn.",
  fullCoast: "Xem tất cả địa danh Vũng Tàu",
  noRoute: "Các chủ đề mang tính gợi mở không gian, không phải tuyến đường chỉ dẫn.",
  sources: "Nguồn ảnh và ghi công",
  heroCredits: "Ghi công ảnh bìa",
  photoNote: "Ảnh sử dụng từ bộ tư liệu thực tế của Dạo Việt; ảnh tư liệu có thể khác hiện trạng hiện tại.",
  check: "Kiểm tra lại giờ mở cửa, giá vé, thời tiết và lối vào trực tiếp trước khi đi.",
  back: "Quay lại",
  contact: "Liên hệ Dạo Việt",
  openRegionFull: "Mở trang vùng đầy đủ",
  unknown: "Không tìm thấy địa danh này. Hãy quay lại danh sách điểm đến.",
  photoZoom: "Phóng to ảnh",
};

const BROWSE_ALL_LABEL = {
  vi: "Xem tất cả 31 vùng đất",
  en: "Browse all 31 regions",
  zh: "浏览全部 31 个地区",
  ko: "전체 31개 지역 둘러보기",
  ja: "全31地域を見る",
};

const OPEN_REGION_FULL = {
  vi: "Mở trang vùng đầy đủ",
  en: "Full region page",
  zh: "打开完整地区页面",
  ko: "전체 지역 페이지 열기",
  ja: "地域の詳細ページを開く",
};

const COVER_CREDITS_HTML = `
  <li><strong>Đà Lạt (cover):</strong> <a href="https://www.pexels.com/photo/misty-pine-forest-in-da-l-t-vietnam-31013295/" target="_blank" rel="noreferrer">Nguyên Đoàn / Pexels</a> · <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels License</a></li>
  <li><strong>Vũng Tàu (cover):</strong> <a href="https://www.pexels.com/photo/sunset-over-the-ocean-in-vung-tau-vietnam-35372427/" target="_blank" rel="noreferrer">Duy Quang / Pexels</a> · <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels License</a></li>
  <li><strong>Hà Giang (cover):</strong> <a href="https://commons.wikimedia.org/wiki/File:Mapileng_mountains.jpg" target="_blank" rel="noreferrer">NKSTTSSHNVN / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></li>
  <li><strong>Phan Thiết (cover):</strong> <a href="https://commons.wikimedia.org/wiki/File:Mui_Ne_-_White_sanddunes.JPG" target="_blank" rel="noreferrer">Chris Blackhead / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a></li>
`;

const CAVEAT_IDS = new Set(["tuong-chua-kito-vua", "thap-quang-truong-tam-thang"]);

let creditsByPlace = new Map();
let searchText = "";
let detailCache = new Map();

const dvKey = (lang) => (lang === "zh" ? "zh-Hans" : lang);

function getUi(lang) {
  const raw = window.DV_INTERNATIONAL?.ui?.[dvKey(lang)];
  if (!raw || lang === "vi") return VI_UI;
  return {
    ...VI_UI,
    ...raw,
    browseAll: BROWSE_ALL_LABEL[lang] || BROWSE_ALL_LABEL.en,
    openRegionFull: OPEN_REGION_FULL[lang] || OPEN_REGION_FULL.en,
    photoZoom: t("detail.open") || "Zoom",
  };
}

function normalizeRegionId(raw) {
  if (!raw) return "";
  if (raw === "dalat") return "da-lat";
  return raw;
}

function regionParamValue(canonicalId) {
  return canonicalId === "da-lat" ? "dalat" : canonicalId;
}

function routeUrl(params = {}, lang = langStore.get()) {
  const sp = new URLSearchParams();
  sp.set("lang", dvKey(lang));
  for (const [k, v] of Object.entries(params)) {
    if (v) sp.set(k, v);
  }
  return `./international.html?${sp.toString()}`;
}

function getState() {
  const sp = new URLSearchParams(location.search);
  const rawRegion = sp.get("region") || "";
  const placeId = sp.get("place") || "";
  const viewRaw = sp.get("view") || "";
  const view = ["coastal", "favorites", "planner", "contact"].includes(viewRaw) ? viewRaw : "";
  let regionId = normalizeRegionId(rawRegion);
  if (placeId && !regionId) {
    const p = placeById(placeId);
    if (p) regionId = p.r;
  }
  return { rawRegion, regionId, placeId, view };
}

function intlEntry(place, lang) {
  const intlPlaces = window.DV_INTERNATIONAL?.places || {};
  const tr = intlPlaces[place.id]?.[dvKey(lang)];
  // Tiếng Anh lấy tên và mô tả ngắn từ kho chính để mọi trang nói cùng một câu.
  if (lang === "en" && place.se) return { name: placeName(place, lang), desc: placeShort(place, lang), tip: tr?.[2] || "" };
  const name = (Array.isArray(tr) && tr[0]) || placeName(place, lang);
  const desc = (Array.isArray(tr) && tr[1]) || placeShort(place, lang);
  const tip = (Array.isArray(tr) && tr[2]) || "";
  return { name, desc, tip };
}

function creditRowHtml(place, credit, lang, u) {
  if (!credit || !credit.author || !credit.sourceUrl) return "";
  const title = intlEntry(place, lang).name;
  const lic = credit.license && credit.licenseUrl
    ? ` · <a href="${esc(credit.licenseUrl)}" target="_blank" rel="noreferrer">${esc(credit.license)}</a>`
    : credit.license ? ` · ${esc(credit.license)}` : "";
  const mod = credit.modification ? ` · <span lang="vi">${esc(credit.modification)}</span>` : "";
  const caveat = CAVEAT_IDS.has(place.id) ? ` · <em>${esc(u.rightsNote)}</em>` : "";
  return `<li><strong>${esc(title)}:</strong> ${esc(credit.author)} · <a href="${esc(credit.sourceUrl)}" target="_blank" rel="noreferrer">${esc(u.sources)}</a>${lic}${mod}${caveat}</li>`;
}

function subnavHtml(state, lang, u) {
  const links = [
    { label: u.home, href: routeUrl({}, lang), active: !state.regionId && !state.placeId && !state.view },
    ...CURATED_REGIONS.map((c) => ({
      label: u[c.uiKey] || regionName(regionById(c.id), lang),
      href: routeUrl({ region: c.legacy }, lang),
      active: state.regionId === c.id && !state.placeId && !state.view,
    })),
    { label: u.coast, href: routeUrl({ view: "coastal" }, lang), active: state.view === "coastal" },
    { label: u.favorites, href: routeUrl({ view: "favorites" }, lang), active: state.view === "favorites" },
    { label: u.planner, href: routeUrl({ view: "planner" }, lang), active: state.view === "planner" },
  ];
  return `<nav class="intl-subnav" aria-label="${esc(u.regions)}">
    <div class="wrap intl-subnav__inner no-scrollbar">
      ${links.map((l) => `<a class="intl-subnav__link" href="${esc(l.href)}"${l.active ? ' aria-current="page"' : ""}>${esc(l.label)}</a>`).join("")}
    </div>
  </nav>`;
}

function creditsBlockHtml(places, lang, u) {
  const placeCredits = places
    .map((p) => creditRowHtml(p, creditsByPlace.get(p.id), lang, u))
    .filter(Boolean)
    .join("");
  return `<section class="intl-credits wrap" id="intl-credits">
    <p class="text-mute" style="font-size:.86rem;margin-bottom:14px;">${esc(u.photoNote)}</p>
    <details>
      <summary>${esc(u.heroCredits)}${placeCredits ? ` &amp; ${esc(u.sources)}` : ""}</summary>
      <ul>
        ${COVER_CREDITS_HTML}
        ${placeCredits}
      </ul>
    </details>
  </section>`;
}

function placeCardHtml(p, lang, u) {
  const info = intlEntry(p, lang);
  const href = routeUrl({ region: regionParamValue(p.r), place: p.id }, lang);
  const imgSrc = p.img ? thumb(p.id) : "";
  return `<article class="intl-card reveal">
    <a class="intl-card__media" href="${esc(href)}" aria-label="${esc(info.name)}">
      ${imgSrc ? `<img src="${esc(imgSrc)}" width="${p.iw || 1200}" height="${p.ih || 800}" loading="lazy" decoding="async" alt="${esc(info.name)}">` : noPhotoArt()}
    </a>
    <div class="intl-card__body">
      <h3><a href="${esc(href)}">${esc(info.name)}</a></h3>
      ${lang !== "vi" ? `<p class="intl-viname" lang="vi">${esc(p.n)}</p>` : ""}
      <p class="intl-card__desc pretty">${esc(info.desc)}</p>
      <div class="intl-card__foot">
        <a class="btn btn-sm btn-solid" href="${esc(href)}">${esc(u.place)} ${icon("arrow", 14)}</a>
        <div class="intl-card__btns">
          ${selectBtnHtml(p.id)}
          ${favBtnHtml(p.id)}
        </div>
      </div>
    </div>
  </article>`;
}

function renderHome(root, state, lang, u) {
  const curatedIds = new Set(CURATED_REGIONS.map((c) => c.id));
  const curatedCount = PLACES.filter((p) => curatedIds.has(p.r)).length;
  const exploreHref = `./kham-pha.html?lang=${encodeURIComponent(dvKey(lang))}`;
  const plannerHref = `./chuyen-di.html?lang=${encodeURIComponent(dvKey(lang))}`;

  document.title = `${u.title} — Dạo Việt`;

  const regionCards = CURATED_REGIONS.map((c) => {
    const count = placesOfRegion(c.id).length;
    const title = u[c.uiKey] || regionName(regionById(c.id), lang);
    const desc = u[c.descKey] || "";
    const href = routeUrl({ region: c.legacy }, lang);
    const secondBtn = c.id === "vung-tau"
      ? `<a class="btn btn-sm" href="./hanh-trinh-ven-bien.html?lang=${encodeURIComponent(dvKey(lang))}">${esc(u.coast)}</a>`
      : `<a class="btn btn-sm" href="./vung-dat.html?r=${encodeURIComponent(c.id)}&amp;lang=${encodeURIComponent(dvKey(lang))}">${esc(u.openRegionFull)}</a>`;

    return `<article class="intl-region-card reveal">
      <a class="intl-region-card__media" href="${esc(href)}" aria-label="${esc(title)}">
        <img src="${esc(c.cover)}" loading="lazy" decoding="async" alt="${esc(title)}">
      </a>
      <div class="intl-region-card__body">
        <h3><a href="${esc(href)}">${esc(title)}</a></h3>
        <p class="intl-card__desc pretty">${esc(desc)}</p>
        <div class="intl-actions" style="margin-top:8px;">
          <a class="btn btn-sm btn-solid" href="${esc(href)}">${esc(u.explore)} · ${count}</a>
          ${secondBtn}
        </div>
      </div>
    </article>`;
  }).join("");

  root.innerHTML = `
    <section class="intl-hero on-dark">
      <img class="intl-hero__img" src="./images/final/dalat-mist-desktop.webp" alt="" fetchpriority="high">
      <div class="intl-hero__scrim" aria-hidden="true"></div>
      <div class="wrap intl-hero__body">
        <p class="eyebrow" style="color:rgba(255,255,255,.78);">${esc(u.tagline)}</p>
        <h1 class="intl-hero__title balance">${esc(u.title)}</h1>
        <p class="intl-hero__lead pretty">${esc(u.intro.replace("{count}", String(curatedCount)))}</p>
        <div class="intl-actions">
          <a class="btn btn-seal" href="#international-regions">${esc(u.explore)} <span aria-hidden="true">↓</span></a>
          <a class="btn btn-light" href="${esc(exploreHref)}">${esc(u.browseAll)} (${PLACES.length})</a>
          <a class="btn btn-light" href="${esc(plannerHref)}">${esc(u.planner)}</a>
        </div>
      </div>
    </section>
    ${subnavHtml(state, lang, u)}
    <section id="international-regions" class="wrap intl-section">
      <div class="intl-section__head">
        <div>
          <h2>${esc(u.regions)}</h2>
        </div>
        <a class="btn btn-sm" href="${esc(exploreHref)}">${esc(u.browseAll)} ${icon("arrow", 14)}</a>
      </div>
      <div class="intl-grid intl-grid--regions">${regionCards}</div>
      <p class="intl-notice">${esc(u.plannerNotice.replace("{count}", String(curatedCount)))}</p>
    </section>
    ${creditsBlockHtml([], lang, u)}
  `;
}

function renderList(root, state, lang, u) {
  const isFav = state.view === "favorites";
  const curated = CURATED_REGIONS.find((c) => c.id === state.regionId);
  const regObj = regionById(state.regionId);
  const title = isFav ? u.favorites : (curated ? u[curated.uiKey] : regionName(regObj, lang) || u.all);
  const lead = isFav ? u.storageNote : (curated ? u[curated.descKey] : regObj?.tagline || "");
  const coverImg = curated ? curated.cover : (regionHero(regObj) || "./images/final/dalat-mist-desktop.webp");
  const basePlaces = isFav
    ? PLACES.filter((p) => favStore.get().includes(p.id))
    : (state.regionId ? placesOfRegion(state.regionId) : PLACES);

  document.title = `${title} — Dạo Việt`;

  const headerHtml = isFav
    ? `<div class="wrap intl-detail-head">
        <a class="btn btn-sm" href="${esc(routeUrl({}, lang))}">${icon("left", 15)} ${esc(u.back)}</a>
        <h1 class="font-display" style="font-weight:400;font-size:clamp(2rem,4vw,3rem);margin-top:16px;">${esc(title)}</h1>
        <p class="text-ink-2" style="margin-top:8px;">${esc(lead)}</p>
      </div>`
    : `<section class="intl-hero on-dark">
        <img class="intl-hero__img" src="${esc(coverImg)}" alt="" fetchpriority="high" style="${focusStyle(coverImg)}">
        <div class="intl-hero__scrim" aria-hidden="true"></div>
        <div class="wrap intl-hero__body">
          <p class="eyebrow" style="color:rgba(255,255,255,.78);">${esc(u.regions)}</p>
          <h1 class="intl-hero__title">${esc(title)}</h1>
          ${lead ? `<p class="intl-hero__lead pretty">${esc(lead)}</p>` : ""}
          <div class="intl-actions">
            <a class="btn btn-seal" href="./chuyen-di.html?lang=${encodeURIComponent(dvKey(lang))}">${esc(u.planner)}</a>
            ${state.regionId === "vung-tau"
              ? `<a class="btn btn-light" href="./hanh-trinh-ven-bien.html?lang=${encodeURIComponent(dvKey(lang))}">${esc(u.coast)}</a>`
              : state.regionId
                ? `<a class="btn btn-light" href="./vung-dat.html?r=${encodeURIComponent(state.regionId)}&amp;lang=${encodeURIComponent(dvKey(lang))}">${esc(u.openRegionFull)}</a>`
                : ""}
          </div>
        </div>
      </section>`;

  root.innerHTML = `
    ${headerHtml}
    ${subnavHtml(state, lang, u)}
    <section class="wrap intl-section">
      <div class="intl-section__head">
        <h2>${esc(isFav ? u.favorites : u.places)}</h2>
        <p class="text-mute tabular" id="intl-count" role="status"></p>
      </div>
      <div class="intl-filter">
        <label for="intl-search" class="sr-only">${esc(u.search)}</label>
        <input type="search" id="intl-search" value="${esc(searchText)}" placeholder="${esc(u.searchPlaceholder)}">
      </div>
      <div class="intl-grid" id="intl-grid"></div>
    </section>
    ${creditsBlockHtml(basePlaces, lang, u)}
  `;

  const input = root.querySelector("#intl-search");
  const grid = root.querySelector("#intl-grid");
  const cnt = root.querySelector("#intl-count");

  const paintGrid = () => {
    const q = input.value.trim();
    searchText = q;
    const nq = norm(q);
    const list = isFav ? PLACES.filter((p) => favStore.get().includes(p.id)) : basePlaces;
    const filtered = !nq
      ? list
      : list.filter((p) => {
          if (matchPlace(p, q, lang) > 0) return true;
          const info = intlEntry(p, lang);
          return norm(`${info.name} ${info.desc} ${p.n}`).includes(nq);
        });
    cnt.textContent = `${u.countResults}: ${filtered.length}`;
    grid.innerHTML = filtered.length
      ? filtered.map((p) => placeCardHtml(p, lang, u)).join("")
      : `<p class="text-ink-2">${esc(isFav && !list.length ? u.emptyFavorites : u.noResults)}</p>`;
    observeReveals(grid);
  };

  input.addEventListener("input", paintGrid);
  paintGrid();
}

async function renderDetail(root, state, lang, u) {
  const p = placeById(state.placeId);
  if (!p) {
    document.title = `Dạo Việt`;
    root.innerHTML = `
      ${subnavHtml(state, lang, u)}
      <section class="wrap intl-detail-head">
        <h1 class="font-display" style="font-weight:400;font-size:2rem;">${esc(u.unknown)}</h1>
        <div class="intl-actions">
          <a class="btn btn-solid" href="${esc(routeUrl({}, lang))}">${icon("left", 15)} ${esc(u.regions)}</a>
          <a class="btn" href="./kham-pha.html?lang=${encodeURIComponent(dvKey(lang))}">${esc(u.browseAll)}</a>
        </div>
      </section>
      ${creditsBlockHtml([], lang, u)}
    `;
    return;
  }

  let full = detailCache.get(p.id);
  if (!full) {
    try {
      full = await loadPlace(p.id);
      if (full) detailCache.set(p.id, full);
    } catch {
      full = null;
    }
  }

  const info = intlEntry(p, lang);
  const regObj = regionById(p.r);
  const curated = CURATED_REGIONS.find((c) => c.id === p.r);
  const regLabel = curated ? u[curated.uiKey] : regionName(regObj, lang);
  const backHref = routeUrl({ region: regionParamValue(p.r) }, lang);
  const fullDetailHref = `./dia-danh.html?id=${encodeURIComponent(p.id)}&lang=${encodeURIComponent(dvKey(lang))}`;
  const plannerAddHref = `./chuyen-di.html?add=${encodeURIComponent(p.id)}&lang=${encodeURIComponent(dvKey(lang))}`;
  const mapsQuery = full?.mapsQuery || `${p.n}, ${regObj?.name || ""}, Việt Nam`;
  const mapsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  const description = info.desc || (full?.intro ? tx(full.intro, full, lang) : placeShort(p, lang));
  const photoSrc = full?.image?.file ? `./img/${full.image.file}` : (p.img ? hero(p.id) : "");
  const photoCredit = full?.image || creditsByPlace.get(p.id);
  const creditHtml = creditRowHtml(p, photoCredit, lang, u);

  document.title = `${info.name} — Dạo Việt`;

  root.innerHTML = `
    ${subnavHtml(state, lang, u)}
    <div class="wrap intl-detail-head">
      <a class="btn btn-sm" href="${esc(backHref)}">${icon("left", 15)} ${esc(u.back)} · ${esc(regLabel)}</a>
    </div>
    <section class="wrap intl-detail-grid">
      <div class="intl-detail-copy">
        <p class="eyebrow text-seal">${esc(regLabel)}</p>
        <h1 class="balance">${esc(info.name)}</h1>
        ${lang !== "vi" ? `<p class="text-mute" style="margin-top:8px;font-size:.9rem;">${esc(u.localName)}: <strong lang="vi" style="color:var(--ink);">${esc(p.n)}</strong></p>` : ""}
        <p class="pretty" style="margin-top:16px;font-size:1.05rem;color:var(--ink-2);">${esc(description)}</p>
        ${info.tip ? `<div class="intl-detail-box">
          <h2>${esc(u.tip)}</h2>
          <p class="pretty text-ink-2">${esc(info.tip)}</p>
        </div>` : ""}
        <p class="text-mute" style="margin-top:14px;font-size:.88rem;">${esc(u.check)}</p>
        <div class="intl-actions">
          <a class="btn btn-seal" href="${esc(plannerAddHref)}">${esc(u.add)} ${icon("arrow", 15)}</a>
          ${selectBtnHtml(p.id, { label: true })}
          ${favBtnHtml(p.id, { label: true })}
        </div>
        <div class="intl-actions" style="margin-top:12px;">
          <a class="btn btn-solid" href="${esc(fullDetailHref)}">${esc(u.details)} ${icon("arrow", 15)}</a>
          <a class="btn" href="${esc(mapsHref)}" target="_blank" rel="noreferrer">${icon("pin", 15)} ${esc(u.map)}</a>
        </div>
        <p class="text-mute" style="margin-top:10px;font-size:.82rem;">${esc(u.mapNote)}</p>
      </div>

      <figure class="intl-detail-figure">
        ${photoSrc ? `<button type="button" style="display:block;width:100%;" data-action="lightbox" data-src="${esc(photoSrc)}" data-cap="${esc(info.name)}" aria-label="${esc(`${u.photoZoom}: ${info.name}`)}">
          <img src="${esc(photoSrc)}" width="${full?.image?.w || p.iw || 1400}" height="${full?.image?.h || p.ih || 930}" fetchpriority="high" alt="${esc(info.name)}">
        </button>` : `<div style="position:relative;aspect-ratio:16/10;overflow:hidden;background:var(--c-deep,#2e3b36);">${noPhotoArt()}</div>`}
        <figcaption>
          <p>${esc(u.photoNote)}</p>
          ${creditHtml ? `<details style="margin-top:10px;"><summary style="cursor:pointer;font-weight:600;color:var(--ink);">${esc(u.sources)}</summary><ul style="margin-top:8px;display:flex;flex-direction:column;gap:6px;">${creditHtml}</ul></details>` : ""}
        </figcaption>
      </figure>
    </section>
    ${creditsBlockHtml([p], lang, u)}
  `;
}

function renderCoastalView(root, state, lang, u) {
  document.title = `${u.coast} — Dạo Việt`;
  const themes = [
    { key: "ridge", title: u.ridge, desc: u.ridgeDesc, ids: ["hai-dang-vung-tau", "tuong-chua-kito-vua", "mui-nghinh-phong"] },
    { key: "shore", title: u.shore, desc: u.shoreDesc, ids: ["bai-sau", "thap-quang-truong-tam-thang", "bai-truoc"] },
    { key: "heritage", title: u.heritage, desc: u.heritageDesc, ids: ["dinh-than-thang-tam", "bach-dinh"] },
  ];

  const cardsHtml = themes.map((th) => {
    const items = th.ids
      .map((id) => {
        const p = placeById(id);
        if (!p) return "";
        const info = intlEntry(p, lang);
        return `<li><a href="${esc(routeUrl({ region: "vung-tau", place: id }, lang))}" style="color:var(--seal);text-underline-offset:2px;">${esc(info.name)}</a></li>`;
      })
      .join("");
    return `<article class="intl-card">
      <div class="intl-card__body">
        <h3>${esc(th.title)}</h3>
        <p class="intl-card__desc pretty">${esc(th.desc)}</p>
        <ul style="display:flex;flex-direction:column;gap:6px;margin-top:6px;font-size:.94rem;">${items}</ul>
        <div class="intl-actions" style="margin-top:14px;">
          <a class="btn btn-sm btn-solid" href="./hanh-trinh-ven-bien.html?theme=${encodeURIComponent(th.key)}&amp;lang=${encodeURIComponent(dvKey(lang))}">${esc(u.coastOpen)} ${icon("arrow", 14)}</a>
        </div>
      </div>
    </article>`;
  }).join("");

  root.innerHTML = `
    <section class="intl-hero on-dark">
      <img class="intl-hero__img" src="./images/final/vung-tau-sunset-desktop.webp" alt="" fetchpriority="high">
      <div class="intl-hero__scrim" aria-hidden="true"></div>
      <div class="wrap intl-hero__body">
        <p class="eyebrow" style="color:rgba(255,255,255,.78);">${esc(u.vt)}</p>
        <h1 class="intl-hero__title">${esc(u.coast)}</h1>
        <p class="intl-hero__lead pretty">${esc(u.coastDesc)}</p>
        <div class="intl-actions">
          <a class="btn btn-seal" href="./hanh-trinh-ven-bien.html?lang=${encodeURIComponent(dvKey(lang))}">${esc(u.coastOpen)} ${icon("arrow", 15)}</a>
        </div>
      </div>
    </section>
    ${subnavHtml(state, lang, u)}
    <section class="wrap intl-section">
      <p class="text-ink-2" style="margin-bottom:20px;">${esc(u.noRoute)}</p>
      <div class="intl-grid">${cardsHtml}</div>
      <div class="intl-actions" style="margin-top:26px;">
        <a class="btn btn-solid" href="${esc(routeUrl({ region: "vung-tau" }, lang))}">${esc(u.fullCoast)}</a>
      </div>
    </section>
    ${creditsBlockHtml([], lang, u)}
  `;
}

function renderUtility(root, state, lang, u) {
  const isPlanner = state.view === "planner";
  const title = isPlanner ? u.planner : u.contact;
  const desc = isPlanner ? u.plannerDesc : "";
  const steps = isPlanner ? u.plannerSteps : "";
  const ctaLabel = isPlanner ? u.openPlanner : u.contact;
  const ctaHref = isPlanner ? `./chuyen-di.html?lang=${encodeURIComponent(dvKey(lang))}` : `./lienhe.html?lang=${encodeURIComponent(dvKey(lang))}`;

  document.title = `${title} — Dạo Việt`;

  root.innerHTML = `
    ${subnavHtml(state, lang, u)}
    <section class="wrap intl-detail-head">
      <a class="btn btn-sm" href="${esc(routeUrl({}, lang))}">${icon("left", 15)} ${esc(u.back)}</a>
      <h1 class="font-display" style="font-weight:400;font-size:clamp(2rem,4vw,3rem);margin-top:16px;">${esc(title)}</h1>
      ${desc ? `<p class="pretty text-ink-2" style="margin-top:10px;max-width:62ch;">${esc(desc)}</p>` : ""}
    </section>
    <section class="wrap intl-section" style="padding-top:12px;">
      ${steps ? `<p class="pretty text-ink-2" style="max-width:62ch;">${esc(steps)}</p>` : ""}
      <p class="intl-notice">${esc(u.plannerNotice.replace("{count}", String(curatedCount)))}</p>
      <div class="intl-actions">
        <a class="btn btn-seal" href="${esc(ctaHref)}">${esc(ctaLabel)} ${icon("arrow", 15)}</a>
        <a class="btn" href="${esc(routeUrl({}, lang))}">${esc(u.regions)}</a>
      </div>
    </section>
    ${creditsBlockHtml([], lang, u)}
  `;
}

async function render() {
  const root = document.getElementById("intl-root");
  if (!root) return;
  const lang = langStore.get();
  const u = getUi(lang);
  const state = getState();
  const skip = document.querySelector(".skip-link");
  if (skip) skip.textContent = t("nav.skip");

  if (state.placeId) {
    await renderDetail(root, state, lang, u);
  } else if (state.view === "coastal") {
    renderCoastalView(root, state, lang, u);
  } else if (state.view === "favorites" || state.regionId) {
    renderList(root, state, lang, u);
  } else if (state.view) {
    renderUtility(root, state, lang, u);
  } else {
    renderHome(root, state, lang, u);
  }
  observeReveals(root);
}

(async function boot() {
  try {
    const [, creditsArr] = await Promise.all([
      loadCoreData(),
      fetch("./data/credits.json").then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ]);
    if (Array.isArray(creditsArr)) {
      for (const c of creditsArr) {
        if (c?.id && !creditsByPlace.has(c.id)) creditsByPlace.set(c.id, c);
      }
    }

    setTheme(["#231f45", "#ff9b72", "#efeaf5"]);
    initShell({
      active: "",
      overlay: false,
      onLangChange: () => {
        const sp = new URLSearchParams(location.search);
        if (sp.has("lang")) {
          sp.set("lang", dvKey(langStore.get()));
          history.replaceState(null, "", `${location.pathname}?${sp.toString()}${location.hash}`);
        }
        render();
      },
    });

    favStore.subscribe(() => {
      if (getState().view === "favorites") render();
    });

    await render();
  } catch (err) {
    showLoadError("intl-root", "", err);
  }
})();
