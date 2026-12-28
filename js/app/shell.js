// Dạo Việt — Shared Page Shell (Header, Footer, SelectionDock, Icons, Reveal, Lightbox)
import { LANGS, PLACES, REGIONS, esc, ticketParts, tx, loadCredits, loadTexts, photoFocus, photoFocusY, placeById, placeName, tFor } from "./data.js";
import { basketStore, favStore, importToPlan, isReducedMotion, langStore, motionStore, planStore, plannedIds, takeLegacyQueue, toggleIn } from "./store.js";
import { setupSearch } from "./search.js";
import { festSwitchHtml, initFestive } from "./festive.js";

const ICON_PATHS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  left: '<path d="M15 6l-6 6 6 6"/>',
  right: '<path d="M9 6l6 6-6 6"/>',
  up: '<path d="M6 15l6-6 6 6"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  heart: '<path d="M12 20s-7-4.5-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.5-9 9-9 9z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="M5 13l4 4L19 7"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 10v6M12 7h.01"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13"/>',
  print: '<path d="M6 9V4h12v5M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v6H6z"/>',
};

/** Thanh cuộn ngang: hiện mũi tên ở mép phải khi còn mục bị khuất, chạm vào thì cuộn tiếp. */
export function scrollHint(el) {
  if (!el) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "rail-more no-print";
  btn.tabIndex = -1;
  btn.setAttribute("aria-hidden", "true");
  btn.innerHTML = icon("right", 18);
  el.after(btn);
  const sync = () => btn.classList.toggle("is-on", el.scrollLeft + el.clientWidth < el.scrollWidth - 12);
  btn.addEventListener("click", () => el.scrollBy({ left: el.clientWidth * 0.7, behavior: isReducedMotion() ? "auto" : "smooth" }));
  el.addEventListener("scroll", sync, { passive: true });
  new ResizeObserver(sync).observe(el);
  document.fonts?.ready.then(sync);
  sync();
}

export function icon(name, size = 18, filled = false) {
  const fill = filled ? "currentColor" : "none";
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
}

export function t(key, vars) {
  return tFor(langStore.get(), key, vars);
}

export function favBtnHtml(id, { light = false, label = false } = {}) {
  const on = favStore.get().includes(id);
  const txt = on ? t("fav.remove") : t("fav.add");
  return `<button type="button" class="icon-btn${light ? " is-light" : ""}${label ? " is-label" : ""}" data-action="fav" data-id="${esc(id)}" aria-pressed="${on}" aria-label="${esc(txt)}" title="${esc(txt)}">${icon("heart", 18, on)}${label ? `<span>${esc(on ? t("fav.saved") : t("fav.short"))}</span>` : ""}</button>`;
}

export function selectBtnHtml(id, { light = false, label = false } = {}) {
  const on = basketStore.get().includes(id);
  const txt = on ? t("sel.remove") : t("sel.add");
  return `<button type="button" class="icon-btn${light ? " is-light" : ""}${label ? " is-label" : ""}" data-action="select" data-id="${esc(id)}" aria-pressed="${on}" aria-label="${esc(txt)}" title="${esc(txt)}">${icon(on ? "check" : "plus", 18)}${label ? `<span>${esc(on ? t("sel.on") : t("sel.short"))}</span>` : ""}</button>`;
}

