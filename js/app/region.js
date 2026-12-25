// Dạo Việt — Region Panorama Stage & Story Controller (Pure Vanilla ES Module)
import {
  PLACES, REGIONS, esc, fmtMoney, groupName, hero, loadCoreData, loadPlace, monthName,
  placeById, placeName, placeShort, placesOfRegion, regionBest, regionById,
  regionEn, regionHero, regionIndex, regionName, regionTagline, shortIsOriginal,
  thumb, tx,
} from "./data.js";
import { isReducedMotion, journeyPos, langStore, toggleIn, visitedStore } from "./store.js";
import { favBtnHtml, icon, imgHtml, initShell, showLoadError, observeReveals, selectBtnHtml, t } from "./shell.js";

const OPTIONAL_TOURS = {
  "ha-giang": [{ href: "./ha-giang-3d.html", key: "region.open3d" }],
  "phan-thiet": [{ href: "./phan-thiet-3d.html", key: "region.open3d" }],
};

const clipText = (s, n) => (!s || s.length <= n ? s || "" : s.slice(0, n).replace(/\s+\S*$/, "") + "…");
const preload = (src) => { if (!src) return; const i = new Image(); i.src = src; };

const params = new URLSearchParams(location.search);
let regionId = params.get("r") || "ha-giang";
let selectedPlaceId = params.get("p") || null;
let infoOpen = false;
let containMode = false;
let keyHandler = null;

