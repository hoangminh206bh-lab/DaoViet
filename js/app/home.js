// Dạo Việt — Home Page Controller (Pure Vanilla ES Module)
import {
  INTERESTS, MACROS, PLACES, REGIONS, esc, hero, loadCoreData,
  monthName, placeById, placeName, regionBest, regionById, regionHero, photoFocus, focusStyle, regionName,
  regionTagline, thumb,
} from "./data.js";
import { favStore, festNow, festStore, isReducedMotion, langStore, prefStore } from "./store.js";
import { topPlaces, topRegions } from "./reco.js";
import { festSwitchHtml, mountCorner } from "./festive.js";
import { creditsBlockHtml, favBtnHtml, hydrateImages, icon, imgHtml, initShell, keepFocus, observeReveals, regionOptions, popLast, setTheme, showLoadError, t, thumbBehind, tripBtnHtml, wireCreditsBlock, wirePanoramas } from "./shell.js";

// Đi từ Bắc, qua Trung, sang miền Tây rồi xuống Nam, mỗi hướng hai nơi
const HERO_REGIONS = ["ha-giang", "ha-long", "hoi-an", "da-lat", "can-tho", "chau-doc", "vung-tau", "phu-quoc"];
const JOURNEY_REGIONS = ["ha-giang", "hoi-an", "da-lat", "phu-quoc"];
const BENTO_REGIONS = ["ninh-binh", "sa-pa", "hue", "nha-trang"];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

let activeHero = HERO_REGIONS.indexOf("da-lat"); // ảnh mở đầu
let showMoreInterests = false;
let scrollCleanup = null;

function clipFor(motion, p) {
  const e = 1 - p;
  if (motion === "rise") return `inset(${(e * 100).toFixed(2)}% 0 0 0)`;
  if (motion === "slide") return `inset(0 0 0 ${(e * 100).toFixed(2)}%)`;
  if (motion === "zoom") return `circle(${(p * 82).toFixed(2)}% at 50% 58%)`;
  return `inset(0 ${(e * 100).toFixed(2)}% 0 0)`;
}

/** Phần mở ra dưới tên vùng trong mục lục trên điện thoại; ảnh nhỏ hiện trước, ảnh nét tải sau. */
function regionOpenHtml(r, lang) {
  const p = placeById(r.hero);
  const ratio = Math.max(4 / 3, p?.iw && p?.ih ? p.iw / p.ih : 1.5);
  return `
    <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="region-open__card">
      <span class="region-open__media" style="aspect-ratio:${ratio.toFixed(3)};background-image:url(${esc(thumb(r.hero))});background-position:${Math.round(photoFocus(regionHero(r)) * 100)}% 50%;">
        <img src="${esc(regionHero(r))}" alt="${esc(regionName(r, lang))}" loading="lazy" decoding="async" style="${focusStyle(regionHero(r))}">
      </span>
      <span class="region-open__text">
        <span>${esc(regionTagline(r, lang))}</span>
        <strong>${esc(t("home.index.go", { r: regionName(r, lang) }))} ${icon("arrow", 16)}</strong>
      </span>
    </a>`;
}

/** 4 vùng đang vào mùa: mỗi miền một nơi trước, ưu tiên vùng có mùa đẹp ngắn (dễ lỡ nhất). */
function monthPicks(month) {
  const pool = REGIONS.filter((r) => r.hero && r.bestM.includes(month)).sort((a, b) => a.bestM.length - b.bestM.length);
  const first = MACROS.map((m) => pool.find((r) => r.macro === m.id)).filter(Boolean);
  return [...first, ...pool.filter((r) => !first.includes(r))].slice(0, 4);
}

// Ảnh vùng Đà Lạt đã mở đầu trang chủ, nên chặng Đà Lạt trong hành trình dùng cảnh khác
const JOURNEY_PHOTO = { "da-lat": "tuyenlam" };
const rowThumbs = new Map();  // giữ ảnh nhỏ của mục lục vùng trong bộ nhớ
let rowWatch = null;
// Ảnh đại diện vùng đang chụp lúc công trình quây giàn giáo thì dùng ảnh khác cho thẻ này
const MONTH_PHOTO = { "tp-ho-chi-minh": "buu-dien-trung-tam-sai-gon" };

// Nơi gợi ý theo mùa; câu ngắn dưới tên lấy từ dict.js (fest.<id>)
const FEST_PLACES = {
  noel: ["nha-tho-da-phat-diem", "nha-tho-lon-ha-noi", "nha-tho-da-sa-pa", "nhathotho"],
  tet: ["lang-hoa-sa-dec", "pho-co-hoi-an", "dai-noi-hue", "ho-hoan-kiem", "doi-che-moc-chau"],
};