/** Tranh nền cho nơi chưa có ảnh riêng: trời, nắng, núi và mặt nước theo màu của vùng. Không ghi chữ lên khung ảnh. */
export function noPhotoArt() {
  return `<svg class="dv-img__art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <circle class="dv-art__sun" cx="226" cy="72" r="22"/>
    <path d="M0 122 L46 84 L78 108 L122 66 L170 112 L208 88 L252 118 L292 94 L320 112 V200 H0Z" fill="#fff" fill-opacity=".1"/>
    <path d="M0 146 Q44 112 92 134 T184 130 T268 136 T320 126 V200 H0Z" fill="#fff" fill-opacity=".12"/>
    <path d="M0 164 Q70 146 150 160 T320 154 V200 H0Z" fill="#000" fill-opacity=".2"/>
    <g fill="none" stroke="#fff" stroke-linecap="round">
      <path class="dv-art__water" d="M190 172 H262 M206 180 H246 M216 188 H236" stroke-opacity=".34" stroke-width="1.6"/>
      <path d="M92 52 q6 -6 11 0 q5 -6 11 0 M122 40 q4 -4 8 0 q4 -4 8 0" stroke-opacity=".5" stroke-width="1.4"/>
    </g>
  </svg>`;
}

export function imgHtml(src, alt, { cls = "", tint = "#1c1a16", eager = false, contain = false, style = "" } = {}) {
  if (!src) {
    return `<div class="dv-img dv-img--placeholder ${cls}" style="background:${esc(tint)};${style}">
      ${noPhotoArt()}
    </div>`;
  }
  return `<div class="dv-img${contain ? " is-contain" : ""} ${cls}" style="background:${esc(tint)};${style}">
    <img src="${esc(src)}" alt="${esc(alt || "")}" loading="${eager ? "eager" : "lazy"}" decoding="${eager ? "sync" : "async"}" onload="this.classList.add('is-loaded')" onerror="this.style.display='none';this.parentElement.classList.add('dv-img--placeholder')">
  </div>`;
}

export function hydrateImages(root = document) {
  root.querySelectorAll(".dv-img img:not(.is-loaded)").forEach((img) => {
    if (img.complete && img.naturalWidth > 0) img.classList.add("is-loaded");
  });
}

/** Vẽ lại một vùng mà không làm mất con trỏ của người dùng bàn phím. */
/* Mỗi vùng một bộ màu: 2 màu trầm (đậm, nhạt) + đúng 1 màu nổi. */
export function setTheme(theme) {
  if (!theme) return;
  ["--c-deep", "--c-pop", "--c-soft"].forEach((k, i) => document.documentElement.style.setProperty(k, theme[i]));
}

/** Tô màu nổi cho vế cuối của câu tiêu đề. */
export function popLast(text) {
  const m = /^(.*(?:[,，、。.]))\s*(\S.*)$/u.exec(text.replace(/[.。]$/u, ""));
  if (!m) return esc(text);
  const end = /[.。]$/u.test(text) ? text.slice(-1) : "";
  return `${esc(m[1])}${/[，、。]$/u.test(m[1]) ? "" : " "}<em class="pop">${esc(m[2] + end)}</em>`;
}

/* Khung ảnh lớn: giữ đúng tỉ lệ ảnh rồi lia chậm dọc/ngang phần bị khung che, không phóng to thêm. */
const panoSizes = typeof ResizeObserver === "function"
  ? new ResizeObserver((entries) => entries.forEach((e) => e.target.querySelectorAll("img[data-pano]").forEach(fitPano)))
  : null;

/** Thời điểm mà chuyển động ease-in-out đi được p quãng đường, để ảnh bắt đầu lia đúng tại điểm nhấn. */
function easeInOutTime(p) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 20; i++) {
    const s = (lo + hi) / 2;
    if (3 * (1 - s) * s * s + s ** 3 < p) lo = s; else hi = s;
  }
  return 3 * (1 - lo) ** 2 * lo * .42 + 3 * (1 - lo) * lo * lo * .58 + lo ** 3;
}

