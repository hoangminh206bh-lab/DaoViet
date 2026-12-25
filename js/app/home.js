// Dạo Việt — Home Page Controller (Pure Vanilla ES Module)
import {
  INTERESTS, MACROS, PLACES, REGIONS, esc, hero, loadCoreData, loadPlace,
  monthName, placeName, regionBest, regionById, regionHero, regionName,
  regionTagline, thumb,
} from "./data.js";
import { favStore, isReducedMotion, langStore, planStore, plannedIds, prefStore } from "./store.js";
import { topPlaces, topRegions } from "./reco.js";
import { favBtnHtml, hydrateImages, icon, imgHtml, initShell, keepFocus, observeReveals, selectBtnHtml, showLoadError, t } from "./shell.js";

const HERO_REGIONS = ["hoi-an", "ha-long", "ha-giang", "da-lat", "phu-quoc"];
const JOURNEY_REGIONS = ["ha-giang", "hoi-an", "da-lat", "phu-quoc"];
const BENTO_REGIONS = ["ninh-binh", "sa-pa", "hue", "nha-trang"];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

let activeHero = 0;
let showMoreInterests = false;
let scrollCleanup = null;

function clipFor(motion, p) {
  const e = 1 - p;
  if (motion === "rise") return `inset(${(e * 100).toFixed(2)}% 0 0 0)`;
  if (motion === "slide") return `inset(0 0 0 ${(e * 100).toFixed(2)}%)`;
  if (motion === "zoom") return `circle(${(p * 82).toFixed(2)}% at 50% 58%)`;
  return `inset(0 ${(e * 100).toFixed(2)}% 0 0)`;
}

/** 4 vùng đang vào mùa: mỗi miền một nơi trước, ưu tiên vùng có mùa đẹp ngắn (dễ lỡ nhất). */
function monthPicks(month) {
  const pool = REGIONS.filter((r) => r.hero && r.bestM.includes(month)).sort((a, b) => a.bestM.length - b.bestM.length);
  const first = MACROS.map((m) => pool.find((r) => r.macro === m.id)).filter(Boolean);
  return [...first, ...pool.filter((r) => !first.includes(r))].slice(0, 4);
}

// Ảnh đại diện vùng đang chụp lúc công trình quây giàn giáo thì dùng ảnh khác cho thẻ này
const MONTH_PHOTO = { "tp-ho-chi-minh": "buu-dien-trung-tam-sai-gon" };