function renderFest() {
  const el = document.getElementById("dv-fest");
  const now = festNow();
  if (!el || !FEST_PLACES[now]) return;
  const lang = langStore.get();
  el.innerHTML = `<div class="wrap">
    <p class="eyebrow">${esc(t(`fest.${now}.k`))}</p>
    <h2 id="fest-h" class="font-display balance">${esc(t(`fest.${now}.title`))}</h2>
    <div class="fest-grid">
      ${FEST_PLACES[now].map((id) => placeById(id)).filter(Boolean).slice(0, 4).map((p) => `
        <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" class="fest-card">
          <span class="fest-card__media">${imgHtml(thumb(p.id), placeName(p, lang), { tint: regionById(p.r)?.theme[0], style: "width:100%;height:100%;" })}</span>
          <span class="fest-card__text"><span class="fest-card__name font-display">${esc(placeName(p, lang))}</span>
          <span class="fest-card__note">${esc(t(`fest.at.${p.id}`))}</span></span>
        </a>`).join("")}
    </div>
  </div>`;
  hydrateImages(el);
}

/** Khách quay lại: mở lại các nơi đã lưu. */
function resumeHtml(lang) {
  const favs = favStore.get().length;
  if (!favs) return "";
  return `<a href="./yeu-thich.html" class="hero-resume" id="hero-resume">
    <span><strong>${esc(t("resume.fav"))}</strong><span>${esc(lang === "en" && favs === 1 ? "1 place" : t("count.places", { n: favs }))}</span></span>${icon("arrow", 18)}
  </a>`;
}