function fitPano(img) {
  const frame = img.parentElement;
  if (!frame || !img.naturalWidth) return;
  const w = frame.clientWidth, h = frame.clientHeight;
  if (!w || !h) return;
  const ratio = img.naturalWidth / img.naturalHeight;
  const sideways = ratio > w / h;
  const hidden = Math.round(sideways ? h * ratio - w : w / ratio - h);
  img.classList.toggle("pano-x", sideways);
  img.classList.toggle("pano-y", !sideways);
  const src = img.getAttribute("src");
  const fy = photoFocusY(src);
  const want = sideways ? photoFocus(src) * h * ratio - w / 2 : fy === null ? hidden * .4 : fy * w / ratio - h / 2;
  const at = hidden > 0 ? Math.min(1, Math.max(0, want / hidden)) : .5;
  img.style.setProperty("--pan", `${-hidden}px`);
  img.style.setProperty("--pan-p", at.toFixed(3));
  img.style.setProperty("--pan-at", (sideways || fy !== null ? easeInOutTime(at) : 0).toFixed(3));
  img.style.setProperty("--pan-t", `${Math.min(45, Math.max(16, hidden / 22)).toFixed(0)}s`);
}

/** Kéo ngang ảnh bằng ngón tay hoặc chuột để xem tới hai đầu; thả ra một lát thì ảnh tự lia tiếp từ chỗ đó. */
export function wirePanDrag(frame) {
  let drag = null, resume = 0;
  frame.classList.add("pan-drag");
  frame.addEventListener("pointerdown", (e) => {
    const img = frame.querySelector("img[data-pano].pano-x");
    const hidden = img ? -parseFloat(img.style.getPropertyValue("--pan")) : 0;
    if (e.button || !(hidden > 8) || frame.classList.contains("is-contain") || e.target.closest("a, button")) return;
    drag = { img, hidden, x: e.clientX, at: -new DOMMatrix(getComputedStyle(img).transform).m41 / hidden, moving: false };
  });
  frame.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moving) {
      if (Math.abs(dx) < 6) return;
      drag.moving = true;
      clearTimeout(resume);
      frame.setPointerCapture(e.pointerId);
      frame.classList.add("is-dragging");
    }
    const at = Math.min(1, Math.max(0, drag.at - dx / drag.hidden));
    const anim = drag.img.getAnimations?.()[0];
    if (!anim) { drag.img.style.setProperty("--pan-p", at.toFixed(4)); return; }
    const { delay, duration } = anim.effect.getComputedTiming();
    anim.pause();
    anim.currentTime = duration * (2 + easeInOutTime(at)) + delay;
  });
  const end = () => {
    if (drag?.moving) {
      const { img } = drag;
      resume = setTimeout(() => img.getAnimations?.()[0]?.play(), 1500);
    }
    drag = null;
    frame.classList.remove("is-dragging");
  };
  frame.addEventListener("pointerup", end);
  frame.addEventListener("pointercancel", end);
}

export function wirePanoramas(root = document) {
  root.querySelectorAll("img[data-pano]").forEach((img) => {
    if (img.complete && img.naturalWidth) fitPano(img);
    img.addEventListener("load", () => fitPano(img));
    if (img.parentElement) panoSizes?.observe(img.parentElement);
  });
}

export function keepFocus(root, render) {
  const el = document.activeElement;
  let sel = "";
  if (el && root?.contains(el)) {
    const data = [...el.attributes].find((a) => a.name.startsWith("data-") && a.name !== "data-action");
    if (el.id) sel = `#${CSS.escape(el.id)}`;
    else if (data) sel = `[${data.name}="${CSS.escape(data.value)}"]`;
  }
  render();
  if (sel) root.querySelector(sel)?.focus({ preventScroll: true });
}

/** Báo lỗi tải dữ liệu kèm nút thử lại, thay cho trang trắng. */
export function showLoadError(rootId, active, err) {
  console.error(err);
  if (!document.getElementById("dv-header")) initShell({ active, hideDock: true, onLangChange: () => showLoadError(rootId, active, err) });
  const root = document.getElementById(rootId);
  if (!root) return;
  root.innerHTML = `<div class="wrap" style="padding:130px 20px 80px;text-align:center;">
    <p class="notice notice-warn" role="alert">${esc(t("err.load"))}</p>
    <button type="button" class="btn btn-solid" style="margin-top:18px;">${esc(t("err.retry"))}</button>
  </div>`;
  root.querySelector("button").addEventListener("click", () => location.reload());
}