function renderPage() {
  if (keyHandler) { document.removeEventListener("keydown", keyHandler); keyHandler = null; }
  const lang = langStore.get();
  const r = regionById(regionId) || REGIONS[0];
  if (!r) return;
  regionId = r.id;

  const places = placesOfRegion(r.id);
  if (selectedPlaceId && !places.some((p) => p.id === selectedPlaceId)) selectedPlaceId = null;
  const order = [null, ...places.map((p) => p.id)];

  document.title = `${regionName(r, lang)} — Dạo Việt`;

  const idx = regionIndex(r.id);
  const prevR = REGIONS[(idx - 1 + REGIONS.length) % REGIONS.length];
  const nextR = REGIONS[(idx + 1) % REGIONS.length];
  const tours = OPTIONAL_TOURS[r.id] || [];
  const rEn = lang === "en" ? regionEn(r) : null;
  const rIntro = rEn?.intro || r.intro;
  const rWhy = rEn?.why || r.why;
  const rBest = regionBest(r, lang);
  const rBestNote = rEn?.bestNote || r.bestNote;
  const rTransport = rEn?.transport || r.transport;
  const rFood = rEn?.food || r.food;
  const rTips = rEn?.tips || r.tips;
  const withImg = PLACES.filter((p) => p.r === r.id && p.img);
  const storyImg = withImg.find((p) => p.id !== r.hero) || withImg[0];
  const showViOnly = lang !== "vi" && !rEn;

  const root = document.getElementById("region-root");
  root.innerHTML = `
    <!-- 1. FULLSCREEN PANORAMA STAGE -->
    <section class="stage on-dark" id="dv-stage" aria-roledescription="carousel" aria-label="${esc(regionName(r, lang))}" style="background:${esc(r.theme[0])};">
      <div class="stage__bg" id="st-bg"></div>
      <div class="stage__scrim"></div>

      <div class="stage__topbar">
        <a href="./index.html" class="eyebrow" style="text-decoration:none;color:rgba(255,255,255,.88);min-height:44px;display:inline-flex;align-items:center;">← ${esc(t("nav.home"))}</a>
        <div style="display:flex;gap:8px;align-items:center;">
          <button type="button" id="st-fit" class="btn btn-light btn-sm" aria-pressed="${containMode}">${icon("expand", 15)} ${esc(t("stage.fit"))}</button>
        </div>
      </div>

      <p id="st-noimg" style="display:none;position:absolute;left:50%;top:36%;transform:translateX(-50%);z-index:25;background:rgba(0,0,0,.6);padding:12px 18px;border-radius:8px;font-size:.88rem;max-width:90%;text-align:center;">
        ${esc(t("stage.noimg"))}
      </p>

      <aside id="st-drawer" class="stage__drawer" role="dialog" aria-label="${esc(t("stage.info"))}"></aside>

      <div class="stage__bottom">
        <div class="stage__caption">
          <div style="min-width:0;flex:1;">
            <p id="st-kicker" class="eyebrow" style="color:rgba(255,255,255,.82);"></p>
            <h1 id="st-title" class="stage__title balance"></h1>
            <p id="st-sub" style="margin-top:6px;max-width:600px;font-size:.96rem;color:rgba(255,255,255,.9);"></p>
            <p id="st-credit" style="margin-top:4px;font-size:11px;color:rgba(255,255,255,.72);"></p>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <button type="button" id="st-prev" class="btn btn-light" style="padding-inline:12px;" aria-label="${esc(t("prev"))}">${icon("left", 18)}</button>
            <button type="button" id="st-next" class="btn btn-light" style="padding-inline:12px;" aria-label="${esc(t("next"))}">${icon("right", 18)}</button>
            <button type="button" id="st-info-btn" class="btn btn-light" aria-expanded="${infoOpen}">${icon("info", 16)} ${esc(t("stage.info"))}</button>
          </div>
        </div>

        <div id="st-rail" class="stage__rail no-scrollbar" role="tablist" aria-label="${esc(t("stage.chapters"))}">
          ${order.map((id, i) => `
            <button type="button" role="tab" class="stage__tab" data-st-sel="${id ? esc(id) : ""}" aria-selected="${id === selectedPlaceId ? "true" : "false"}">
              ${i > 0 ? `<span style="font-size:10px;opacity:.62;margin-right:6px;">${String(i).padStart(2, "0")}</span>` : ""}${esc(id ? placeName(placeById(id), lang) : t("stage.overview"))}
            </button>`).join("")}
        </div>
      </div>
    </section>

    <!-- 2. REGION ATMOSPHERIC STORY & PRACTICAL GUIDE -->
    <div style="background:${esc(r.theme[2])};color:${esc(r.theme[0])};">
      <section class="wrap" style="padding-block:clamp(60px,8vw,108px);">
        <div style="display:grid;gap:40px;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));align-items:center;">
          <div>
            <p class="eyebrow" style="opacity:.8;">${esc(t("region.story"))}</p>
            <h2 class="font-display balance reveal" style="margin-top:10px;font-weight:300;font-size:clamp(1.9rem,4.4vw,3.4rem);line-height:1.08;">${esc(regionTagline(r, lang))}</h2>
            <p class="drop-cap pretty reveal" style="margin-top:24px;font-size:1.08rem;line-height:1.7;">${esc(rIntro)}</p>
            ${showViOnly ? `<p style="margin-top:10px;font-size:.78rem;opacity:.7;">${esc(t("region.vi.only"))}</p>` : ""}
          </div>
          ${storyImg ? `<div class="mask-reveal" style="border-radius:14px;overflow:hidden;aspect-ratio:4/3;">${imgHtml(hero(storyImg.id), placeName(storyImg, lang), { tint: r.theme[1], style: "width:100%;height:100%;" })}</div>` : ""}
        </div>

        <div style="margin-top:52px;padding-top:36px;border-top:1px solid currentColor;opacity:.92;display:grid;gap:36px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));">
          <div>
            <h3 class="eyebrow">${esc(t("region.why"))}</h3>
            <ol style="margin-top:14px;display:flex;flex-direction:column;gap:12px;">
              ${rWhy.map((w, k) => `<li style="display:flex;gap:14px;"><span class="font-display" style="font-size:1.7rem;line-height:1;opacity:.5;">${k + 1}</span><span>${esc(w)}</span></li>`).join("")}
            </ol>
          </div>
          <div>
            <h3 class="eyebrow">${esc(t("best"))} — ${esc(rBest)}</h3>
            <div role="img" aria-label="${esc(rBest)}" style="margin-top:14px;display:grid;grid-template-columns:repeat(12,1fr);gap:4px;">
              ${Array.from({ length: 12 }, (_, m) => m + 1).map((m) => `
                <div style="text-align:center;">
                  <div style="height:36px;border-radius:4px;background:${r.bestM.includes(m) ? esc(r.theme[1]) : "rgba(0,0,0,.08)"};"></div>
                  <span style="display:block;margin-top:4px;font-size:11px;opacity:.75;">${lang === "vi" ? m : esc(monthName(m, lang).replace(/月|월/, "").slice(0, 3))}</span>
                </div>`).join("")}
            </div>
            <p style="margin-top:12px;font-size:.9rem;opacity:.85;">${esc(rBestNote)}</p>
            <p style="margin-top:12px;font-size:.9rem;"><strong>${esc(t("region.days"))}:</strong> ${r.days[0]}–${r.days[1]} ${esc(t("days"))}</p>
          </div>
        </div>

        <dl style="margin-top:40px;padding-top:32px;border-top:1px solid rgba(0,0,0,.16);display:grid;gap:28px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));">
          <div><dt class="eyebrow">${esc(t("transport"))}</dt><dd style="margin-top:8px;font-size:.95rem;">${esc(rTransport)}</dd></div>
          <div><dt class="eyebrow">${esc(t("food"))}</dt><dd style="margin-top:8px;font-size:.95rem;">${esc(rFood)}</dd></div>
          <div><dt class="eyebrow">${esc(t("tips"))}</dt><dd style="margin-top:8px;font-size:.95rem;"><ul style="list-style:disc;padding-left:18px;display:flex;flex-direction:column;gap:4px;">${rTips.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></dd></div>
        </dl>

        ${tours.length ? `
          <div style="margin-top:36px;padding-top:24px;border-top:1px solid rgba(0,0,0,.16);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;">
            <div style="max-width:560px;">
              <p class="eyebrow" style="opacity:.82;">${esc(t("region.opt3d"))}</p>
              <p style="margin-top:4px;font-size:.9rem;opacity:.78;">${esc(t("region.opt3d.d"))}</p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              ${tours.map((item) => {
                const lq = lang === "vi" ? "" : `?lang=${lang === "zh" ? "zh-Hans" : lang}`;
                return `<a href="${esc(item.href + lq)}" class="btn">${esc(t(item.key))} ${icon("arrow", 16)}</a>`;
              }).join("")}
            </div>
          </div>` : ""}
      </section>

      <!-- 3. ALL PLACES IN THIS REGION -->
      <section class="wrap" style="padding-bottom:72px;" aria-label="${esc(t("region.places"))}">
        <div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;padding-top:24px;border-top:1px solid currentColor;margin-bottom:28px;">
          <h2 class="font-display" style="font-weight:300;font-size:clamp(1.9rem,4vw,3.1rem);">${esc(t("region.places"))} (${places.length})</h2>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <a href="./ban-do.html?r=${encodeURIComponent(r.id)}" class="btn btn-sm">${icon("pin", 15)} ${esc(t("nav.map"))}</a>
            <a href="./kham-pha.html?r=${encodeURIComponent(r.id)}" class="btn btn-sm">${esc(t("region.filter"))}</a>
          </div>
        </div>
        <div class="place-grid">
          ${places.map((p) => `
            <article class="place-card reveal" style="color:var(--ink);">
              <div class="place-card__media">
                <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" style="display:block;width:100%;height:100%;">
                  ${imgHtml(p.img ? thumb(p.id) : null, placeName(p, lang), { tint: r.theme[0], style: "width:100%;height:100%;" })}
                </a>
                <div class="place-card__actions">
                  ${favBtnHtml(p.id, { light: true })}
                  ${selectBtnHtml(p.id, { light: true })}
                </div>
              </div>
              <div class="place-card__body">
                <p class="eyebrow text-seal" style="font-size:.66rem;">${esc(groupName(p.r, p.g) || regionName(r, lang))}</p>
                <a href="./dia-danh.html?id=${encodeURIComponent(p.id)}" class="place-card__title" style="margin-top:4px;">${esc(placeName(p, lang))}</a>
                <p class="text-ink-2" style="margin-top:6px;font-size:.86rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(placeShort(p, lang))}</p>
              </div>
            </article>`).join("")}
        </div>
      </section>

      <!-- 4. PREV / NEXT REGION -->
      <nav aria-label="${esc(t("region.next"))}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));border-top:1px solid rgba(0,0,0,.2);">
        ${[
          { x: prevR, k: "region.prev", dir: "left" },
          { x: nextR, k: "region.next", dir: "right" },
        ].map(({ x, k, dir }) => `
          <a href="./vung-dat.html?r=${encodeURIComponent(x.id)}" class="on-dark" style="position:relative;display:flex;align-items:flex-end;justify-content:space-between;min-height:240px;padding:28px 32px;color:#fff;text-decoration:none;overflow:hidden;background:${esc(x.theme[0])};${dir === "left" ? "flex-direction:row-reverse;" : ""}">
            ${x.hero ? `<img src="${esc(regionHero(x))}" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75;">` : ""}
            <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,.15));"></div>
            <div style="position:relative;z-index:2;">
              <p class="eyebrow" style="color:rgba(255,255,255,.8);">${esc(t(k))}</p>
              <p class="font-display" style="font-size:clamp(2rem,4vw,3.4rem);font-weight:300;">${esc(regionName(x, lang))}</p>
            </div>
            <span style="position:relative;z-index:2;">${icon(dir, 32)}</span>
          </a>`).join("")}
      </nav>
    </div>
  `;

  // Stage controller functions
  const bgEl = document.getElementById("st-bg");
  const noImgEl = document.getElementById("st-noimg");
  const kickerEl = document.getElementById("st-kicker");
  const titleEl = document.getElementById("st-title");
  const subEl = document.getElementById("st-sub");
  const creditEl = document.getElementById("st-credit");
  const drawerEl = document.getElementById("st-drawer");
  const infoBtn = document.getElementById("st-info-btn");
  const fitBtn = document.getElementById("st-fit");
  const railEl = document.getElementById("st-rail");

  const renderDrawer = (place) => {
    drawerEl.classList.toggle("is-open", infoOpen);
    infoBtn.setAttribute("aria-expanded", String(infoOpen));
    if (!infoOpen) return;

    const visited = visitedStore.get();
    drawerEl.innerHTML = `
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid var(--line);">
        <div style="min-width:0;">
          <p class="eyebrow text-seal">${esc(place ? (groupName(place.r, place.g) || regionName(r, lang)) : t("macro." + r.macro))}</p>
          <h2 class="font-display" style="font-size:1.5rem;line-height:1.2;">${esc(place ? placeName(place, lang) : regionName(r, lang))}</h2>
        </div>
        <button type="button" id="st-drawer-close" class="icon-btn" aria-label="${esc(t("close"))}">${icon("close", 20)}</button>
      </div>
      <div id="st-drawer-body" style="flex:1;overflow-y:auto;padding:16px 18px;font-size:.94rem;line-height:1.65;">
        ${!place
          ? `<p>${esc(rIntro)}</p><p style="margin-top:10px;"><strong>${esc(t("best"))}:</strong> ${esc(rBest)}</p><p style="margin-top:8px;"><strong>${esc(t("transport"))}:</strong> ${esc(rTransport)}</p>`
          : `<p class="text-mute">${esc(t("loading"))}</p>`}
      </div>
      ${place ? `
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:10px 14px;border-top:1px solid var(--line);">
          ${favBtnHtml(place.id)}
          ${selectBtnHtml(place.id)}
          <button type="button" id="st-vis-btn" class="chip" aria-pressed="${visited.includes(place.id)}">${esc(visited.includes(place.id) ? t("visited.yes") : t("visited.mark"))}</button>
          <a href="./dia-danh.html?id=${encodeURIComponent(place.id)}" class="btn btn-solid btn-sm" style="margin-left:auto;">${esc(t("read.full"))} ${icon("arrow", 15)}</a>
        </div>` : ""}
    `;
    drawerEl.querySelector("#st-drawer-close").addEventListener("click", () => { infoOpen = false; renderDrawer(place); });
    const visBtn = drawerEl.querySelector("#st-vis-btn");
    if (visBtn && place) {
      visBtn.addEventListener("click", () => { toggleIn(visitedStore, place.id); renderDrawer(place); });
    }
    if (place) {
      loadPlace(place.id).then((full) => {
        const body = document.getElementById("st-drawer-body");
        if (!body) return;
        const tk = full.ticket;
        body.innerHTML = `
          <p>${esc(tx(full.intro, full, lang))}</p>
          ${full.experiences?.[0] ? `<p style="margin-top:12px;border-left:2px solid var(--seal);padding-left:12px;color:var(--ink-2);">${esc(tx(full.experiences[0], full, lang))}</p>` : ""}
          <dl style="margin-top:14px;display:grid;grid-template-columns:auto 1fr;gap:6px 14px;font-size:.86rem;">
            <dt class="text-mute">${esc(t("duration"))}</dt>
            <dd>${esc(full.durationMin ? `${full.durationMin} ${t("min")}${full.durationEst ? ` (${t("estimate")})` : ""}` : t("na"))}</dd>
            <dt class="text-mute">${esc(t("ticket"))}</dt>
            <dd>${esc(tk ? (tk.amount && !tk.unverified ? fmtMoney(tk.amount, lang) + " — " : "") + (tk.unverified ? t("unverified") + ": " : "") + tx(tk.text, full, lang) : t("na"))}</dd>
          </dl>
          ${lang !== "vi" && shortIsOriginal(place, lang) && !full.trMap ? `<p class="text-mute" style="margin-top:10px;font-size:.76rem;">${esc(t("content.vi.only"))}</p>` : ""}
        `;
      }).catch(() => {
        const body = document.getElementById("st-drawer-body");
        if (body) body.innerHTML = `<p>${esc(placeShort(place, lang))}</p>`;
      });
    }
  };

  const stageEl = document.getElementById("dv-stage");
  let stageReqId = 0;

  const updateStage = () => {
    const reqId = ++stageReqId;
    const place = selectedPlaceId ? placeById(selectedPlaceId) : null;
    const src = place && place.img ? hero(place.id) : regionHero(r);
    const fallbackSrc = regionHero(r);
    const noImg = Boolean(place && !place.img);

    stageEl.classList.toggle("is-contain", containMode);
    bgEl.classList.toggle("is-contain", containMode);
    bgEl.innerHTML = (containMode && src ? `<img class="stage__blur-back" src="${esc(src)}" alt="" aria-hidden="true">` : "") +
      (src ? `<img class="stage__main-img" src="${esc(src)}" alt="${esc(place ? placeName(place, lang) : regionName(r, lang))}" loading="eager" decoding="async" style="${noImg ? "filter:blur(6px) brightness(.7);" : ""}">` : "");
    const mainImg = bgEl.querySelector(".stage__main-img");
    if (mainImg) {
      const markLoaded = () => mainImg.classList.add("is-loaded");
      if (mainImg.complete && mainImg.naturalWidth > 0) markLoaded();
      else mainImg.addEventListener("load", markLoaded, { once: true });
      mainImg.addEventListener("error", () => {
        if (fallbackSrc && mainImg.getAttribute("src") !== fallbackSrc) {
          mainImg.src = fallbackSrc;
          const blurImg = bgEl.querySelector(".stage__blur-back");
          if (blurImg) blurImg.src = fallbackSrc;
        } else {
          mainImg.style.display = "none";
        }
      }, { once: true });
    }
    noImgEl.style.display = noImg ? "block" : "none";

    kickerEl.textContent = place
      ? `${String(places.indexOf(place) + 1).padStart(2, "0")} / ${String(places.length).padStart(2, "0")} · ${groupName(place.r, place.g) || regionName(r, lang)}`
      : `${t("macro." + r.macro)} · ${r.center[0].toFixed(1)}°N, ${r.center[1].toFixed(1)}°E`;
    titleEl.textContent = place ? placeName(place, lang) : regionName(r, lang);
    subEl.textContent = place ? clipText(placeShort(place, lang), 135) : regionTagline(r, lang);
    creditEl.textContent = "";

    const creditId = place && place.img ? place.id : (!place && r.hero ? r.hero : null);
    if (creditId) {
      loadPlace(creditId).then((full) => {
        if (reqId !== stageReqId || !full?.image) return;
        creditEl.textContent = `${t("photo")}: ${full.image.author || "—"} · ${full.image.license || ""}`;
      }).catch(() => {});
    }

    railEl.querySelectorAll("[data-st-sel]").forEach((btn) => {
      const on = (btn.dataset.stSel || null) === selectedPlaceId;
      btn.setAttribute("aria-selected", String(on));
      // Chỉ cuộn ngang thanh tab; scrollIntoView sẽ kéo cả trang về đầu
      if (on) railEl.scrollTo({
        left: railEl.scrollLeft + btn.getBoundingClientRect().left - railEl.getBoundingClientRect().left - (railEl.clientWidth - btn.offsetWidth) / 2,
        behavior: isReducedMotion() ? "auto" : "smooth",
      });
    });

    // Preload neighbors
    const pos = order.indexOf(selectedPlaceId);
    [order[(pos + 1) % order.length], order[(pos - 1 + order.length) % order.length]].forEach((nid) => {
      if (nid) {
        const np = placeById(nid);
        if (np?.img) preload(hero(np.id));
      }
    });

    renderDrawer(place);
  };

  const selectChapter = (id) => {
    selectedPlaceId = id || null;
    if (selectedPlaceId) journeyPos.set((m) => ({ ...m, [r.id]: selectedPlaceId }));
    const u = new URLSearchParams();
    u.set("r", r.id);
    if (selectedPlaceId) u.set("p", selectedPlaceId);
    history.replaceState(null, "", `./vung-dat.html?${u.toString()}`);
    updateStage();
  };

  const step = (delta) => {
    const i = order.indexOf(selectedPlaceId);
    selectChapter(order[(i + delta + order.length) % order.length]);
  };

  document.getElementById("st-prev").addEventListener("click", () => step(-1));
  document.getElementById("st-next").addEventListener("click", () => step(1));
  infoBtn.addEventListener("click", () => { infoOpen = !infoOpen; renderDrawer(selectedPlaceId ? placeById(selectedPlaceId) : null); });
  fitBtn.addEventListener("click", () => { containMode = !containMode; fitBtn.setAttribute("aria-pressed", String(containMode)); updateStage(); });
  railEl.querySelectorAll("[data-st-sel]").forEach((btn) => {
    btn.addEventListener("click", () => selectChapter(btn.dataset.stSel || null));
  });

  // Swipe support
  let pt = null;
  stageEl.addEventListener("pointerdown", (e) => { pt = { x: e.clientX, y: e.clientY }; });
  stageEl.addEventListener("pointerup", (e) => {
    if (!pt) return;
    const dx = e.clientX - pt.x, dy = e.clientY - pt.y;
    pt = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) step(dx < 0 ? 1 : -1);
  });

  // Keyboard navigation
  keyHandler = (e) => {
    if (e.target.matches("input,textarea,select") || e.altKey || e.ctrlKey || e.metaKey) return;
    // Đang đọc phần dưới thì phím mũi tên không đổi khung hình phía trên
    if (stageEl.getBoundingClientRect().bottom < window.innerHeight * 0.4) return;
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "Escape") {
      if (infoOpen) { infoOpen = false; renderDrawer(selectedPlaceId ? placeById(selectedPlaceId) : null); }
      else if (selectedPlaceId) selectChapter(null);
    }
  };
  document.addEventListener("keydown", keyHandler);

  updateStage();
  observeReveals(root);
}

loadCoreData().then(() => {
  initShell({ active: "region", overlay: true, hideDock: true, onLangChange: renderPage });
  renderPage();
}).catch((err) => showLoadError("region-root", "region", err));
