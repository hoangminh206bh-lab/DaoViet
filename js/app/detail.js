// Dạo Việt — Place Detail Page Controller (Pure Vanilla ES Module)
import {
  PLACES, currentId, esc, googleMapsDirUrl, googleMapsUrl, groupName, hasCoords, hasTranslation,
  haversineKm, hero, loadCoreData, loadPlace, mapsUrl, placeById, placeName,
  placeShort, regionById, regionName, thumb, tx,
} from "./data.js";
import { isReducedMotion, langStore, toggleIn, visitedStore } from "./store.js";
import { addBaseMap, namedPin } from "./basemap.js";
import { creditsBlockHtml, describePage, favBtnHtml, icon, imgHtml, initShell, noPhotoArt, showLoadError, observeReveals, setTheme, t, thumbBehind, wireCreditsBlock, wirePanDrag, wirePanoramas, stayText, ticketHoursHtml } from "./shell.js";

const params = new URLSearchParams(location.search);
const placeId = currentId(params.get("id") || "deo-ma-pi-leng");
let miniMap = null;

/** Nút "Đánh dấu đã đến" theo đúng danh sách đã lưu, kể cả khi đánh dấu ở thẻ khác. */
function syncVisited() {
  const btn = document.getElementById("dt-vis");
  if (!btn) return;
  const on = visitedStore.get().includes(placeId);
  btn.setAttribute("aria-pressed", String(on));
  btn.textContent = on ? t("visited.yes") : t("visited.mark");
}
visitedStore.subscribe(syncVisited);
let wholePhoto = false;

function figureHtml(c, tint, full, lang) {
  const cap = c.caption ? tx(c.caption, full, lang) : "";
  const alt = c.alt ? tx(c.alt, full, lang) : cap;
  return `
    <figure style="margin-block:32px;">
      <button type="button" data-action="lightbox" data-src="./img/${esc(c.file)}" data-cap="${esc(cap)}" style="display:block;width:100%;border-radius:10px;overflow:hidden;cursor:zoom-in;" aria-label="${esc(t("lightbox.open"))}">
        ${imgHtml(`./img/${c.file}`, alt || "", { cls: "mask-reveal", tint, style: `aspect-ratio:${c.w || 4}/${c.h || 3};` })}
      </button>
      ${cap ? `<figcaption class="text-mute" style="margin-top:8px;font-size:.85rem;">${esc(cap)}</figcaption>` : ""}
    </figure>`;
}