// Observe reveal elements with subtle stagger cascade
let revealObserver = null;
export function observeReveals(root = document) {
  hydrateImages(root);
  const els = root.querySelectorAll(".reveal:not(.is-in), .mask-reveal:not(.is-in)");
  if (!els.length) return;
  if (isReducedMotion() || !("IntersectionObserver" in window)) {
    els.forEach((el) => el.classList.add("is-in"));
    return;
  }
  els.forEach((el, idx) => {
    if (!el.style.transitionDelay) {
      el.style.transitionDelay = `${(idx % 4) * 55}ms`;
    }
  });
  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            revealObserver.unobserve(en.target);
          }
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.04 }
    );
  }
  els.forEach((el) => revealObserver.observe(el));
}

// Sync motion preference class on <html>
export function syncMotionClass() {
  document.documentElement.classList.toggle("reduce-motion", motionStore.get());
}

// Lightbox
let lbEl = null;
export function openLightbox(src, caption = "") {
  if (!lbEl) {
    lbEl = document.createElement("div");
    lbEl.className = "lightbox";
    lbEl.setAttribute("role", "dialog");
    lbEl.setAttribute("aria-modal", "true");
    lbEl.innerHTML = `<button type="button" class="lightbox__close" aria-label="Close">${icon("close", 22)}</button><img class="lightbox__img" src="" alt=""><p class="lightbox__cap"></p>`;
    document.body.appendChild(lbEl);
    lbEl.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lbEl.addEventListener("click", (e) => { if (e.target === lbEl) closeLightbox(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && lbEl.classList.contains("is-open")) closeLightbox(); });
  }
  lbEl.querySelector(".lightbox__img").src = src;
  lbEl.querySelector(".lightbox__img").alt = caption;
  lbEl.querySelector(".lightbox__close").setAttribute("aria-label", t("close"));
  lbEl.querySelector(".lightbox__cap").textContent = caption;
  lbEl.classList.add("is-open");
  document.body.style.overflow = "hidden";
}
export function closeLightbox() {
  if (!lbEl) return;
  lbEl.classList.remove("is-open");
  document.body.style.overflow = "";
}

// Global event delegation for fav / select / lightbox buttons
let delegated = false;
function setupDelegation() {
  if (delegated) return;
  delegated = true;
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const act = btn.dataset.action;
    const id = btn.dataset.id;
    if (act === "fav" && id) {
      e.preventDefault();
      toggleIn(favStore, id);
      syncActionButtons();
    } else if (act === "select" && id) {
      e.preventDefault();
      toggleIn(basketStore, id);
      syncActionButtons();
    } else if (act === "lightbox" && btn.dataset.src) {
      e.preventDefault();
      openLightbox(btn.dataset.src, btn.dataset.cap || "");
    }
  });
}

export function syncActionButtons() {
  const favs = favStore.get();
  const basket = basketStore.get();
  document.querySelectorAll('[data-action="fav"]').forEach((btn) => {
    const id = btn.dataset.id;
    const on = favs.includes(id);
    const label = btn.classList.contains("is-label");
    btn.setAttribute("aria-pressed", String(on));
    const txt = on ? t("fav.remove") : t("fav.add");
    btn.setAttribute("aria-label", txt);
    btn.title = txt;
    btn.innerHTML = icon("heart", 18, on) + (label ? `<span>${esc(on ? t("fav.saved") : t("fav.short"))}</span>` : "");
  });
  document.querySelectorAll('[data-action="select"]').forEach((btn) => {
    const id = btn.dataset.id;
    const on = basket.includes(id);
    const label = btn.classList.contains("is-label");
    btn.setAttribute("aria-pressed", String(on));
    const txt = on ? t("sel.remove") : t("sel.add");
    btn.setAttribute("aria-label", txt);
    btn.title = txt;
    btn.innerHTML = icon(on ? "check" : "plus", 18) + (label ? `<span>${esc(on ? t("sel.on") : t("sel.short"))}</span>` : "");
  });
}

