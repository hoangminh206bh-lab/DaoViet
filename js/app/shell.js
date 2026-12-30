// Dạo Việt — Shared Page Shell (Header, Footer, Icons, Reveal, Lightbox)
import { LANGS, MACROS, PLACES, REGIONS, esc, ticketParts, tx, loadCredits, loadTexts, photoFocus, photoFocusY, placeById, placeName, regionById, regionName, tFor, thumb } from "./data.js";
import { favStore, isReducedMotion, langStore, motionStore, toggleIn } from "./store.js";
import { refreshSearch, setupSearch } from "./search.js";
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
  still: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
  pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 1 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  route: '<circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="5" r="2.2"/><path d="M8.2 19H16a3.5 3.5 0 0 0 0-7H8a3.5 3.5 0 0 1 0-7h7.8"/>',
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

/** Nút mở lịch trình có sẵn của một vùng. */
export const tripBtnHtml = (r, cls = "btn btn-sm", days = 0, pace = "") =>
  `<a href="./chuyen-di.html?r=${encodeURIComponent(r.id)}${days ? `&d=${days}` : ""}${pace ? `&p=${pace}` : ""}" class="${cls}">${icon("route", 16)} ${esc(t("it.of", { r: regionName(r, langStore.get()) }))}</a>`;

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

/** Ảnh nhỏ cùng cảnh nằm sẵn phía sau, để khung ảnh lớn không trống lúc ảnh nét đang tải. */
export const thumbBehind = (id, tint) =>
  `background:${esc(tint)}${id ? ` url(${esc(thumb(id))}) ${Math.round(photoFocus(thumb(id)) * 100)}% 40% / cover no-repeat` : ""};`;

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

/** Các vùng xếp theo miền cho ô chọn; `macro` để trống thì lấy cả bốn miền. */
export const regionOptions = (picked, lang, macro = "") => MACROS.filter((m) => !macro || m.id === macro).map((m) =>
  `<optgroup label="${esc(t(m.key))}">${REGIONS.filter((r) => r.macro === m.id).map((r) => `<option value="${r.id}"${picked === r.id ? " selected" : ""}>${esc(regionName(r, lang))}</option>`).join("")}</optgroup>`).join("");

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
  if (!document.getElementById("dv-header")) initShell({ active, onLangChange: () => showLoadError(rootId, active, err) });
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
      { rootMargin: "0px 0px 30% 0px", threshold: 0 }
    );
  }
  els.forEach((el) => revealObserver.observe(el));
}

// Sync motion preference class on <html>
export function syncMotionClass() {
  document.documentElement.classList.toggle("reduce-motion", Boolean(isReducedMotion()));
}

// Lightbox
let lbEl = null;
export function openLightbox(src, caption = "") {
  if (!lbEl) {
    // showModal() tự giữ con trỏ bàn phím trong khung ảnh, đóng thì trả về ảnh vừa bấm
    lbEl = document.createElement("dialog");
    lbEl.className = "lightbox";
    lbEl.innerHTML = `<button type="button" class="lightbox__close" aria-label="Close">${icon("close", 22)}</button><img class="lightbox__img" src="" alt=""><p class="lightbox__cap"></p>`;
    document.body.appendChild(lbEl);
    lbEl.querySelector(".lightbox__close").addEventListener("click", closeLightbox);
    lbEl.addEventListener("click", (e) => { if (e.target === lbEl) closeLightbox(); });
    lbEl.addEventListener("close", () => { lbEl.classList.remove("is-open"); document.body.style.overflow = ""; });
  }
  // Thẻ ảnh mới mỗi lần mở: đổi src trên thẻ cũ thì ảnh trước còn hiện tới khi ảnh sau tải xong
  const img = new Image();
  img.className = "lightbox__img";
  img.alt = caption;
  img.src = src;
  lbEl.querySelector(".lightbox__img").replaceWith(img);
  lbEl.querySelector(".lightbox__close").setAttribute("aria-label", t("close"));
  lbEl.querySelector(".lightbox__cap").textContent = caption;
  lbEl.setAttribute("aria-label", caption || t("lightbox.open"));
  lbEl.classList.add("is-open");
  if (!lbEl.open) lbEl.showModal();
  document.body.style.overflow = "hidden";
}
export function closeLightbox() {
  if (lbEl?.open) lbEl.close();
}