function renderHome() {
  if (scrollCleanup) { scrollCleanup(); scrollCleanup = null; }
  const lang = langStore.get();
  document.title = t("ct.about.t");

  const heroScenes = HERO_REGIONS.map((id) => regionById(id)).filter((r) => r && r.hero);
  const journeyRegs = JOURNEY_REGIONS.map((id) => regionById(id)).filter(Boolean);
  const bentoRegs = BENTO_REGIONS.map((id) => regionById(id)).filter((r) => r && r.hero);
  const counts = Object.fromEntries(REGIONS.map((r) => [r.id, PLACES.filter((p) => p.r === r.id).length]));
  const curHero = heroScenes[activeHero] || heroScenes[0];

  const month = new Date().getMonth() + 1;

  const root = document.getElementById("home-root");
  setTheme(curHero.theme);
  const prologueWords = t("home.prologue").split(" ");
  // Câu cuối của lời dẫn mang màu nổi (tiếng Trung, Nhật không cách chữ nên giữ một màu)
  const prologuePop = prologueWords.slice(0, -1).reduce((at, w, i) => (/[.。]$/u.test(w) ? i + 1 : at), prologueWords.length);

  root.innerHTML = `
    <!-- 1. HERO + ORBITAL SCENE SWITCHER -->
    <section class="hero on-dark" id="dv-hero" aria-label="Dạo Việt">
      <div class="hero__slides" id="hero-slides">
        ${heroScenes.map((r, i) => `
          <div class="hero__slide${i === activeHero ? " is-active" : ""}" data-hero-idx="${i}" style="${thumbBehind(r.hero, r.theme[0])}">
            <img data-pano data-src="${esc(regionHero(r))}" alt="${esc(regionName(r, lang))}"${i === activeHero ? ' fetchpriority="high"' : ""}>
          </div>`).join("")}
      </div>
      <div class="hero__scrim"></div>
      <div class="hero__mist"></div>

      ${festSwitchHtml(t, "fest-switch--hero")}

      <div class="hero__content" id="hero-content">
        <div>
          <p class="eyebrow" style="color:rgba(255,255,255,.86);">${esc(t("home.kicker"))}</p>
          <h1 class="hero__title balance">${popLast(t("home.title"))}</h1>
          <p class="hero__lead pretty">${esc(t("home.lead"))}</p>

          <div id="hero-resume-box">${resumeHtml(lang)}</div>
          <form class="hero-search" id="hero-search-form" role="search" action="./kham-pha.html" method="get">
            ${icon("search", 18)}
            <label class="sr-only" for="hero-q">${esc(t("hero.search.ph"))}</label>
            <input id="hero-q" name="q" type="search" placeholder="${esc(t("hero.search.ph"))}" autocomplete="off">
            <button type="submit" class="btn btn-solid">${esc(t("hero.search.go"))}</button>
          </form>

          <div class="hero__cta-row">
            <a href="#dv-compass" class="btn btn-seal">${esc(t("home.compass.make"))}</a>
            <a id="hero-enter-link" href="./vung-dat.html?r=${encodeURIComponent(curHero.id)}" class="btn btn-light">
              ${esc(t("home.journey.enter"))}: <span id="hero-enter-region">${esc(regionName(curHero, lang))}</span> ${icon("arrow", 16)}
            </a>
            <a href="./ban-do.html" class="btn btn-light">${icon("pin", 16)} ${esc(t("nav.map"))}</a>
          </div>

          <div class="hero__meta">
            <span class="scroll-cue" aria-hidden="true"><span></span></span>
          </div>
        </div>

        <nav class="orbital no-scrollbar" aria-label="${esc(t("hero.scenes"))}">
          ${heroScenes.map((r, i) => `
            <button type="button" class="orbital__btn" data-orbital="${i}" aria-current="${i === activeHero ? "true" : "false"}" aria-label="${esc(regionName(r, lang))}">
              <span class="orbital__label">${esc(regionName(r, lang))}</span>
              <span class="orbital__thumb"><img src="${esc(thumb(r.hero))}" alt="" loading="eager"></span>
            </button>`).join("")}
        </nav>
      </div>
    </section>

    <!-- 2. SCROLL-LIT PROLOGUE -->
    <section class="prologue on-dark"><div class="wrap">
      <p class="eyebrow text-seal">${esc(t("home.prologue.k"))}</p>
      <p class="prologue__text balance" id="dv-prologue" aria-label="${esc(t("home.prologue"))}">
        ${prologueWords.map((w, i) => `<span class="prologue__word${i >= prologuePop ? " pop" : ""}">${esc(w)}&nbsp;</span>`).join("")}
      </p>
    </div></section>

    <!-- GỢI Ý THEO MÙA (Noel, Tết) -->
    <section class="fest-sec on-dark" id="dv-fest" aria-labelledby="fest-h"></section>

    <!-- 5. PERSONALIZATION COMPASS -->
    <section class="compass" id="dv-compass" aria-labelledby="compass-h">
      <div class="wrap">
        <p class="eyebrow text-seal reveal">${esc(t("home.compass.k"))}</p>
        <h2 id="compass-h" class="font-display balance reveal" style="margin-top:10px;max-width:18ch;font-weight:300;font-size:clamp(2.1rem,5vw,4.1rem);line-height:1.04;">${esc(t("home.compass.title"))}</h2>
        <div id="compass-body"></div>
      </div>
    </section>

    <!-- THIS MONTH -->
    <section class="wrap month-sec" id="dv-month" aria-labelledby="month-h">
      <p class="eyebrow text-seal reveal">${esc(t("home.month.k"))}</p>
      <h2 id="month-h" class="font-display balance reveal" style="margin-top:10px;font-weight:300;font-size:clamp(2rem,4.6vw,3.8rem);line-height:1.05;">${esc(t("home.month.title", { m: monthName(month, lang, true) }))}</h2>
      <div class="month-grid">
        ${monthPicks(month).map((r) => `
          <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="month-card reveal" style="--c-deep:${esc(r.theme[0])};--c-pop:${esc(r.theme[1])}">
            <span class="month-card__media">${imgHtml(thumb(MONTH_PHOTO[r.id] || r.hero), regionName(r, lang), { tint: r.theme[0], style: "width:100%;height:100%;" })}</span>
            <span class="month-card__text"><span class="month-card__name font-display">${esc(regionName(r, lang))}</span>
            <span class="month-card__note">${esc(regionTagline(r, lang))}</span></span>
          </a>`).join("")}
      </div>
    </section>

    <!-- 3. STICKY CROSS-VIETNAM JOURNEY -->
    <section class="journey on-dark" id="dv-journey" style="height:${journeyRegs.length * 130}svh;background:${esc(journeyRegs[0].theme[0])};--c-deep:${esc(journeyRegs[0].theme[0])};--c-pop:${esc(journeyRegs[0].theme[1])}" aria-label="${esc(t("home.journey.k"))}">
      <div class="journey__sticky">
        ${journeyRegs.map((r, i) => `
          <div class="journey__layer" data-j-layer="${i}"${i ? " inert" : ""} style="--c-deep:${esc(r.theme[0])};--c-pop:${esc(r.theme[1])};z-index:${i};${i === 0 ? "clip-path:inset(0 0 0 0)" : "clip-path:inset(0 100% 0 0)"}">
            <div class="journey__layer-inner">
              <img data-pano src="${esc(JOURNEY_PHOTO[r.id] ? hero(JOURNEY_PHOTO[r.id]) : regionHero(r))}" alt="" loading="lazy">
            </div>
            <div class="journey__scrim"></div>
            <div class="journey__bottom">
              <p class="eyebrow" style="color:rgba(255,255,255,.85);">${esc(t("macro." + r.macro))}</p>
              <h2 class="journey__region-name">${esc(regionName(r, lang))}</h2>
              <div class="journey__bottom-row">
                <p class="pretty" style="max-width:520px;font-size:1.05rem;color:rgba(255,255,255,.92);">${esc(regionTagline(r, lang))}</p>
                <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="btn btn-seal">${esc(t("home.journey.enter"))} ${icon("arrow", 16)}</a>
              </div>
            </div>
          </div>`).join("")}
        <div class="journey__top">
          <p class="eyebrow" style="color:rgba(255,255,255,.9);">${esc(t("home.journey.k"))}</p>
          <p class="font-display tabular" style="text-align:right;font-size:.9rem;color:rgba(255,255,255,.88);">
            <span id="j-num" style="font-size:1.6rem;">01</span> / ${String(journeyRegs.length).padStart(2, "0")}
          </p>
        </div>
        <ol class="journey__dots" aria-label="${esc(t("home.journey.k"))}">
          ${journeyRegs.map((r, i) => `
            <li>
              <button type="button" class="journey__dot-btn" data-j-go="${i}" aria-current="${i === 0 ? "true" : "false"}" aria-label="${esc(regionName(r, lang))}">
                <span class="journey__dot-name">${esc(regionName(r, lang))}</span>
                <span class="journey__dot-line"></span>
              </button>
            </li>`).join("")}
        </ol>
      </div>
    </section>

    <!-- 4. EDITORIAL BENTO HIGHLIGHTS (01–04) -->
    <section class="wrap bento-sec" aria-labelledby="bento-h">
      <p class="eyebrow text-seal reveal">${esc(t("bento.k"))}</p>
      <h2 id="bento-h" class="font-display balance reveal" style="margin-top:10px;font-weight:300;font-size:clamp(2rem,4.6vw,3.8rem);line-height:1.05;">${esc(t("bento.title"))}</h2>
      <div class="bento-grid">
        ${bentoRegs.map((r, i) => `
          <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="bento-card${i === 0 ? " bento-card--lead" : ""} reveal" style="--c-deep:${esc(r.theme[0])};--c-pop:${esc(r.theme[1])}">
            <img src="${esc(regionHero(r))}" alt="${esc(regionName(r, lang))}" loading="lazy" style="${focusStyle(regionHero(r))}">
            <div class="bento-card__scrim"></div>
            <span class="bento-card__num">0${i + 1}</span>
            <div class="bento-card__body">
              <p class="eyebrow">${esc(t("macro." + r.macro))} · ${esc(t("count.places", { n: counts[r.id] }))}</p>
              <h3 class="bento-card__title">${esc(regionName(r, lang))}</h3>
              <p class="bento-card__sub">${esc(regionTagline(r, lang))}</p>
            </div>
          </a>`).join("")}
      </div>
    </section>

    <!-- 6. 31 REGIONS INDEX + STICKY PREVIEW -->
    <section class="wrap-wide region-index" aria-labelledby="idx-h">
      <div class="region-index__grid">
        <div>
          <p class="eyebrow text-seal reveal">${esc(t("home.index.k"))}</p>
          <h2 id="idx-h" class="font-display" style="margin-top:10px;font-weight:300;font-size:clamp(2.1rem,4.8vw,3.9rem);line-height:1.02;">${esc(t("home.index.title", { n: REGIONS.length }))}</h2>
          ${MACROS.map((m) => `
            <div style="margin-top:44px;">
              <p class="eyebrow text-mute" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t(m.key))}</p>
              <ul>
                ${REGIONS.filter((r) => r.macro === m.id).map((r) => `
                  <li class="region-item" style="--c-deep:${esc(r.theme[0])};--c-pop:${esc(r.theme[1])}">
                    <button type="button" class="region-row region-row--tap" data-open-r="${esc(r.id)}" aria-expanded="false" aria-controls="r-open-${esc(r.id)}">
                      <span class="region-row__name">${esc(regionName(r, lang))}</span>
                      <span class="tabular text-mute" style="font-size:.78rem;flex-shrink:0;">${esc(t("count.places", { n: counts[r.id] }))}</span>
                      ${icon("down", 18)}
                    </button>
                    <div class="region-open" id="r-open-${esc(r.id)}"><div class="region-open__clip"></div></div>
                    <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="region-row" data-preview-r="${esc(r.id)}" style="--c-deep:${esc(r.theme[0])};--c-pop:${esc(r.theme[1])}">
                      <span class="region-row__name">${esc(regionName(r, lang))}</span>
                      <span class="region-row__tag">${esc(regionTagline(r, lang))}</span>
                      <span class="tabular text-mute" style="font-size:.78rem;flex-shrink:0;">${esc(t("count.places", { n: counts[r.id] }))}</span>
                    </a>
                  </li>`).join("")}
              </ul>
            </div>`).join("")}
        </div>
        <aside class="region-preview" aria-hidden="true">
          <div class="region-preview__frame" id="r-preview-frame"></div>
          <p id="r-preview-cap" class="text-mute" style="margin-top:10px;font-size:.86rem;"></p>
        </aside>
      </div>
    </section>

    <!-- 7. TOOLS -->
    <section class="wrap" style="padding-bottom:24px;" aria-label="${esc(t("tools.k"))}">
      <p class="eyebrow text-seal" style="margin-bottom:20px;">${esc(t("tools.k"))}</p>
      <div class="tool-grid">${[
        { href: "./ban-do.html", k: "tools.map", c: regionById("ha-long").theme },
        { href: "./chuyen-di.html", k: "tools.trip", c: regionById("hoi-an").theme },
        { href: "./yeu-thich.html", k: "tools.fav", c: regionById("ha-giang").theme },
      ].map((it, i) => `
        <a href="${it.href}" class="tool-row reveal" style="--c-deep:${esc(it.c[0])};--c-pop:${esc(it.c[1])}">
          <span class="font-display pop" style="font-size:1.35rem;">0${i + 1}</span>
          <span>
            <span class="font-display" style="display:block;font-weight:300;font-size:clamp(1.7rem,4vw,3.1rem);line-height:1.05;">${esc(t(it.k))}</span>
            <span style="display:block;margin-top:6px;max-width:540px;color:rgba(255,255,255,.84);font-size:.9rem;">${esc(t(it.k + ".d"))}</span>
          </span>
          <span class="tool-row__arrow">${icon("arrow", 26)}</span>
        </a>`).join("")}</div>
    </section>
    ${creditsBlockHtml()}
  `;
  wirePanoramas(root);
  renderFest();
  mountCorner(document.getElementById("dv-hero"));
  wireCreditsBlock(root, [...REGIONS.map((r) => r.hero).filter(Boolean), ...Object.values(JOURNEY_PHOTO)]);

  // Ảnh đang mở tải trước một mình; xong rồi mới tới các cảnh còn lại, để không giành đường truyền
  const slideImgs = [...document.querySelectorAll(".hero__slide img")];
  const loadSlide = (i) => {
    const img = slideImgs[i];
    if (!img?.dataset.src) return img;
    img.addEventListener("load", () => img.classList.add("is-in"), { once: true });
    img.src = img.dataset.src;
    delete img.dataset.src;
    return img;
  };
  const loadRest = () => slideImgs.reduce((wait, _, i) => wait.then(() => loadSlide(i)?.decode().catch(() => {})), Promise.resolve());
  const first = loadSlide(activeHero).decode().catch(() => {});
  // Điện thoại chỉ tải ảnh lớn của cảnh khách chọn (ảnh nhỏ đã nằm sẵn phía sau), đỡ hơn 2 MB lúc mới mở trang
  if (matchMedia("(min-width: 768px)").matches) first.then(() => setTimeout(loadRest, 400));

  // Wire Hero Orbital Switcher
  const setHeroScene = (idx) => {
    activeHero = idx;
    loadSlide(idx);
    const r = heroScenes[idx];
    if (!r) return;
    document.querySelectorAll(".hero__slide").forEach((s, i) => s.classList.toggle("is-active", i === idx));
    document.querySelectorAll("[data-orbital]").forEach((b, i) => b.setAttribute("aria-current", i === idx ? "true" : "false"));
    const enterLink = document.getElementById("hero-enter-link");
    const enterReg = document.getElementById("hero-enter-region");
    if (enterLink) enterLink.href = `./vung-dat.html?r=${encodeURIComponent(r.id)}`;
    if (enterReg) enterReg.textContent = regionName(r, lang);
    setTheme(r.theme);
  };
  // Điện thoại: dãy ảnh vuốt ngang, đưa ảnh đang mở vào giữa
  const centerOrbital = (smooth) => {
    const btn = document.querySelector(`[data-orbital="${activeHero}"]`);
    const nav = btn?.parentElement;
    if (!nav || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({ left: btn.offsetLeft - nav.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2, behavior: smooth && !isReducedMotion() ? "smooth" : "instant" });
  };
  document.querySelectorAll("[data-orbital]").forEach((btn) => {
    btn.addEventListener("click", () => { setHeroScene(Number(btn.dataset.orbital)); centerOrbital(true); });
  });
  centerOrbital(false);

  // Wire Region Index Hover Preview
  // Rê nhanh tới đâu thì ảnh nhỏ của đúng nơi đó hiện ngay tới đấy; chuột dừng một nhịp mới tải ảnh nét chồng lên.
  // Không đổi src trên một thẻ img chung: lúc ảnh mới đang tải, trình duyệt vẫn giữ ảnh của nơi trước.
  const prevFrame = document.getElementById("r-preview-frame");
  const prevCap = document.getElementById("r-preview-cap");
  let previewAt = "", settle = 0;
  const showPreview = (id, sharp = true) => {
    if (id === previewAt && prevFrame.firstChild) return; // đang có ảnh nét của đúng nơi này
    previewAt = id;
    const r = regionById(id), src = regionHero(r);
    prevFrame.replaceChildren();
    prevFrame.style.background = `${r.theme[0]} url("${thumb(r.hero)}") ${Math.round(photoFocus(src) * 100)}% 50% / cover no-repeat`;
    prevCap.textContent = `${regionName(r, lang)} — ${regionBest(r, lang)}`;
    clearTimeout(settle);
    if (sharp) settle = setTimeout(() => {
      const img = new Image();
      img.alt = "";
      img.style.cssText = focusStyle(src);
      img.src = src;
      img.decode().then(() => { if (previewAt === id) prevFrame.replaceChildren(img); }).catch(() => {});
    }, 160);
  };
  showPreview(REGIONS[0].id, false);
  document.querySelectorAll("[data-preview-r]").forEach((a) => {
    a.addEventListener("mouseenter", () => showPreview(a.dataset.previewR));
    a.addEventListener("focus", () => showPreview(a.dataset.previewR));
  });

  // Hàng nào sắp vào màn hình thì tải sẵn ảnh nhỏ của vùng đó, dùng chung cho khung ảnh trên laptop và ô mở ra trên điện thoại
  rowWatch?.disconnect();
  rowWatch = navigator.connection?.saveData ? null : new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    rowWatch.unobserve(en.target);
    const { hero: id } = regionById(en.target.querySelector("[data-preview-r]").dataset.previewR);
    if (rowThumbs.has(id)) return;
    const img = new Image();
    img.src = thumb(id);
    rowThumbs.set(id, img);
  }), { rootMargin: "500px 0px" });
  document.querySelectorAll(".region-item").forEach((li) => rowWatch?.observe(li));

  // Mục lục trên điện thoại: chạm tên vùng thì ảnh mở ra ngay bên dưới, mỗi lần một vùng
  const openBtns = [...document.querySelectorAll("[data-open-r]")];
  const setOpenRegion = (btn) => openBtns.forEach((b) => {
    const on = b === btn;
    if (on) {
      const clip = b.nextElementSibling.firstElementChild;
      if (!clip.firstChild) clip.innerHTML = regionOpenHtml(regionById(b.dataset.openR), lang);
    }
    b.setAttribute("aria-expanded", String(on));
    b.parentElement.classList.toggle("is-open", on);
  });
  openBtns.forEach((btn) => btn.addEventListener("click", () => {
    const opening = btn.getAttribute("aria-expanded") !== "true";
    const top = btn.getBoundingClientRect().top;
    setOpenRegion(opening ? btn : null);
    if (!opening) return;
    // Vùng phía trên khép lại thì trang ngắn đi: giữ hàng vừa chạm đứng yên dưới ngón tay
    let held = true;
    const release = () => { held = false; };
    ["touchmove", "wheel"].forEach((ev) => window.addEventListener(ev, release, { once: true, passive: true }));
    const start = performance.now();
    const hold = (now) => {
      if (!held || !btn.isConnected) return;
      window.scrollBy({ top: btn.getBoundingClientRect().top - top, behavior: "instant" });
      if (now - start < 700) requestAnimationFrame(hold);
    };
    requestAnimationFrame(hold);
  }));
  setOpenRegion(openBtns[0]);

  // Wire Personalization Compass
  renderCompass();

  // Wire Journey dot navigation
  const journeyEl = document.getElementById("dv-journey");
  document.querySelectorAll("[data-j-go]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const i = Number(btn.dataset.jGo);
      const targetImg = journeyEl?.querySelector(`[data-j-layer="${i}"] img`);
      if (targetImg) targetImg.loading = "eager";
      const top = journeyEl.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(1, journeyEl.offsetHeight - window.innerHeight);
      window.scrollTo({ top: top + ((i + 0.08) / journeyRegs.length) * travel, behavior: isReducedMotion() ? "auto" : "smooth" });
    });
  });

  // Scroll Choreography Engine (Hero Parallax + Prologue Word Lit + Sticky Journey Clip-Path)
  const heroEl = document.getElementById("dv-hero");
  const slidesEl = document.getElementById("hero-slides");
  const prologueEl = document.getElementById("dv-prologue");
  const wordSpans = prologueEl ? [...prologueEl.querySelectorAll(".prologue__word")] : [];
  const layers = [...document.querySelectorAll("[data-j-layer]")];
  const dotBtns = [...document.querySelectorAll("[data-j-go]")];
  const jNum = document.getElementById("j-num");
  let lastJourneyIdx = 0;
  let rafId = 0;

  const onScrollFrame = () => {
    rafId = 0;
    const reduced = isReducedMotion();
    const vh = window.innerHeight || 800;

    // 1. Hero parallax
    if (heroEl && !reduced) {
      const rect = heroEl.getBoundingClientRect();
      const prog = clamp(-rect.top / Math.max(1, rect.height));
      if (slidesEl) slidesEl.style.transform = `translate3d(0, ${(prog * 18).toFixed(2)}%, 0)`;
    }

    // 2. Prologue word reveal (finishes cleanly as section reaches mid-viewport)
    if (prologueEl && wordSpans.length) {
      if (reduced) {
        wordSpans.forEach((s) => (s.style.opacity = "1"));
      } else {
        const rect = prologueEl.getBoundingClientRect();
        const prog = clamp((vh * 0.92 - rect.top) / Math.max(1, rect.height + vh * 0.08));
        const n = wordSpans.length;
        for (let i = 0; i < n; i++) {
          const op = clamp((prog * 1.18 - i / n) / (1.8 / n), 0.28, 1);
          wordSpans[i].style.opacity = op.toFixed(2);
        }
      }
    }

    // 3. Sticky Cross-Vietnam Journey (tên vùng nằm trong lớp ảnh của chính nó nên lúc chuyển cảnh không lệch nhau)
    if (journeyEl && reduced) layers.forEach((l) => { l.inert = false; });
    if (journeyEl && !reduced && layers.length) {
      const rect = journeyEl.getBoundingClientRect();
      const total = Math.max(1, journeyEl.offsetHeight - vh);
      const prog = clamp(-rect.top / total);
      const n = journeyRegs.length;
      const idx = clamp(Math.floor(prog * n + 0.02), 0, n - 1);

      for (let i = 0; i < n; i++) {
        if (i > 0) {
          const local = clamp((prog * n - (i - 0.45)) / 0.55);
          layers[i].style.clipPath = clipFor(journeyRegs[i].motion, local);
        }
      }

      if (idx !== lastJourneyIdx) {
        lastJourneyIdx = idx;
        const r = journeyRegs[idx];
        journeyEl.style.backgroundColor = r.theme[0];
        journeyEl.style.setProperty("--c-deep", r.theme[0]);
        journeyEl.style.setProperty("--c-pop", r.theme[1]);
        if (jNum) jNum.textContent = String(idx + 1).padStart(2, "0");
        layers.forEach((l, k) => { l.inert = k !== idx; });
        dotBtns.forEach((b, k) => b.setAttribute("aria-current", k === idx ? "true" : "false"));
      }
    }
  };

  const schedule = () => { if (!rafId) rafId = requestAnimationFrame(onScrollFrame); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  schedule();
  scrollCleanup = () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    if (rafId) cancelAnimationFrame(rafId);
  };

  hydrateImages(root);
  observeReveals(root);
}