/**
 * Initialize shared Header, Footer, SelectionDock, language switcher & motion toggle.
 * @param {{ active: string, overlay?: boolean, hideDock?: boolean, onLangChange?: () => void }} opts
 */
/** Khối "Nguồn & giấy phép" cuối trang: ghi công ở đây, không đè chữ lên ảnh. */
export function creditsBlockHtml() {
  return `
    <section class="photo-credits no-print" id="dv-photo-credits">
      <details class="wrap">
        <summary>${esc(t("credits.block"))}</summary>
        <div data-credits-refs></div>
        <div data-credits-photos><p>${esc(t("loading"))}</p></div>
        <p><a href="./ghi-cong.html">${esc(t("credits.all"))}</a></p>
      </details>
    </section>`;
}

/** Khi mở khối, liệt kê ảnh đang có trong trang; extraIds là ảnh chỉ hiện khi rê chuột hoặc chuyển cảnh. */
export function wireCreditsBlock(root, extraIds = []) {
  const box = root.querySelector("#dv-photo-credits details");
  box?.addEventListener("toggle", async () => {
    if (!box.open) return;
    const out = box.querySelector("[data-credits-photos]");
    try {
      const all = await loadCredits();
      const files = new Set();
      root.querySelectorAll("img").forEach((img) => {
        const m = (img.getAttribute("src") || "").match(/img\/([htg])\/([\w-]+\.webp)/);
        if (m) files.add(`${m[1] === "t" ? "h" : m[1]}/${m[2]}`);
      });
      extraIds.forEach((id) => files.add(`h/${id}.webp`));
      const byFile = new Map(all.map((c) => [c.file, c]));
      const lang = langStore.get();
      const rows = [...files].map((f) => byFile.get(f)).filter(Boolean).map((c) => {
        const place = placeById(c.id);
        const lic = c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noreferrer">${esc(c.license)}</a>` : esc(c.license || "");
        const src = c.sourceUrl ? ` · <a href="${esc(c.sourceUrl)}" target="_blank" rel="noreferrer">${esc(t("source"))}</a>` : "";
        const cropped = /cắt bỏ/.test(c.modification || "") ? ` · <span lang="vi">${esc(c.modification)}</span>` : "";
        return `<li><strong>${esc(place ? placeName(place, lang) : c.name)}:</strong> ${esc(c.author || "—")} · ${lic}${src}${cropped}</li>`;
      });
      out.innerHTML = `<h3>${esc(t("cr.images"))}</h3><ul class="photo-credits__list">${rows.join("")}</ul><p>${esc(t("credits.mod"))}</p>`;
    } catch {
      out.innerHTML = "";
    }
  });
}

