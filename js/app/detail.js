// Dạo Việt — Place Detail Page Controller (Pure Vanilla ES Module)
import {
  PLACES, esc, fmtMoney, googleMapsUrl, groupName, hasCoords, hasTranslation,
  haversineKm, hero, loadCoreData, loadPlace, mapsUrl, placeById, placeName,
  placeShort, regionById, regionName, thumb, tx,
} from "./data.js";
import { importToPlan, isReducedMotion, langStore, toggleIn, visitedStore } from "./store.js";
import { favBtnHtml, icon, imgHtml, initShell, observeReveals, selectBtnHtml, t } from "./shell.js";

const params = new URLSearchParams(location.search);
const placeId = params.get("id") || "deo-ma-pi-leng";
let miniMap = null;

function figureHtml(c, tint, full, lang) {
  const cap = c.caption ? tx(c.caption, full, lang) : "";
  const alt = c.alt ? tx(c.alt, full, lang) : cap;
  const capText = `${cap ? cap + " · " : ""}${t("photo")}: ${c.author || "—"} · ${c.license || ""}`;
  return `
    <figure style="margin-block:32px;">
      <button type="button" data-action="lightbox" data-src="./img/${esc(c.file)}" data-cap="${esc(capText)}" style="display:block;width:100%;border-radius:10px;overflow:hidden;cursor:zoom-in;" aria-label="${esc(t("lightbox.open"))}">
        ${imgHtml(`./img/${c.file}`, alt || "", { cls: "mask-reveal", tint, style: `aspect-ratio:${c.w || 4}/${c.h || 3};` })}
      </button>
      <figcaption class="text-mute" style="margin-top:8px;font-size:.78rem;">
        ${cap ? `<span>${esc(cap)} </span>` : ""}
        ${esc(t("photo"))}: ${esc(c.author || "—")} · ${c.licenseUrl ? `<a href="${esc(c.licenseUrl)}" target="_blank" rel="noreferrer">${esc(c.license)}</a>` : esc(c.license || "")}
        ${c.sourceUrl ? ` · <a href="${esc(c.sourceUrl)}" target="_blank" rel="noreferrer">${esc(t("source"))}</a>` : ""}
      </figcaption>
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

  root.innerHTML = `
    <article>
      <section class="detail-hero on-dark" id="dt-hero" style="background:${esc(r.theme[0])};">
        <div class="detail-hero__bg" id="dt-hero-bg">
          ${p.img ? `<img src="${esc(hero(p.id))}" alt="${esc(placeName(p, lang))}">` : ""}
        </div>
        <div style="position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.78) 0%,rgba(0,0,0,.1) 50%,rgba(0,0,0,.46) 100%);"></div>
        ${!p.img ? `<div style="position:absolute;inset:0;display:grid;place-items:center;padding:24px;text-align:center;color:rgba(255,255,255,.82);font-size:.9rem;">${esc(t("stage.noimg"))}</div>` : ""}
        <div class="wrap" style="position:relative;z-index:2;height:100%;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:36px;">
          <p id="dt-kicker" class="eyebrow" style="color:rgba(255,255,255,.86);">${esc((lang === "vi" && groupName(p.r, p.g)) || regionName(r, lang))}</p>
          <h1 class="font-display balance" style="margin-top:8px;font-weight:300;font-size:clamp(2.4rem,8vw,6.4rem);line-height:.95;letter-spacing:-.02em;">${esc(placeName(p, lang))}</h1>
          <p id="dt-sub" style="margin-top:10px;max-width:640px;font-size:1.05rem;color:rgba(255,255,255,.9);"></p>
          <p id="dt-credit" style="margin-top:10px;font-size:11.5px;color:rgba(255,255,255,.74);"></p>
        </div>
      </section>

      <div class="detail-bar no-print">
        <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-block:6px;">
          <a href="./vung-dat.html?r=${encodeURIComponent(p.r)}" class="icon-btn is-label" style="text-decoration:none;">${icon("left", 16)} <span>${esc(regionName(r, lang))}</span></a>
          <a href="./vung-dat.html?r=${encodeURIComponent(p.r)}&p=${encodeURIComponent(p.id)}" style="font-size:.86rem;text-underline-offset:4px;">${esc(t("detail.in.journey"))}</a>
          <div style="margin-left:auto;display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
            ${favBtnHtml(p.id, { label: true })}
            ${selectBtnHtml(p.id, { label: true })}
            <button type="button" id="dt-add-plan" class="btn btn-solid btn-sm">${esc(t("plan.add"))}</button>
          </div>
        </div>
        <p id="dt-plan-msg" role="status" class="wrap text-seal" style="display:none;padding-bottom:8px;font-size:.82rem;"></p>
      </div>

      <div class="wrap detail-grid">
        <div id="dt-story" style="min-width:0;">
          <p class="text-mute">${esc(t("loading"))}</p>
        </div>

        <aside class="detail-aside" aria-label="${esc(t("detail.quick"))}">
          <div>
            <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.quick"))}</h2>
            <dl id="dt-quick" style="margin-top:12px;display:grid;grid-template-columns:auto 1fr;gap:8px 16px;font-size:.88rem;">
              <dt class="text-mute">${esc(t("region"))}</dt>
              <dd><a href="./vung-dat.html?r=${encodeURIComponent(r.id)}">${esc(regionName(r, lang))}</a></dd>
              <dt class="text-mute">${esc(t("coords"))}</dt>
              <dd>${hasCoords(p) ? `${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}<span class="text-mute" style="display:block;font-size:.76rem;">${esc(t("coords.type." + (p.cs || "area_reference")))}</span>` : esc(t("coords.none"))}</dd>
            </dl>
            <button type="button" id="dt-vis" class="chip" style="margin-top:14px;" aria-pressed="${visited}">${esc(visited ? t("visited.yes") : t("visited.mark"))}</button>
          </div>

          ${hasCoords(p) ? `
            <div>
              <div id="dt-minimap" style="width:100%;aspect-ratio:4/3;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:#e5dfd0;"></div>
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
                      <span style="flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(placeName(x, lang))}</span>
                      <span class="text-mute" style="font-size:.78rem;flex-shrink:0;">≈${d < 10 ? d.toFixed(1) : Math.round(d)} km</span>
                    </a>
                  </li>`).join("")}
              </ul>
              <p class="text-mute" style="margin-top:6px;font-size:.72rem;">${esc(t("detail.nearby.note"))}</p>
            </div>` : ""}
        </aside>
      </div>

      <nav class="wrap" aria-label="${esc(t("detail.more"))}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:1px;background:var(--line);border-block:1px solid var(--line);">
        ${[
          { x: prev, dir: "left", k: "prev" },
          { x: next, dir: "right", k: "next" },
        ].map(({ x, dir, k: kk }) => `
          <a href="./dia-danh.html?id=${encodeURIComponent(x.id)}" style="display:flex;align-items:center;gap:14px;padding:22px;background:var(--paper);text-decoration:none;${dir === "right" ? "flex-direction:row-reverse;text-align:right;" : ""}">
            ${icon(dir, 22)}
            <span style="min-width:0;">
              <span class="eyebrow text-mute" style="display:block;">${esc(t(kk))} · ${esc(regionName(r, lang))}</span>
              <span class="font-display" style="display:block;font-size:1.55rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(placeName(x, lang))}</span>
            </span>
          </a>`).join("")}
      </nav>
    </article>
  `;

  // Wire buttons
  document.getElementById("dt-add-plan").addEventListener("click", () => {
    const res = importToPlan([p.id]);
    const msgEl = document.getElementById("dt-plan-msg");
    msgEl.style.display = "block";
    msgEl.innerHTML = `${esc(res.added ? t("plan.added1") : t("plan.exists"))} <a href="./chuyen-di.html" style="text-decoration:underline;">${esc(t("plan.open"))}</a>`;
  });
  document.getElementById("dt-vis").addEventListener("click", () => {
    toggleIn(visitedStore, p.id);
    const on = visitedStore.get().includes(p.id);
    const b = document.getElementById("dt-vis");
    b.setAttribute("aria-pressed", String(on));
    b.textContent = on ? t("visited.yes") : t("visited.mark");
  });

  // Mini Leaflet map (keyless Esri World Light Gray Base)
  if (hasCoords(p) && window.L) {
    const mapEl = document.getElementById("dt-minimap");
    miniMap = window.L.map(mapEl, { zoomControl: true, scrollWheelZoom: false }).setView([p.lat, p.lng], p.cs === "area_reference" ? 11 : 13);
    window.L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}", {
      attribution: "Tiles © Esri",
      maxNativeZoom: 16,
      maxZoom: 17,
    }).addTo(miniMap);
    window.L.circleMarker([p.lat, p.lng], { radius: 8, color: "#fff", weight: 2, fillColor: r.theme[1] || "#a8412a", fillOpacity: 0.95 })
      .addTo(miniMap)
      .bindPopup(`<strong>${esc(placeName(p, lang))}</strong>`);
  }

  // Hero subtle parallax
  const heroBg = document.getElementById("dt-hero-bg");
  if (heroBg && !isReducedMotion()) {
    window.addEventListener("scroll", () => {
      const y = Math.min(window.scrollY, 600);
      heroBg.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0) scale(${(1.02 + y * 0.0002).toFixed(3)})`;
    }, { passive: true });
  }

  // Load full place JSON
  loadPlace(p.id).then((full) => {
    if (full.kicker && lang === "vi") document.getElementById("dt-kicker").textContent = full.kicker;
    if (full.subtitle && lang === "vi") document.getElementById("dt-sub").textContent = full.subtitle;
    if (full.image) {
      document.getElementById("dt-credit").innerHTML = `${esc(t("photo"))}: ${esc(full.image.author || "—")} · ${esc(full.image.license || "")}` +
        (full.image.sourceUrl ? ` · <a href="${esc(full.image.sourceUrl)}" target="_blank" rel="noreferrer">${esc(t("source"))}</a>` : "");
    }

    const tk = full.ticket;
    document.getElementById("dt-quick").innerHTML = `
      <dt class="text-mute">${esc(t("region"))}</dt>
      <dd><a href="./vung-dat.html?r=${encodeURIComponent(r.id)}">${esc(regionName(r, lang))}</a></dd>
      <dt class="text-mute">${esc(t("duration"))}</dt>
      <dd>${esc(full.durationMin ? `${full.durationMin} ${t("min")}${full.durationEst ? ` (${t("estimate")})` : ""}` : full.durationText || t("na"))}</dd>
      <dt class="text-mute">${esc(t("ticket"))}</dt>
      <dd>${tk ? `${tk.amount && !tk.unverified ? `<strong>${esc(fmtMoney(tk.amount, lang))} </strong>` : ""}${tk.unverified ? `<span style="background:#fef3c7;color:#78350f;padding:1px 6px;border-radius:4px;font-size:.75rem;margin-right:4px;">${esc(t("unverified"))}</span>` : ""}${esc(tx(tk.text, full, lang))}` : esc(t("na"))}</dd>
      <dt class="text-mute">${esc(t("hours"))}</dt>
      <dd>${esc(full.hours ? tx(full.hours, full, lang) : t("hours.na"))}</dd>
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
      ${full.pick ? `<div class="notice reveal" style="margin-top:20px;"><strong>${esc(t("detail.pick"))}:</strong> ${esc(tx(full.pick, full, lang))}</div>` : ""}

      ${full.experiences?.length ? `
        <section style="margin-top:42px;">
          <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.exp"))}</h2>
          <ol style="margin-top:18px;display:flex;flex-direction:column;gap:16px;">
            ${full.experiences.map((e, i) => `<li class="reveal" style="display:grid;grid-template-columns:2.4rem 1fr;gap:12px;"><span class="font-display text-seal" style="font-size:1.9rem;line-height:1;">${i + 1}</span><span style="font-size:1.04rem;">${esc(tx(e, full, lang))}</span></li>`).join("")}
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
            ${full.facts.map((f) => `<li style="border-left:2px solid var(--line);padding-left:12px;font-size:.94rem;">${esc(tx(f, full, lang))}</li>`).join("")}
          </ul>
        </section>` : ""}

      <section style="margin-top:42px;">
        <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.notes"))}</h2>
        <ul style="margin-top:14px;list-style:disc;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:.95rem;">
          ${(full.notes || []).map((n) => `<li>${esc(tx(n, full, lang))}</li>`).join("")}
          <li>${esc(t("detail.generic.note"))}</li>
        </ul>
      </section>

      ${full.sources?.length ? `
        <section style="margin-top:42px;">
          <h2 class="eyebrow" style="border-bottom:1px solid var(--ink);padding-bottom:8px;">${esc(t("detail.sources"))}</h2>
          <ul style="margin-top:14px;display:flex;flex-direction:column;gap:6px;font-size:.88rem;">
            ${full.sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noreferrer">${esc(s.label)}</a>${s.publisher ? ` <span class="text-mute">— ${esc(s.publisher)}</span>` : ""}</li>`).join("")}
          </ul>
        </section>` : ""}
    `;
    observeReveals(storyEl);
  }).catch(() => {
    document.getElementById("dt-story").innerHTML = `<div class="notice notice-warn">${esc(t("err.detail"))}</div><p style="margin-top:14px;font-size:1.05rem;">${esc(placeShort(p, lang))}</p>`;
  });
}

loadCoreData().then(() => {
  initShell({ active: "explore", overlay: true, onLangChange: renderPage });
  renderPage();
});