function renderPage() {
  if (miniMap) { miniMap.remove(); miniMap = null; }
  const lang = langStore.get();
  const p = placeById(placeId);
  const root = document.getElementById("detail-root");

  if (!p) {
    document.title = `${t("nf.title")} — Dạo Việt`;
    root.innerHTML = `<div class="wrap" style="padding:130px 20px;text-align:center;"><h1 class="font-display" style="font-size:2.4rem;">${esc(t("nf.title"))}</h1><p class="text-ink-2" style="margin-top:10px;">${esc(t("nf.d"))}</p><a href="./kham-pha.html" class="btn btn-solid" style="margin-top:20px;">${esc(t("nav.explore"))}</a></div>`;
    return;
  }

  const r = regionById(p.r);
  document.title = `${placeName(p, lang)} — Dạo Việt`;
  describePage({
    type: "TouristAttraction", name: placeName(p, lang), text: placeShort(p, lang), path: `dia-danh.html?id=${encodeURIComponent(p.id)}`,
    img: p.img && hero(p.id), at: hasCoords(p) && [p.lat, p.lng], within: regionName(r, lang),
  });

  const idxIn = PLACES.filter((x) => x.r === p.r);
  const k = idxIn.findIndex((x) => x.id === p.id);
  const prev = idxIn[(k - 1 + idxIn.length) % idxIn.length];
  const next = idxIn[(k + 1) % idxIn.length];
  const nearby = hasCoords(p)
    ? PLACES.filter((x) => x.id !== p.id && hasCoords(x))
        .map((x) => ({ x, d: haversineKm([p.lat, p.lng], [x.lat, x.lng]) }))
        .filter((o) => o.d <= 60)
        .sort((a, b) => a.d - b.d)
        .slice(0, 4)
    : [];

  const visited = visitedStore.get().includes(p.id);

  setTheme(r.theme);
  document.body.classList.add("is-themed");
  root.innerHTML = `
    <article>
      <section class="detail-hero on-dark${wholePhoto && p.img ? " is-contain" : ""}" id="dt-hero" style="background:${esc(r.theme[0])};">
        <div class="detail-hero__bg" id="dt-hero-bg" style="${thumbBehind(p.img ? p.id : "", r.theme[0])}">
          ${p.img ? `<img data-pano src="${esc(hero(p.id))}" alt="${esc(placeName(p, lang))}">` : noPhotoArt()}
        </div>
        <div class="detail-hero__scrim"></div>
        ${p.img ? `<button type="button" class="btn btn-light btn-sm detail-hero__full" id="dt-fit" aria-pressed="${wholePhoto}">${icon("expand", 15)} ${esc(t("stage.fit"))}</button>
        <img class="detail-hero__whole" src="${esc(hero(p.id))}" alt="" draggable="false">` : ""}
        <div class="wrap detail-hero__text">
          <p id="dt-kicker" class="eyebrow">${esc(groupName(p.r, p.g, lang) || regionName(r, lang))}</p>
          <h1 class="font-display balance pop" style="margin-top:8px;font-weight:300;font-size:clamp(2.4rem,8vw,6.4rem);line-height:1.1;letter-spacing:-.02em;">${esc(placeName(p, lang))}</h1>
          <p id="dt-sub" style="margin-top:10px;max-width:640px;font-size:1.05rem;color:rgba(255,255,255,.9);"></p>
        </div>
      </section>

      <div class="detail-bar no-print">
        <div class="wrap detail-bar__inner">
          <a href="./vung-dat.html?r=${encodeURIComponent(p.r)}" class="icon-btn is-label detail-bar__region">${icon("left", 16)} <span>${esc(regionName(r, lang))}</span></a>
          <a href="./vung-dat.html?r=${encodeURIComponent(p.r)}&p=${encodeURIComponent(p.id)}" class="detail-bar__journey">${esc(t("detail.in.journey"))}</a>
          <div class="detail-bar__actions">
            ${favBtnHtml(p.id, { label: true })}
            <a href="./chuyen-di.html?r=${encodeURIComponent(r.id)}" class="btn btn-solid btn-sm">${icon("route", 16)} <span class="detail-bar__full">${esc(t("it.of", { r: regionName(r, lang) }))}</span><span class="detail-bar__short">${esc(t("nav.trip"))}</span></a>
          </div>
        </div>
      </div>

      <div class="wrap detail-grid">
        <div id="dt-story" style="min-width:0;">
          <p class="text-mute">${esc(t("loading"))}</p>
        </div>

        <aside class="detail-aside" aria-label="${esc(t("detail.quick"))}">
          <div class="deep-panel on-dark detail-quick">
            <h2 class="eyebrow pop">${esc(t("detail.quick"))}</h2>
            <dl id="dt-quick" style="margin-top:12px;display:grid;grid-template-columns:fit-content(5.6rem) 1fr;gap:8px 16px;font-size:.88rem;">
              <dt class="text-mute">${esc(t("region"))}</dt>
              <dd><a href="./vung-dat.html?r=${encodeURIComponent(r.id)}">${esc(regionName(r, lang))}</a></dd>
              <dt class="text-mute">${esc(t("coords"))}</dt>
              <dd>${hasCoords(p) ? `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}<span class="text-mute" style="display:block;font-size:.76rem;">${esc(t("coords.type." + (p.cs || "area_reference")))}</span>` : esc(t("coords.none"))}</dd>
            </dl>
            <div class="detail-quick__acts">
            <button type="button" id="dt-vis" class="chip" aria-pressed="${visited}">${esc(visited ? t("visited.yes") : t("visited.mark"))}</button>
            <a class="chip" href="${esc(googleMapsDirUrl([p]))}" target="_blank" rel="noreferrer">${icon("pin", 14)} ${esc(t("map.dir"))}</a>
            </div>
          </div>

          ${hasCoords(p) ? `
            <div>
              <div id="dt-minimap" class="mini-map"></div>
              <p class="map-hint">${esc(t("map.wheel.one"))}</p>
              <p style="margin-top:8px;display:flex;gap:14px;font-size:.86rem;">
                <a href="${esc(mapsUrl(p.lat, p.lng))}" target="_blank" rel="noreferrer">OpenStreetMap ↗</a>
                <a href="${esc(googleMapsUrl(p.lat, p.lng))}" target="_blank" rel="noreferrer">Google Maps ↗</a>
              </p>
            </div>` : `<div class="notice">${esc(t("coords.none.d"))}</div>`}

          ${nearby.length ? `
            <div>
              <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.nearby"))}</h2>
              <ul style="margin-top:8px;">
                ${nearby.map(({ x, d }) => `
                  <li style="border-bottom:1px solid var(--line);">
                    <a href="./dia-danh.html?id=${encodeURIComponent(x.id)}" style="display:flex;align-items:center;gap:10px;padding:8px 0;text-decoration:none;">
                      ${imgHtml(x.img ? thumb(x.id) : null, "", { tint: r.theme[1], style: "width:54px;height:42px;border-radius:4px;flex-shrink:0;" })}
                      <span style="flex:1;min-width:0;line-height:1.35;">${esc(placeName(x, lang))}</span>
                      <span class="text-mute" style="font-size:.78rem;flex-shrink:0;">≈${d < 10 ? d.toFixed(1) : Math.round(d)} km</span>
                    </a>
                  </li>`).join("")}
              </ul>
              <p class="text-mute" style="margin-top:6px;font-size:.72rem;">${esc(t("detail.nearby.note"))}</p>
            </div>` : ""}
        </aside>
      </div>

      <div class="wrap"><nav aria-label="${esc(t("detail.more"))}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:1px;background:var(--line);border-block:1px solid var(--line);">
        ${[
          { x: prev, dir: "left", k: "prev" },
          { x: next, dir: "right", k: "next" },
        ].map(({ x, dir, k: kk }) => `
          <a href="./dia-danh.html?id=${encodeURIComponent(x.id)}" style="display:flex;align-items:center;gap:14px;padding:22px;background:var(--paper);text-decoration:none;${dir === "right" ? "flex-direction:row-reverse;text-align:right;" : ""}">
            ${icon(dir, 22)}
            <span style="min-width:0;">
              <span class="eyebrow text-mute" style="display:block;">${esc(t(kk))} · ${esc(regionName(r, lang))}</span>
              <span class="font-display" style="display:block;font-size:clamp(1.25rem,2.4vw,1.55rem);line-height:1.25;">${esc(placeName(x, lang))}</span>
            </span>
          </a>`).join("")}
      </nav></div>
      ${creditsBlockHtml()}
    </article>
  `;
  wirePanoramas(root);
  const heroEl = document.getElementById("dt-hero");
  wirePanDrag(heroEl);
  document.getElementById("dt-fit")?.addEventListener("click", (e) => {
    wholePhoto = !wholePhoto;
    e.currentTarget.setAttribute("aria-pressed", String(wholePhoto));
    heroEl.classList.toggle("is-contain", wholePhoto);
  });
  wireCreditsBlock(root);

  // Wire buttons
  document.getElementById("dt-vis").addEventListener("click", () => toggleIn(visitedStore, p.id));

  // Bản đồ nhỏ: lúc mở chỉ có ghim của nơi này; lăn chuột thu nhỏ mới hiện các nơi khác
  if (hasCoords(p) && window.L) {
    const L = window.L;
    const from = p.cs === "area_reference" ? 12 : 14;
    miniMap = L.map(document.getElementById("dt-minimap"), { minZoom: 5, maxZoom: 17 }).setView([p.lat, p.lng], from);
    // Hạ ghim xuống một chút để bảng tên nằm dưới dây trang trí ở mép trên
    miniMap.panBy([0, -28], { animate: false });
    addBaseMap(miniMap, lang);
    const others = L.layerGroup(PLACES.filter((x) => x.id !== p.id && hasCoords(x)).map((x) =>
      L.circleMarker([x.lat, x.lng], { radius: 7, color: "#fff", weight: 2, fillColor: regionById(x.r).theme[0], fillOpacity: 1 })
        .bindTooltip(esc(placeName(x, lang)), { direction: "top", offset: [0, -6] })
        .bindPopup(`<a href="./dia-danh.html?id=${encodeURIComponent(x.id)}">${esc(placeName(x, lang))}</a>`)));
    const syncOthers = () => (miniMap.getZoom() < from ? others.addTo(miniMap) : others.remove());
    miniMap.on("zoomend", syncOthers);
    namedPin([p.lat, p.lng], placeName(p, lang), r.theme).addTo(miniMap);
  }

  // Hero subtle parallax
  const heroBg = document.getElementById("dt-hero-bg");
  if (heroBg && !isReducedMotion()) {
    window.addEventListener("scroll", () => {
      const y = Math.min(window.scrollY, 600);
      heroBg.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
    }, { passive: true });
  }

  // Cột phải dài hơn màn hình: cho cuộn hết cột rồi mới giữ lại, để bản đồ nhỏ không bị khuất tới cuối bài.
  // Màn hình thấp thì dừng sớm hơn, lúc mép trên bản đồ vừa chạm thanh phụ, để nút phóng to không bị che.
  const aside = root.querySelector(".detail-aside");
  const fitAside = () => {
    const map = aside.querySelector(".mini-map");
    const mapTop = map ? map.getBoundingClientRect().top - aside.getBoundingClientRect().top : Infinity;
    aside.style.setProperty("--fit", `${Math.round(Math.max(window.innerHeight - aside.offsetHeight - 20, 132 - mapTop))}px`);
  };
  new ResizeObserver(fitAside).observe(aside);
  window.onresize = fitAside;

  // Load full place JSON
  loadPlace(p.id).then((full) => {
    if (full.kicker && lang === "vi") document.getElementById("dt-kicker").textContent = full.kicker;
    const sub = tx(full.subtitle, full, lang);
    if (sub && (lang === "vi" || sub !== full.subtitle)) document.getElementById("dt-sub").textContent = sub;
    document.getElementById("dt-quick").innerHTML = `
      <dt class="text-mute">${esc(t("region"))}</dt>
      <dd><a href="./vung-dat.html?r=${encodeURIComponent(r.id)}">${esc(regionName(r, lang))}</a></dd>
      <dt class="text-mute">${esc(t("duration"))}</dt>
      <dd>${esc(stayText(full.durationMin) || (full.durationText ? tx(full.durationText, full, lang) : t("na")))}</dd>
      ${ticketHoursHtml(full, lang)}
      <dt class="text-mute">${esc(t("coords"))}</dt>
      <dd>${hasCoords(p) ? `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}<span class="text-mute" style="display:block;font-size:.76rem;">${esc(t("coords.type." + (p.cs || "area_reference")))}</span>` : esc(t("coords.none"))}</dd>
    `;

    const gal = full.gallery || [];
    const sections = full.sections || [];
    const notTranslated = lang !== "vi" && !hasTranslation(full, lang);

    const storyEl = document.getElementById("dt-story");
    storyEl.innerHTML = `
      ${notTranslated ? `<div class="notice" style="margin-bottom:24px;">${esc(t("content.vi.only"))}</div>` : ""}
      <p class="drop-cap font-display pretty reveal" style="font-size:clamp(1.25rem,2.3vw,1.55rem);line-height:1.58;">${esc(tx(full.intro, full, lang))}</p>
      ${lang === "en" && p.se && !full.trMap ? `<p style="margin-top:16px;border-left:2px solid var(--seal);padding-left:14px;color:var(--ink-2);">${esc(p.se)}</p>` : ""}
      ${full.special ? `<p class="reveal" style="margin-top:24px;border-left:2px solid var(--seal);padding-left:16px;font-size:1.08rem;font-style:italic;color:var(--ink-2);">${esc(tx(full.special, full, lang))}</p>` : ""}
      ${full.pick && full.pick !== full.special && full.pick !== full.intro ? `<div class="why-go reveal"><p class="why-go__label">${esc(t("detail.pick"))}</p><p class="pretty">${esc(tx(full.pick, full, lang))}</p></div>` : ""}

      ${full.experiences?.length ? `
        <section style="margin-top:42px;">
          <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.exp"))}</h2>
          <ol style="margin-top:18px;display:flex;flex-direction:column;gap:16px;">
            ${full.experiences.map((e, i) => `<li style="display:grid;grid-template-columns:2.4rem 1fr;gap:12px;"><span class="font-display num-pop num-pop--sm">${i + 1}</span><span style="font-size:1.04rem;">${esc(tx(e, full, lang))}</span></li>`).join("")}
          </ol>
        </section>` : ""}

      ${gal[0] ? figureHtml(gal[0], r.theme[1], full, lang) : ""}

      ${sections.map((s, i) => `
        <section style="margin-top:42px;">
          <h2 class="font-display reveal" style="font-weight:400;font-size:clamp(1.7rem,3.4vw,2.35rem);line-height:1.15;">${esc(tx(s.title, full, lang))}</h2>
          <p class="pretty reveal" style="margin-top:12px;font-size:1.05rem;line-height:1.72;">${esc(tx(s.text, full, lang))}</p>
          ${gal[i + 1] ? figureHtml(gal[i + 1], r.theme[1], full, lang) : ""}
        </section>`).join("")}

      ${gal.slice(sections.length + 1).map((c) => figureHtml(c, r.theme[1], full, lang)).join("")}

      ${full.facts?.length ? `
        <section style="margin-top:42px;">
          <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.facts"))}</h2>
          <ul style="margin-top:14px;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));">
            ${full.facts.map((f) => `<li class="fact-card">${esc(tx(f, full, lang))}</li>`).join("")}
          </ul>
        </section>` : ""}

      <section style="margin-top:42px;">
        <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.notes"))}</h2>
        <ul style="margin-top:14px;list-style:disc;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:.95rem;">
          ${(full.notes || []).map((n) => `<li>${esc(tx(n, full, lang))}</li>`).join("")}
          ${full.image?.nearby && !(full.notes || []).some((n) => n.startsWith("Ảnh đầu trang")) ? `<li>${esc(t("detail.heroPhoto"))}: ${esc(tx(full.image.caption, full, lang))}</li>` : ""}
          <li>${esc(t("detail.generic.note"))}</li>
        </ul>
      </section>
    `;
    observeReveals(storyEl);

    if (full.sources?.length) {
      root.querySelector("[data-credits-refs]").innerHTML = `
        <h3>${esc(t("detail.sources"))}</h3>
        <ul>${full.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.label)}</a>${s.publisher ? ` — ${esc(s.publisher)}` : ""}</li>`).join("")}</ul>`;
    }
  }).catch(() => {
    document.getElementById("dt-story").innerHTML = `<div class="notice notice-warn">${esc(t("err.detail"))}</div><p style="margin-top:14px;font-size:1.05rem;">${esc(placeShort(p, lang))}</p>`;
  });
}

loadCoreData().then(() => {
  initShell({ active: "explore", overlay: true, onLangChange: renderPage });
  renderPage();
}).catch((err) => showLoadError("detail-root", "explore", err));