/** Khách quay lại: mở tiếp chuyến đang soạn, hoặc các nơi đã lưu. */
function resumeHtml(lang) {
  const plan = planStore.get();
  const stops = plannedIds(plan).size;
  const favs = favStore.get().length;
  if (!stops && !favs) return "";
  const info = [];
  if (stops) {
    const days = plan.days.length;
    info.push(lang === "en" && days === 1 ? "1 day" : t("pref.nd", { n: days }), lang === "en" && stops === 1 ? "1 place" : t("count.places", { n: stops }));
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(plan.start);
    if (m) {
      const now = new Date();
      const left = Math.round((Date.UTC(m[1], m[2] - 1, m[3]) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
      if (left === 0) info.push(t("resume.today"));
      else if (left > 0) info.push(lang === "en" && left === 1 ? "1 day to go" : t("resume.left", { n: left }));
    }
  } else {
    info.push(lang === "en" && favs === 1 ? "1 place" : t("count.places", { n: favs }));
  }
  return `<a href="./${stops ? "chuyen-di" : "yeu-thich"}.html" class="hero-resume" id="hero-resume">
    <span><strong>${esc(t(stops ? "resume.trip" : "resume.fav"))}</strong><span>${esc(info.join(" · "))}</span></span>${icon("arrow", 18)}
  </a>`;
}

function renderHome() {
  if (scrollCleanup) { scrollCleanup(); scrollCleanup = null; }
  const lang = langStore.get();
  document.title = "Dạo Việt — " + (lang === "vi" ? "Đi chậm, nhìn kỹ" : "Travel slowly, look closely");

  const heroScenes = HERO_REGIONS.map((id) => regionById(id)).filter((r) => r && r.hero);
  const journeyRegs = JOURNEY_REGIONS.map((id) => regionById(id)).filter(Boolean);
  const bentoRegs = BENTO_REGIONS.map((id) => regionById(id)).filter((r) => r && r.hero);
  const counts = Object.fromEntries(REGIONS.map((r) => [r.id, PLACES.filter((p) => p.r === r.id).length]));
  const curHero = heroScenes[activeHero] || heroScenes[0];

  const month = new Date().getMonth() + 1;

  const root = document.getElementById("home-root");
  const prologueWords = t("home.prologue").split(" ");

  root.innerHTML = `
    <!-- 1. HERO + ORBITAL SCENE SWITCHER -->
    <section class="hero on-dark" id="dv-hero" aria-label="Dạo Việt">
      <div class="hero__slides" id="hero-slides">
        ${heroScenes.map((r, i) => `
          <div class="hero__slide${i === activeHero ? " is-active" : ""}" data-hero-idx="${i}" style="background:${esc(r.theme[0])}">
            <img src="${esc(regionHero(r))}" alt="${esc(regionName(r, lang))}" loading="${i === 0 ? "eager" : "lazy"}" decoding="${i === 0 ? "sync" : "async"}">
          </div>`).join("")}
      </div>
      <div class="hero__scrim"></div>
      <div class="hero__mist"></div>
      <div class="hero__ghost" id="hero-ghost" aria-hidden="true">${lang === "vi" ? "chậm · kỹ · chậm · kỹ" : "slow · close · slow"}</div>

      <div class="hero__content" id="hero-content">
        <div>
          <p class="eyebrow" style="color:rgba(255,255,255,.86);">${esc(t("home.kicker"))}</p>
          <h1 class="hero__title balance">${esc(t("home.title"))}</h1>
          <p class="hero__lead pretty">${esc(t("home.lead"))}</p>

          ${resumeHtml(lang)}
          <form class="hero-search" id="hero-search-form" role="search" action="./kham-pha.html" method="get">
            ${icon("search", 18)}
            <label class="sr-only" for="hero-q">${esc(t("hero.search.ph"))}</label>
            <input id="hero-q" name="q" type="search" placeholder="${esc(t("hero.search.ph"))}" autocomplete="off">
            <button type="submit" class="btn btn-solid">${esc(t("hero.search.go"))}</button>
          </form>

          <div class="hero__cta-row">
            <a href="#dv-compass" class="btn btn-seal">${esc(t("home.compass.make"))}</a>
            <a id="hero-enter-link" href="./vung-dat.html?r=${encodeURIComponent(curHero.id)}" class="btn btn-light">
              ${esc(t("home.journey.enter"))} — <span id="hero-enter-region">${esc(regionName(curHero, lang))}</span> ${icon("arrow", 16)}
            </a>
            <a href="./ban-do.html" class="btn btn-light">${icon("pin", 16)} ${esc(t("nav.map"))}</a>
          </div>

          <div class="hero__meta">
            <div>
              <span id="hero-loc">${esc(regionName(curHero, lang))} · ${curHero.center[0].toFixed(1)}°N, ${curHero.center[1].toFixed(1)}°E</span>
              <div id="hero-credit" style="margin-top:2px;opacity:.85;"></div>
            </div>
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
    <section class="wrap prologue">
      <p class="eyebrow text-seal">${esc(t("home.prologue.k"))}</p>
      <p class="prologue__text balance" id="dv-prologue" aria-label="${esc(t("home.prologue"))}">
        ${prologueWords.map((w) => `<span class="prologue__word">${esc(w)}&nbsp;</span>`).join("")}
      </p>
    </section>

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
      <h2 id="month-h" class="font-display balance reveal" style="margin-top:10px;font-weight:300;font-size:clamp(2rem,4.6vw,3.8rem);line-height:1.05;">${esc(t("home.month.title", { m: monthName(month, lang) }))}</h2>
      <div class="month-grid">
        ${monthPicks(month).map((r) => `
          <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="month-card reveal">
            <span class="month-card__media">${imgHtml(thumb(MONTH_PHOTO[r.id] || r.hero), regionName(r, lang), { tint: r.theme[0], style: "width:100%;height:100%;" })}</span>
            <span class="month-card__name font-display">${esc(regionName(r, lang))}</span>
            <span class="text-ink-2 month-card__note">${esc(regionTagline(r, lang))}</span>
          </a>`).join("")}
      </div>
    </section>

    <!-- 3. STICKY CROSS-VIETNAM JOURNEY -->
    <section class="journey on-dark" id="dv-journey" style="height:${journeyRegs.length * 130}svh;background:${esc(journeyRegs[0].theme[0])}" aria-label="${esc(t("home.journey.k"))}">
      <div class="journey__sticky">
        ${journeyRegs.map((r, i) => `
          <div class="journey__layer" data-j-layer="${i}" style="z-index:${i};${i === 0 ? "clip-path:inset(0 0 0 0)" : "clip-path:inset(0 100% 0 0)"}">
            <div class="journey__layer-inner" data-j-inner="${i}">
              <img src="${esc(regionHero(r))}" alt="" loading="${i < 2 ? "eager" : "lazy"}">
            </div>
          </div>`).join("")}
        <div class="journey__scrim"></div>
        <div class="journey__top">
          <p class="eyebrow" style="color:rgba(255,255,255,.9);">${esc(t("home.journey.k"))}</p>
          <p class="font-display tabular" style="text-align:right;font-size:.9rem;color:rgba(255,255,255,.88);">
            <span id="j-num" style="font-size:1.6rem;">01</span> / ${String(journeyRegs.length).padStart(2, "0")}
            <span id="j-lat" style="margin-left:12px;">${journeyRegs[0].center[0].toFixed(1)}°N</span>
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
        <div class="journey__bottom">
          <p id="j-macro" class="eyebrow" style="color:rgba(255,255,255,.85);">${esc(t("macro." + journeyRegs[0].macro))}</p>
          <h2 id="j-title" class="journey__region-name">${esc(regionName(journeyRegs[0], lang))}</h2>
          <div class="journey__bottom-row">
            <p id="j-tag" class="pretty" style="max-width:520px;font-size:1.05rem;color:rgba(255,255,255,.92);">${esc(regionTagline(journeyRegs[0], lang))}</p>
            <a id="j-link" href="./vung-dat.html?r=${encodeURIComponent(journeyRegs[0].id)}" class="btn btn-light">${esc(t("home.journey.enter"))} ${icon("arrow", 16)}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. EDITORIAL BENTO HIGHLIGHTS (01–04) -->
    <section class="wrap bento-sec" aria-labelledby="bento-h">
      <p class="eyebrow text-seal reveal">${esc(t("bento.k"))}</p>
      <h2 id="bento-h" class="font-display balance reveal" style="margin-top:10px;font-weight:300;font-size:clamp(2rem,4.6vw,3.8rem);line-height:1.05;">${esc(t("bento.title"))}</h2>
      <div class="bento-grid">
        ${bentoRegs.map((r, i) => `
          <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="bento-card${i === 0 ? " bento-card--lead" : ""} reveal">
            <img src="${esc(regionHero(r))}" alt="${esc(regionName(r, lang))}" loading="lazy">
            <div class="bento-card__scrim"></div>
            <span class="bento-card__num">0${i + 1}</span>
            <div class="bento-card__body">
              <p class="eyebrow" style="color:rgba(255,255,255,.78);">${esc(t("macro." + r.macro))} · ${esc(t("count.places", { n: counts[r.id] }))}</p>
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
                  <li>
                    <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="region-row" data-preview-r="${esc(r.id)}">
                      <span class="region-row__name">${esc(regionName(r, lang))}</span>
                      <span class="region-row__tag">${esc(regionTagline(r, lang))}</span>
                      <span class="tabular text-mute" style="font-size:.78rem;flex-shrink:0;">${esc(t("count.places", { n: counts[r.id] }))}</span>
                    </a>
                  </li>`).join("")}
              </ul>
            </div>`).join("")}
        </div>
        <aside class="region-preview" aria-hidden="true">
          <div class="region-preview__frame" id="r-preview-frame">
            <img id="r-preview-img" src="${esc(regionHero(REGIONS[0]))}" alt="">
          </div>
          <p id="r-preview-cap" class="text-mute" style="margin-top:10px;font-size:.86rem;">
            ${esc(regionName(REGIONS[0], lang))} — ${esc(regionBest(REGIONS[0], lang))}
          </p>
        </aside>
      </div>
    </section>

    <!-- 7. TOOLS -->
    <section class="wrap" style="padding-bottom:24px;" aria-label="${esc(t("tools.k"))}">
      <p class="eyebrow text-seal" style="margin-bottom:20px;">${esc(t("tools.k"))}</p>
      ${[
        { href: "./ban-do.html", k: "tools.map" },
        { href: "./chuyen-di.html", k: "tools.trip" },
        { href: "./nhat-ky.html", k: "tools.journal" },
      ].map((it, i) => `
        <a href="${it.href}" class="tool-row reveal">
          <span class="font-display text-mute" style="font-size:1.35rem;">0${i + 1}</span>
          <span>
            <span class="font-display" style="display:block;font-weight:300;font-size:clamp(1.7rem,4vw,3.1rem);line-height:1.05;">${esc(t(it.k))}</span>
            <span class="text-ink-2" style="display:block;margin-top:6px;max-width:540px;font-size:.9rem;">${esc(t(it.k + ".d"))}</span>
          </span>
          <span class="tool-row__arrow">${icon("arrow", 26)}</span>
        </a>`).join("")}
      <hr class="rule rule-ink">
    </section>
  `;

  // Wire Hero Orbital Switcher
  const updateHeroCredit = (r) => {
    const el = document.getElementById("hero-credit");
    if (!el || !r.hero) return;
    el.textContent = "";
    loadPlace(r.hero).then((full) => {
      if (!full?.image || document.getElementById("hero-credit") !== el) return;
      const c = full.image;
      el.innerHTML = `${esc(t("photo"))}: ${esc(c.author || "—")} · ${esc(c.license || "")}` +
        (c.sourceUrl ? ` · <a href="${esc(c.sourceUrl)}" target="_blank" rel="noreferrer">${esc(t("source"))}</a>` : "");
    }).catch(() => {});
  };

  const setHeroScene = (idx) => {
    activeHero = idx;
    const r = heroScenes[idx];
    if (!r) return;
    document.querySelectorAll(".hero__slide").forEach((s, i) => s.classList.toggle("is-active", i === idx));
    document.querySelectorAll("[data-orbital]").forEach((b, i) => b.setAttribute("aria-current", i === idx ? "true" : "false"));
    const enterLink = document.getElementById("hero-enter-link");
    const enterReg = document.getElementById("hero-enter-region");
    const loc = document.getElementById("hero-loc");
    if (enterLink) enterLink.href = `./vung-dat.html?r=${encodeURIComponent(r.id)}`;
    if (enterReg) enterReg.textContent = regionName(r, lang);
    if (loc) loc.textContent = `${regionName(r, lang)} · ${r.center[0].toFixed(1)}°N, ${r.center[1].toFixed(1)}°E`;
    updateHeroCredit(r);
  };
  updateHeroCredit(curHero);
  document.querySelectorAll("[data-orbital]").forEach((btn) => {
    btn.addEventListener("click", () => setHeroScene(Number(btn.dataset.orbital)));
  });

  // Wire Region Index Hover Preview
  const prevImg = document.getElementById("r-preview-img");
  const prevCap = document.getElementById("r-preview-cap");
  document.querySelectorAll("[data-preview-r]").forEach((a) => {
    const showPreview = () => {
      const r = regionById(a.dataset.previewR);
      if (!r || !prevImg) return;
      const src = regionHero(r);
      if (src) prevImg.src = src;
      if (prevCap) prevCap.textContent = `${regionName(r, lang)} — ${regionBest(r, lang)}`;
    };
    a.addEventListener("mouseenter", showPreview);
    a.addEventListener("focus", showPreview);
  });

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
  const ghostEl = document.getElementById("hero-ghost");
  const prologueEl = document.getElementById("dv-prologue");
  const wordSpans = prologueEl ? [...prologueEl.querySelectorAll(".prologue__word")] : [];
  const layers = [...document.querySelectorAll("[data-j-layer]")];
  const inners = [...document.querySelectorAll("[data-j-inner]")];
  const dotBtns = [...document.querySelectorAll("[data-j-go]")];
  const jNum = document.getElementById("j-num");
  const jLat = document.getElementById("j-lat");
  const jMacro = document.getElementById("j-macro");
  const jTitle = document.getElementById("j-title");
  const jTag = document.getElementById("j-tag");
  const jLink = document.getElementById("j-link");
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
      if (ghostEl) ghostEl.style.transform = `translate3d(${(-prog * 22).toFixed(2)}%, 0, 0)`;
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

    // 3. Sticky Cross-Vietnam Journey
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
        const scale = 1.16 - clamp((prog * n - (i - 0.5)) / 1.5) * 0.14;
        inners[i].style.transform = `scale(${scale.toFixed(3)})`;
      }

      if (idx !== lastJourneyIdx) {
        lastJourneyIdx = idx;
        const r = journeyRegs[idx];
        journeyEl.style.backgroundColor = r.theme[0];
        if (jNum) jNum.textContent = String(idx + 1).padStart(2, "0");
        if (jLat) jLat.textContent = `${r.center[0].toFixed(1)}°N`;
        if (jMacro) jMacro.textContent = t("macro." + r.macro);
        if (jTitle) jTitle.textContent = regionName(r, lang);
        if (jTag) jTag.textContent = regionTagline(r, lang);
        if (jLink) jLink.href = `./vung-dat.html?r=${encodeURIComponent(r.id)}`;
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

function renderCompass() {
  const host = document.getElementById("compass-body");
  if (!host) return;
  const lang = langStore.get();
  const prefs = prefStore.get();
  const regs = topRegions(prefs, 3);
  const places = topPlaces(prefs, regs.map((x) => x.r.id), 6);
  const shownInts = showMoreInterests ? INTERESTS : INTERESTS.slice(0, 8);

  host.innerHTML = `
    <div class="compass__controls">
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
          <li class="compass__reg-item">
            <a href="./vung-dat.html?r=${encodeURIComponent(r.id)}" class="compass__reg-link">
              <span class="font-display text-seal" style="font-size:2.6rem;line-height:1;">${i + 1}</span>
              <span>
                <span class="font-display compass__reg-name" style="display:block;font-size:clamp(1.6rem,3vw,2.3rem);line-height:1.1;">${esc(regionName(r, lang))}</span>
                <span class="text-ink-2" style="display:block;margin-top:4px;font-size:.88rem;">
                  ${esc(reasons.length ? reasons.map((x) => t(x.k, x.v)).join(" · ") : regionTagline(r, lang))}
                </span>
              </span>
              ${imgHtml(regionHero(r), "", { cls: "compass__reg-thumb", tint: r.theme[0] })}
            </a>
          </li>`).join("")}
        <li style="list-style:none;padding-top:22px;">
          <a href="./chuyen-di.html?auto=1" class="btn btn-seal">${esc(t("home.compass.make"))} ${icon("arrow", 16)}</a>
          <p class="text-ink-2" style="margin-top:8px;font-size:.86rem;max-width:46ch;">${esc(t("home.compass.make.d", { n: prefs.days }))}</p>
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
              ${selectBtnHtml(p.id)}
            </li>`;
          }).join("")}
        </ul>
        <a href="./kham-pha.html?sort=fit" class="btn" style="margin-top:18px;">${esc(t("home.compass.all"))} ${icon("arrow", 16)}</a>
      </div>
    </div>
  `;

  const patch = (p) => { prefStore.set({ ...prefStore.get(), ...p, touched: true }); keepFocus(host, renderCompass); };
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
  initShell({ active: "home", overlay: true, onLangChange: renderHome });
  renderHome();
}).catch((err) => showLoadError("home-root", "home", err));