/** Phím Esc này có dành cho lớp nằm dưới không, hay một khung đang mở ở trên đã nhận rồi. */
export const escHere = (e) => e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]");

let toastEl = null, toastEnd = 0;
function toast(text) {
  if (!toastEl) {
    toastEl = document.createElement("p");
    toastEl.className = "toast no-print";
    toastEl.setAttribute("role", "status");
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = text;
  toastEl.classList.add("is-on");
  clearTimeout(toastEnd);
  toastEnd = setTimeout(() => toastEl.classList.remove("is-on"), 6000);
}

// Global event delegation for fav / select / lightbox buttons
let delegated = false;
function setupDelegation() {
  if (delegated) return;
  delegated = true;
  document.addEventListener("dv:nosave", () => { syncActionButtons(); toast(t("save.fail")); });
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const act = btn.dataset.action;
    const id = btn.dataset.id;
    if (act === "fav" && id) {
      e.preventDefault();
      toggleIn(favStore, id);
      syncActionButtons();
    } else if (act === "lightbox" && btn.dataset.src) {
      e.preventDefault();
      openLightbox(btn.dataset.src, btn.dataset.cap || "");
    }
  });
}

export function syncActionButtons() {
  const favs = favStore.get();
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
}

/**
 * Initialize shared Header, Footer, language switcher & motion toggle.
 * @param {{ active: string, overlay?: boolean, onLangChange?: () => void }} opts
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
  const { active = "", overlay = false, onLangChange } = opts;
  setupDelegation();
  setupSearch();
  syncMotionClass();

  let headerEl = document.getElementById("dv-header");
  let drawerEl = document.getElementById("dv-mobile-nav");
  let footerEl = document.getElementById("dv-footer");
  let progEl = document.getElementById("dv-read-progress");
  let drawerOpen = false;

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

  /** Mở hoặc đóng menu điện thoại: khóa cuộn, chặn bấm vào menu ẩn, đưa con trỏ bàn phím vào rồi trả lại. */
  const menuItems = () => [...drawerEl.querySelectorAll("a, button")].filter((el) => el.getClientRects().length);
  const setDrawer = (open) => {
    drawerOpen = open;
    drawerEl.classList.toggle("is-open", open);
    drawerEl.inert = !open;
    document.body.style.overflow = open ? "hidden" : "";
    renderHeader();
    (open ? menuItems()[0] : headerEl.querySelector("#dv-menu-btn"))?.focus({ preventScroll: true });
  };

  const renderHeader = () => keepFocus(headerEl, drawHeader);
  const drawHeader = () => {
    const lang = langStore.get();
    document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
    const skipEl = document.querySelector(".skip-link");
    if (skipEl) skipEl.textContent = t("nav.skip");
    const favCount = favStore.get().length;
    const reduced = motionStore.get();

    const links = [
      { id: "home", href: "./index.html", label: t("nav.home") },
      { id: "explore", href: "./kham-pha.html", label: t("nav.explore") },
      { id: "map", href: "./ban-do.html", label: t("nav.map") },
      { id: "trip", href: "./chuyen-di.html", label: t("nav.trip") },
      { id: "fav", href: "./yeu-thich.html", label: t("nav.fav"), badge: favCount },
      { id: "contact", href: "./lienhe.html", label: t("nav.contact") },
    ];

    headerEl.innerHTML = `
      <div class="wrap-wide site-header__inner">
        <a href="./index.html" class="brand-mark" aria-label="Dạo Việt"><span class="brand-mark__word">Dạo Việt<span class="dot" aria-hidden="true">.</span></span><small aria-hidden="true">${esc(t("brand.line"))}</small></a>
        <nav class="nav-desktop" aria-label="${esc(t("nav.main"))}">
          ${links.map((l) => `<a href="${l.href}" class="nav-link${active === l.id ? " is-active" : ""}">${esc(l.label)}${l.badge ? `<span class="nav-badge">${l.badge}</span>` : ""}</a>`).join("")}
        </nav>
        <div class="header-actions">
          ${festSwitchHtml(t)}
          <button type="button" class="search-btn" data-dv-search aria-haspopup="dialog" aria-label="${esc(t("search"))}" title="${esc(t("search"))}">${icon("search", 20)}<span>${esc(t("search.pill"))}</span></button>
          <button type="button" id="dv-motion-btn" class="motion-toggle" aria-pressed="${reduced}" aria-label="${esc(t("motion.reduce"))}" title="${esc(reduced ? t("motion.on") : t("motion.reduce"))}">${icon("still", 20)}</button>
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
      { id: "group", href: "./di-doan.html", label: t("nav.group") },
      { id: "about", href: "./ve-dao-viet.html", label: t("nav.about") },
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
    headerEl.querySelector("#dv-menu-btn").addEventListener("click", () => setDrawer(!drawerOpen));
    updateHeaderStyle();
  };

  // Chân trang: mỗi miền vài vùng được ghé nhiều, để đọc tới cuối vẫn có chỗ đi tiếp
  const FOOT_REGIONS = {
    bac: ["ha-noi", "ha-long", "sa-pa", "ha-giang", "ninh-binh"],
    trung: ["da-nang", "hoi-an", "hue", "nha-trang", "da-lat"],
    nam: ["tp-ho-chi-minh", "vung-tau", "phu-quoc", "con-dao", "tay-ninh"],
    tay: ["can-tho", "chau-doc", "ben-tre", "ca-mau", "ha-tien"],
  };
  const renderFooter = () => {
    const lang = langStore.get();
    const pCount = PLACES.length || 260;
    const rCount = REGIONS.length || 35;
    const col = (title, links) => `
      <nav class="site-footer__nav" aria-label="${esc(title)}">
        <p class="site-footer__title">${esc(title)}</p>
        ${links.map(([href, text]) => `<a href="${href}">${esc(text)}</a>`).join("")}
      </nav>`;
    const regionLinks = (page, ids) => ids.map(regionById).filter(Boolean).map((r) => [`./${page}.html?r=${encodeURIComponent(r.id)}`, regionName(r, lang)]);
    footerEl.innerHTML = `
      <div class="wrap-wide site-footer__grid">
        <div class="site-footer__brand">
          <p class="font-display site-footer__name">Dạo Việt<span class="text-seal">.</span></p>
          <p class="site-footer__tag">${esc(t("foot.tag"))}</p>
          <p class="site-footer__stats"><strong>${pCount}</strong> ${esc(t("foot.places"))}<strong>${rCount}</strong> ${esc(t("foot.regions"))}</p>
        </div>
        ${col(t("foot.nav"), [["./kham-pha.html", t("nav.explore")], ["./ban-do.html", t("nav.map")], ["./chuyen-di.html", t("nav.trip")], ["./di-doan.html", t("nav.group")], ["./yeu-thich.html", t("nav.fav")], ["./lienhe.html", t("nav.contact")], ["./ghi-cong.html", t("nav.credits")]])}
        ${MACROS.filter((m) => FOOT_REGIONS[m.id]).map((m) => col(t(m.key), regionLinks("vung-dat", FOOT_REGIONS[m.id]))).join("")}
        ${col(t("foot.trips"), regionLinks("chuyen-di", ["ha-giang", "da-nang", "da-lat", "phu-quoc", "can-tho"]))}
      </div>
      <div class="site-footer__bottom">
        <p class="wrap-wide site-footer__aff">${esc(t("foot.aff"))}</p>
        <div class="wrap-wide site-footer__bottom-inner">
          <span>© Dạo Việt — Hoàng Văn Minh.</span>
          <a href="./ve-dao-viet.html">${esc(t("nav.about"))}</a>
          <a href="./chinh-sach.html">${esc(t("nav.policy"))}</a>
          <span>${esc(t("foot.photos"))}</span>
        </div>
      </div>`;
  };

  window.addEventListener("scroll", updateHeaderStyle, { passive: true });
  document.addEventListener("keydown", (e) => {
    if (!drawerOpen) return;
    if (escHere(e)) { setDrawer(false); return; }
    if (e.key !== "Tab" || document.querySelector("dialog[open]")) return;
    // Menu đang mở thì phím Tab đi vòng giữa nút đóng và các mục trong menu
    const items = [headerEl.querySelector("#dv-menu-btn"), ...menuItems()];
    const at = items.indexOf(document.activeElement);
    e.preventDefault();
    items[(at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
  });
  // Xoay ngang hoặc kéo rộng tới cỡ có thanh menu đầy đủ thì nút đóng biến mất, nên tự đóng menu
  window.matchMedia("(min-width: 1024px)").addEventListener("change", (e) => { if (e.matches && drawerOpen) setDrawer(false); });
  drawerEl.inert = true;

  syncHead();
  initFestive(headerEl, t);
  renderHeader();
  renderFooter();

  favStore.subscribe(() => { renderHeader(); syncActionButtons(); });
  // Chờ tải xong bản dịch rồi mới vẽ lại một lượt, để đầu trang và nội dung không lệch ngôn ngữ
  langStore.subscribe((lang) => {
    loadTexts(lang).then(() => {
      if (langStore.get() !== lang) return;
      syncHead();
      renderHeader();
      renderFooter();
      if (onLangChange) onLangChange();
      refreshSearch();
    });
  });

  return { renderHeader, renderFooter };
}

/** Dòng mô tả cho máy tìm kiếm đi theo ngôn ngữ đang xem; trang vùng và trang địa danh báo đúng địa chỉ của mình. */
let descVi = null;
function syncHead() {
  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    descVi ??= desc.content;
    desc.content = langStore.get() === "vi" ? descVi : t("ct.about.d", { p: PLACES.length, r: REGIONS.length });
  }
  const own = location.pathname.match(/(vung-dat|dia-danh)\.html$/);
  const key = own?.[1] === "vung-dat" ? "r" : "id";
  const id = own && new URLSearchParams(location.search).get(key);
  if (!id || document.querySelector('link[rel="canonical"]')) return;
  const link = document.createElement("link");
  link.rel = "canonical";
  link.href = `${SITE}${own[1]}.html?${key}=${encodeURIComponent(id)}`;
  document.head.append(link);
}
const SITE = "https://hoangminh206bh-lab.github.io/DaoViet/";

/** Ghi cho Google biết trang này nói về nơi nào: tên, ảnh, toạ độ. path là phần sau địa chỉ web, img là đường dẫn ảnh trong trang. */
export function describePage({ type, name, text, path, img, at, within }) {
  let el = document.getElementById("dv-ld");
  if (!el) {
    el = document.createElement("script");
    el.id = "dv-ld";
    el.type = "application/ld+json";
    document.head.append(el);
  }
  el.textContent = JSON.stringify({
    "@context": "https://schema.org", "@type": type, name, description: text, url: SITE + path,
    ...(img && { image: SITE + img.replace(/^\.\//, "") }),
    ...(at && { geo: { "@type": "GeoCoordinates", latitude: at[0], longitude: at[1] } }),
    containedInPlace: { "@type": "Place", name: within },
  });
}

/** Trang tự chọn chuyến đi và tính tiền của một vùng. Trang chỉ có tiếng Việt nên chỉ hiện link khi đang xem tiếng Việt. */
const COST_ARTICLES = { "da-lat": ["./da-lat-2-ngay-1-dem.html", "Tự chọn và tính tiền chuyến Đà Lạt"] };
export function costLinkHtml(rid, lang, cls) {
  const a = lang === "vi" && COST_ARTICLES[rid];
  return a ? `<a class="${cls}" href="${a[0]}">${esc(a[1])}</a>` : "";
}

/** Số phút thành chữ: "45 phút", "1 giờ 30 phút" */
export const span = (min) => {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? (m ? t("it.hm", { h, m }) : t("it.h", { h })) : t("it.m", { m });
};
/** Thời gian tham quan ước chừng của một địa danh; nơi đi trọn ngày hoặc phải ngủ lại thì nói thẳng như vậy. */
export function stayText(min) {
  if (!min) return "";
  if (min >= 960) return t("it.overnight");
  if (min >= 480) return t("it.fullday");
  const s = t("it.about", { x: span(min) });
  return s[0].toUpperCase() + s.slice(1);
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