export function initShell(opts = {}) {
  const { active = "", overlay = false, hideDock = false, onLangChange } = opts;
  setupDelegation();
  setupSearch();
  syncMotionClass();
  const fromLegacy = takeLegacyQueue();
  if (fromLegacy.length) basketStore.set((prev) => [...new Set([...prev, ...fromLegacy])]);

  let headerEl = document.getElementById("dv-header");
  let drawerEl = document.getElementById("dv-mobile-nav");
  let footerEl = document.getElementById("dv-footer");
  let dockEl = document.getElementById("dv-dock");
  let progEl = document.getElementById("dv-read-progress");
  let drawerOpen = false;
  let dockExpanded = false;

  if (!progEl) {
    progEl = document.createElement("div");
    progEl.id = "dv-read-progress";
    progEl.className = "read-progress no-print";
    progEl.setAttribute("aria-hidden", "true");
    document.body.prepend(progEl);
  }
  if (!headerEl) {
    headerEl = document.createElement("header");
    headerEl.id = "dv-header";
    headerEl.className = "site-header";
    progEl.after(headerEl);
  }
  if (!drawerEl) {
    drawerEl = document.createElement("div");
    drawerEl.id = "dv-mobile-nav";
    drawerEl.className = "mobile-drawer";
    drawerEl.setAttribute("role", "dialog");
    drawerEl.setAttribute("aria-modal", "true");
    headerEl.after(drawerEl);
  }
  if (!dockEl) {
    dockEl = document.createElement("aside");
    dockEl.id = "dv-dock";
    dockEl.className = "selection-dock no-print";
    document.body.appendChild(dockEl);
  }
  if (!footerEl) {
    footerEl = document.createElement("footer");
    footerEl.id = "dv-footer";
    footerEl.className = "site-footer";
    document.body.appendChild(footerEl);
  }

  const updateHeaderStyle = () => {
    const scrolled = window.scrollY > 40;
    const isLight = overlay && !scrolled && !drawerOpen;
    headerEl.classList.toggle("is-light", isLight);
    headerEl.classList.toggle("is-solid", !isLight);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    progEl.style.width = `${Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)).toFixed(1)}%`;
  };

  const renderHeader = () => {
    const lang = langStore.get();
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
    const skipEl = document.querySelector(".skip-link");
    if (skipEl) skipEl.textContent = t("nav.skip");
    const favCount = favStore.get().length;
    const tripBadge = new Set([...basketStore.get(), ...plannedIds(planStore.get())]).size;
    const reduced = motionStore.get();

    const links = [
      { id: "home", href: "./index.html", label: t("nav.home") },
      { id: "explore", href: "./kham-pha.html", label: t("nav.explore") },
      { id: "map", href: "./ban-do.html", label: t("nav.map") },
      { id: "trip", href: "./chuyen-di.html", label: t("nav.trip"), badge: tripBadge },
      { id: "fav", href: "./yeu-thich.html", label: t("nav.fav"), badge: favCount },
      { id: "journal", href: "./nhat-ky.html", label: t("nav.journal") },
      { id: "contact", href: "./lienhe.html", label: t("nav.contact") },
    ];

    headerEl.innerHTML = `
      <div class="wrap-wide site-header__inner">
        <a href="./index.html" class="brand-mark" aria-label="Dạo Việt">Dạo Việt<span class="dot" aria-hidden="true">.</span></a>
        <nav class="nav-desktop" aria-label="${esc(t("nav.main"))}">
          ${links.map((l) => `<a href="${l.href}" class="nav-link${active === l.id ? " is-active" : ""}">${esc(l.label)}${l.badge ? `<span class="nav-badge">${l.badge}</span>` : ""}</a>`).join("")}
        </nav>
        <div class="header-actions">
          ${festSwitchHtml(t)}
          <button type="button" class="search-btn" data-dv-search aria-haspopup="dialog" aria-label="${esc(t("search"))}" title="${esc(t("search"))}">${icon("search", 21)}</button>
          <button type="button" id="dv-motion-btn" class="motion-toggle" aria-pressed="${reduced}" title="${esc(reduced ? t("motion.on") : t("motion.reduce"))}">${esc(t("motion.reduce"))}</button>
          <label class="sr-only" for="dv-lang-sel">${esc(t("nav.lang"))}</label>
          <select id="dv-lang-sel" class="lang-select">
            ${LANGS.map((l) => `<option value="${l.id}"${l.id === lang ? " selected" : ""}>${esc(l.native)}</option>`).join("")}
          </select>
          <button type="button" id="dv-menu-btn" class="menu-btn" aria-expanded="${drawerOpen}" aria-controls="dv-mobile-nav" aria-label="${esc(drawerOpen ? t("nav.close") : t("nav.menu"))}">
            ${icon(drawerOpen ? "close" : "menu", 24)}
          </button>
        </div>
      </div>`;

    const allMobileLinks = [
      ...links,
      { id: "credits", href: "./ghi-cong.html", label: t("nav.credits") },
    ];
    drawerEl.setAttribute("aria-label", t("nav.menu"));
    drawerEl.innerHTML = `${festSwitchHtml(t, "fest-switch--menu")}<nav>${allMobileLinks.map((l, i) => `
      <a href="${l.href}" class="mobile-drawer__link">
        <span><span class="mobile-drawer__num">${String(i + 1).padStart(2, "0")}</span>${esc(l.label)}</span>
        ${l.badge ? `<span class="nav-badge">${l.badge}</span>` : ""}
      </a>`).join("")}</nav>`;

    headerEl.querySelector("#dv-lang-sel").addEventListener("change", (e) => {
      langStore.set(e.target.value);
    });
    headerEl.querySelector("#dv-motion-btn").addEventListener("click", () => {
      motionStore.set((v) => !v);
      syncMotionClass();
      renderHeader();
    });
    headerEl.querySelector("#dv-menu-btn").addEventListener("click", () => {
      drawerOpen = !drawerOpen;
      drawerEl.classList.toggle("is-open", drawerOpen);
      document.body.style.overflow = drawerOpen ? "hidden" : "";
      updateHeaderStyle();
      renderHeader();
    });
    updateHeaderStyle();
  };

  const renderFooter = () => {
    const pCount = PLACES.length || 260;
    const rCount = REGIONS.length || 35;
    footerEl.innerHTML = `
      <div class="wrap-wide site-footer__grid">
        <div>
          <p class="font-display" style="font-size:1.9rem;">Dạo Việt<span class="text-seal">.</span></p>
          <p style="margin-top:8px;max-width:420px;color:rgba(244,239,230,.72);font-size:.94rem;">${esc(t("foot.tag"))}</p>
          <p style="margin-top:20px;font-size:.84rem;color:rgba(244,239,230,.58);">${esc(t("foot.stats", { p: pCount, r: rCount }))}</p>
        </div>
        <nav class="site-footer__nav" aria-label="${esc(t("foot.nav"))}">
          <a href="./kham-pha.html">${esc(t("nav.explore"))}</a>
          <a href="./ban-do.html">${esc(t("nav.map"))}</a>
          <a href="./chuyen-di.html">${esc(t("nav.trip"))}</a>
          <a href="./yeu-thich.html">${esc(t("nav.fav"))}</a>
          <a href="./nhat-ky.html">${esc(t("nav.journal"))}</a>
        </nav>
        <nav class="site-footer__nav" aria-label="${esc(t("foot.about"))}">
          <a href="./lienhe.html">${esc(t("nav.contact"))}</a>
          <a href="./hanh-trinh-ven-bien.html">${esc(t("nav.coastal"))}</a>
          <a href="./international.html">${esc(t("nav.intl"))}</a>
          <a href="./ghi-cong.html">${esc(t("nav.credits"))}</a>
        </nav>
      </div>
      <div class="site-footer__bottom">
        <div class="wrap-wide site-footer__bottom-inner">
          <span>© Dạo Việt — Hoàng Văn Minh.</span>
          <span>${esc(t("foot.photos"))}</span>
        </div>
      </div>`;
  };

  const renderDock = () => {
    const lang = langStore.get();
    const basket = basketStore.get();
    if (!basket.length) dockExpanded = false;
    const show = !hideDock && basket.length > 0;
    dockEl.classList.toggle("is-visible", show);
    if (!show) return;
    dockEl.setAttribute("aria-label", t("dock.label"));

    const trayHtml = dockExpanded ? `
      <div class="selection-dock__tray">
        ${basket.map((id) => {
          const p = placeById(id);
          const label = p ? placeName(p, lang) : id;
          return `<div class="selection-dock__row">
            <a href="./dia-danh.html?id=${encodeURIComponent(id)}">${esc(label)}</a>
            <button type="button" class="selection-dock__rm" data-dock-rm="${esc(id)}" aria-label="${esc(t("delete"))} ${esc(label)}" title="${esc(t("delete"))}">×</button>
          </div>`;
        }).join("")}
      </div>` : "";

    dockEl.innerHTML = `
      ${trayHtml}
      <div class="selection-dock__bar">
        <button type="button" id="dv-dock-toggle" class="selection-dock__toggle" aria-expanded="${dockExpanded}">
          <span>${esc(t("dock.count", { n: basket.length }))}</span>
          ${icon(dockExpanded ? "down" : "up", 15)}
        </button>
        <div class="selection-dock__actions">
          <button type="button" id="dv-dock-clear" class="icon-btn is-light" style="min-width:34px;min-height:34px;" aria-label="${esc(t("plan.basket.clear"))}" title="${esc(t("plan.basket.clear"))}">
            ${icon("trash", 15)}
          </button>
          <button type="button" id="dv-dock-go" class="btn btn-seal btn-sm">
            ${esc(t("plan.open"))} ${icon("arrow", 14)}
          </button>
        </div>
      </div>`;

    dockEl.querySelector("#dv-dock-toggle").addEventListener("click", () => {
      dockExpanded = !dockExpanded;
      renderDock();
    });
    dockEl.querySelector("#dv-dock-clear").addEventListener("click", () => {
      basketStore.set([]);
    });
    dockEl.querySelector("#dv-dock-go").addEventListener("click", () => {
      importToPlan(basketStore.get());
      basketStore.set([]);
      location.href = "./chuyen-di.html";
    });
    dockEl.querySelectorAll("[data-dock-rm]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const rmId = btn.dataset.dockRm;
        basketStore.set((prev) => prev.filter((x) => x !== rmId));
      });
    });
  };

  window.addEventListener("scroll", updateHeaderStyle, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawerOpen) {
      drawerOpen = false;
      drawerEl.classList.remove("is-open");
      document.body.style.overflow = "";
      updateHeaderStyle();
      renderHeader();
    }
  });

  initFestive(headerEl, t);
  renderHeader();
  renderFooter();
  renderDock();

  favStore.subscribe(() => { renderHeader(); syncActionButtons(); });
  basketStore.subscribe(() => { renderHeader(); renderDock(); syncActionButtons(); });
  planStore.subscribe(() => { renderHeader(); });
  // Chờ tải xong bản dịch rồi mới vẽ lại một lượt, để đầu trang và nội dung không lệch ngôn ngữ
  langStore.subscribe((lang) => {
    loadTexts(lang).then(() => {
      if (langStore.get() !== lang) return;
      renderHeader();
      renderFooter();
      renderDock();
      if (onLangChange) onLangChange();
    });
  });

  return { renderHeader, renderFooter, renderDock };
}

/** Hai hàng vé và giờ mở cho mọi khung thông tin; thiếu cả hai thì gộp còn một hàng. */
export function ticketHoursHtml(full, lang) {
  const tk = full.ticket;
  if (!tk && !full.hours) {
    return `<dt class="text-mute">${esc(t("ticket.hours"))}</dt><dd>${esc(t("ticket.hours.na"))}</dd>`;
  }
  let ticket = esc(t("na"));
  if (tk) {
    const p = ticketParts(tk, full, lang);
    ticket = `${tk.unverified ? `<span class="tag-unverified">${esc(t("unverified"))}</span> ` : ""}${p.amount ? `<strong>${esc(p.amount)}</strong> · ` : ""}${esc(p.text)}${p.basis ? `<span class="fact-basis">${esc(p.basis)}</span>` : ""}`;
  }
  return `<dt class="text-mute">${esc(t("ticket"))}</dt><dd>${ticket}</dd>
    <dt class="text-mute">${esc(t("hours"))}</dt><dd>${esc(full.hours ? tx(full.hours, full, lang) : t("hours.na"))}</dd>`;
}