const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

function renderCompass() {
  const host = document.getElementById("compass-body");
  if (!host) return;
  const lang = langStore.get();
  const prefs = prefStore.get();
  const regs = topRegions(prefs, 3);
  // Lý do giống hệt nhau ở cả ba gợi ý thì không nhắc lại, chỉ giữ phần riêng của từng vùng.
  const reasonText = (x) => t(x.k, x.k === "why.km" ? { ...x.v, x: regionName(regionById(x.v.x), lang) } : x.v);
  const shared = regs.length ? regs[0].reasons.map(reasonText).filter((s) => regs.every((g) => g.reasons.some((x) => reasonText(x) === s))) : [];
  const whyLine = (reasons) => cap(reasons.map(reasonText).filter((s) => !shared.includes(s)).join(" · "));
  const places = topPlaces(prefs, regs.map((x) => x.r.id), 6);
  const shownInts = showMoreInterests ? INTERESTS : INTERESTS.slice(0, 8);

  host.innerHTML = `
    <div class="compass__controls">
      <label>
        <span class="eyebrow text-mute">${esc(t("pref.from"))}</span>
        <select id="cp-from" class="field" style="margin-top:8px;">
          <option value="">${esc(t("pref.from.any"))}</option>
          ${regionOptions(prefs.from, lang)}
        </select>
      </label>
      <label>
        <span class="eyebrow text-mute">${esc(t("pref.month"))}</span>
        <select id="cp-month" class="field" style="margin-top:8px;">
          ${Array.from({ length: 12 }, (_, i) => i + 1).map((m) => `<option value="${m}"${prefs.month === m ? " selected" : ""}>${esc(monthName(m, lang))}</option>`).join("")}
        </select>
      </label>
      <label>
        <span class="eyebrow text-mute">${esc(t("pref.days"))}</span>
        <select id="cp-days" class="field" style="margin-top:8px;">
          ${Array.from({ length: 14 }, (_, i) => i + 1).map((d) => `<option value="${d}"${prefs.days === d ? " selected" : ""}>${esc(lang === "en" && d === 1 ? "1 day" : t("pref.nd", { n: d }))}</option>`).join("")}
        </select>
      </label>
      <div>
        <span class="eyebrow text-mute">${esc(t("pref.pace"))}</span>
        <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:6px;">
          ${["slow", "mid", "fast"].map((p) => `<button type="button" class="chip" data-cp-pace="${p}" aria-pressed="${prefs.pace === p}">${esc(t("pace." + p))}</button>`).join("")}
        </div>
      </div>
      <label>
        <span class="eyebrow text-mute">${esc(t("pref.budget"))}</span>
        <select id="cp-budget" class="field" style="margin-top:8px;">
          ${["any", "low", "mid", "high"].map((b) => `<option value="${b}"${prefs.budget === b ? " selected" : ""}>${esc(t("budget." + b))}</option>`).join("")}
        </select>
      </label>
    </div>

    <div style="margin-top:24px;">
      <span class="eyebrow text-mute">${esc(t("pref.interests"))}</span>
      <div style="margin-top:8px;display:flex;flex-wrap:wrap;gap:8px;">
        ${shownInts.map((i) => `<button type="button" class="chip" data-cp-int="${i}" aria-pressed="${prefs.interests.includes(i)}">${esc(t("int." + i))}</button>`).join("")}
        <button type="button" id="cp-more-int" class="chip chip-dashed">${esc(showMoreInterests ? t("less") : t("more"))}</button>
      </div>
    </div>

    <div class="compass__results" aria-live="polite">
      <ol>
        ${regs.map(({ r, reasons }, i) => `
          <li class="compass__reg-item" style="--c-deep:${esc(r.theme[0])};--c-pop:${esc(r.theme[1])}">
            <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="compass__reg-link">
              <span class="font-display num-pop">${i + 1}</span>
              <span>
                <span class="font-display compass__reg-name" style="display:block;font-size:clamp(1.6rem,3vw,2.3rem);line-height:1.1;">${esc(regionName(r, lang))}</span>
                <span class="text-ink-2" style="display:block;margin-top:4px;font-size:.95rem;">${esc(regionTagline(r, lang))}</span>
                ${whyLine(reasons) ? `<span class="text-mute" style="display:block;margin-top:4px;font-size:.82rem;">${esc(whyLine(reasons))}</span>` : ""}
              </span>
              ${imgHtml(regionHero(r), "", { cls: "compass__reg-thumb", tint: r.theme[0] })}
            </a>
          </li>`).join("")}
        <li style="list-style:none;padding-top:22px;">
          <p class="text-ink-2" style="font-size:.92rem;max-width:46ch;">${esc(t("home.compass.make.d"))}</p>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:12px;">${regs.map(({ r }, i) => tripBtnHtml(r, i ? "btn" : "btn btn-seal", prefs.days, prefs.pace)).join("")}</div>
        </li>
      </ol>
      <div>
        <p class="eyebrow text-mute">${esc(t("home.compass.places"))}</p>
        <ul style="margin-top:10px;border-top:1px solid var(--line);">
          ${places.map((p) => {
            const reg = regionById(p.r);
            return `<li style="display:flex;align-items:center;gap:6px;padding:6px 0;border-bottom:1px solid var(--line);">
              <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" style="flex:1;min-width:0;text-decoration:none;padding:4px 0;">
                <span style="display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(placeName(p, lang))}</span>
                <span class="text-mute" style="display:block;font-size:.78rem;">${esc(regionName(reg, lang))}</span>
              </a>
              ${favBtnHtml(p.id)}
            </li>`;
          }).join("")}
        </ul>
        <a href="./kham-pha.html?sort=fit" class="btn" style="margin-top:18px;">${esc(t("home.compass.all"))} ${icon("arrow", 16)}</a>
      </div>
    </div>
  `;

  const patch = (p) => { prefStore.set({ ...prefStore.get(), ...p, touched: true }); keepFocus(host, renderCompass); };
  host.querySelector("#cp-from").addEventListener("change", (e) => patch({ from: e.target.value }));
  host.querySelector("#cp-month").addEventListener("change", (e) => patch({ month: Number(e.target.value) }));
  host.querySelector("#cp-days").addEventListener("change", (e) => patch({ days: Number(e.target.value) }));
  host.querySelector("#cp-budget").addEventListener("change", (e) => patch({ budget: e.target.value }));
  host.querySelectorAll("[data-cp-pace]").forEach((b) => b.addEventListener("click", () => patch({ pace: b.dataset.cpPace })));
  host.querySelectorAll("[data-cp-int]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.cpInt;
    const cur = prefStore.get().interests;
    patch({ interests: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] });
  }));
  host.querySelector("#cp-more-int").addEventListener("click", () => { showMoreInterests = !showMoreInterests; keepFocus(host, renderCompass); });
  hydrateImages(host);
}

loadCoreData().then(() => {
  festStore.subscribe(renderFest);
  favStore.subscribe(() => {
    const box = document.getElementById("hero-resume-box");
    if (box) box.innerHTML = resumeHtml(langStore.get());
  });
  initShell({ active: "home", overlay: true, onLangChange: renderHome });
  renderHome();
}).catch((err) => showLoadError("home-root", "home", err));
