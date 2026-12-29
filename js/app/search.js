// Dạo Việt — Ô tìm kiếm nhanh: mở từ nút kính lúp ở đầu mọi trang, hoặc bấm phím "/".
import {
  PLACES, REGIONS, esc, matchFloor, matchPlace, matchRegion, norm, placeName, regionById, regionName, thumb,
} from "./data.js";
import { langStore } from "./store.js";
import { hydrateImages, icon, imgHtml, t } from "./shell.js";

const MAX_REGIONS = 2;
const MAX_PLACES = 8;
/* Lúc chưa gõ gì thì gợi vài vùng để bấm đi luôn. */
const START_REGIONS = ["ha-noi", "sa-pa", "ha-giang", "ha-long", "da-nang", "hoi-an", "da-lat", "phu-quoc"];

const regionHref = (id) => `./vung-dat.html?r=${encodeURIComponent(id)}`;
const placeHref = (id) => `./dia-danh.html?id=${encodeURIComponent(id)}`;

function find(query, lang) {
  const q = norm(query).trim();
  const starts = (name) => (norm(name).startsWith(q) ? 1 : 0);
  const regions = REGIONS.filter((r) => matchRegion(r, query, lang))
    .sort((a, b) => starts(regionName(b, lang)) - starts(regionName(a, lang)));
  const places = PLACES.map((p) => ({ p, score: matchPlace(p, query, lang), first: starts(placeName(p, lang)) }))
    .filter((x) => x.score >= matchFloor(query, lang))
    .sort((a, b) => b.score - a.score || b.first - a.first)
    .map((x) => x.p);
  return { regions, places };
}

let dialog = null;
let active = -1;

const options = () => [...dialog.querySelectorAll("[role=option]")];

function setActive(i) {
  const list = options();
  active = list.length ? (i + list.length) % list.length : -1;
  list.forEach((el, k) => el.setAttribute("aria-selected", String(k === active)));
  const input = dialog.querySelector("input");
  if (active < 0) input.removeAttribute("aria-activedescendant");
  else {
    input.setAttribute("aria-activedescendant", list[active].id);
    list[active].scrollIntoView({ block: "nearest" });
  }
}

function renderResults() {
  const lang = langStore.get();
  const query = dialog.querySelector("input").value.trim();
  const out = dialog.querySelector(".site-search__results");
  if (!query) {
    out.innerHTML = `<div class="site-search__start">${START_REGIONS.map(regionById).filter(Boolean)
      .map((r) => `<a class="site-search__chip" href="${regionHref(r.id)}">${esc(regionName(r, lang))}</a>`).join("")}</div>`;
    setActive(-1);
    return;
  }
  const { regions, places } = find(query, lang);
  const rows = [
    ...regions.slice(0, MAX_REGIONS).map((r) => ({
      href: regionHref(r.id), name: regionName(r, lang),
      sub: t("count.places", { n: PLACES.filter((p) => p.r === r.id).length }),
      pic: `<span class="site-search__pin">${icon("pin", 20)}</span>`,
    })),
    ...places.slice(0, MAX_PLACES).map((p) => {
      const r = regionById(p.r);
      return {
        href: placeHref(p.id), name: placeName(p, lang), sub: regionName(r, lang),
        pic: imgHtml(p.img ? thumb(p.id) : null, "", { cls: "site-search__img", tint: r?.theme?.[0] }),
      };
    }),
  ];
  if (!rows.length) {
    out.innerHTML = `<p class="site-search__none">${esc(t("search.none"))}</p>`;
    setActive(-1);
    return;
  }
  out.innerHTML = `<div role="listbox" id="dv-search-list" aria-label="${esc(t("search"))}">${rows.map((x, i) => `
    <a class="site-search__row" role="option" id="dv-search-${i}" href="${x.href}" tabindex="-1">
      ${x.pic}<span class="site-search__text"><strong>${esc(x.name)}</strong><small>${esc(x.sub)}</small></span>
    </a>`).join("")}</div>${places.length > MAX_PLACES
    ? `<a class="site-search__all" href="./kham-pha.html?q=${encodeURIComponent(query)}">${esc(t("search.all", { n: places.length }))} ${icon("arrow", 15)}</a>` : ""}`;
  hydrateImages(out);
  out.scrollTop = 0;
  active = -1;
  setActive(0);
}

function build() {
  dialog = document.createElement("dialog");
  dialog.id = "dv-search";
  dialog.className = "site-search no-print";
  document.body.appendChild(dialog);
  /* Bấm ra ngoài khung là đóng. */
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
}

export function openSearch() {
  if (!dialog) build();
  if (dialog.open) return;
  dialog.setAttribute("aria-label", t("search"));
  dialog.innerHTML = `
    <form class="site-search__bar" role="search" action="./kham-pha.html" method="get">
      ${icon("search", 20)}
      <input name="q" type="search" role="combobox" aria-expanded="true" aria-controls="dv-search-list" aria-autocomplete="list"
        aria-label="${esc(t("search"))}" placeholder="${esc(t("search.ph"))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go">
      <button type="button" class="icon-btn" data-search-close aria-label="${esc(t("close"))}">${icon("close", 20)}</button>
    </form>
    <div class="site-search__results"></div>`;
  const input = dialog.querySelector("input");
  dialog.querySelector("[data-search-close]").addEventListener("click", () => dialog.close());
  input.addEventListener("input", renderResults);
  input.addEventListener("keydown", (e) => {
    /* Ô kiểu "search" tự xóa chữ ở lần Esc đầu; ở đây một lần Esc là đóng luôn. */
    if (e.key === "Escape") { e.preventDefault(); dialog.close(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    setActive(active + (e.key === "ArrowDown" ? 1 : -1));
  });
  dialog.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    options()[active]?.click();
  });
  renderResults();
  dialog.showModal();
  input.focus();
}

/** Ngôn ngữ vừa đổi trong lúc bảng đang mở (chẳng hạn đổi ở thẻ khác): đổi nhãn và kết quả tại chỗ, giữ chữ đang gõ. */
export function refreshSearch() {
  if (!dialog?.open) return;
  dialog.setAttribute("aria-label", t("search"));
  const input = dialog.querySelector("input");
  input.setAttribute("aria-label", t("search"));
  input.placeholder = t("search.ph");
  dialog.querySelector("[data-search-close]").setAttribute("aria-label", t("close"));
  renderResults();
}

/** Gắn một lần cho cả trang; nút nằm trong thanh đầu trang nên nghe từ document. */
export function setupSearch() {
  document.addEventListener("click", (e) => { if (e.target.closest?.("[data-dv-search]")) openSearch(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    e.preventDefault();
    openSearch();
  });
}
