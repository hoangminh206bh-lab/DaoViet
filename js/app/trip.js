// Dạo Việt — Trip Planner Page Controller (Pure Vanilla ES Module)
import {
  PLACES, esc, fmtMoney, loadCoreData, placeById, placeName, regionById, regionName, thumb,
} from "./data.js";
import {
  basketStore, favStore, importToPlan, langStore, newDay, planStore, plannedIds, sortedByRegion,
} from "./store.js";
import { icon, imgHtml, initShell, t } from "./shell.js";

let statusMsg = "";

function setPlan(updater) {
  planStore.set(updater);
  renderPage();
}

function renderPage() {
  const lang = langStore.get();
  document.title = `${t("nav.trip")} — Dạo Việt`;

  const plan = planStore.get();
  const basket = sortedByRegion(basketStore.get());
  const favs = sortedByRegion(favStore.get());
  const inPlan = plannedIds(plan);
  const totalStops = inPlan.size;

  // Compute budget totals
  let knownTickets = 0;
  let unknownTickets = 0;
  let dayExpenses = 0;
  plan.days.forEach((d) => {
    dayExpenses += (d.lodging || 0) + (d.food || 0) + (d.transport || 0) + (d.other || 0);
    d.items.forEach((id) => {
      const p = placeById(id);
      if (p?.tk && p.tk > 0) knownTickets += p.tk * plan.people;
      else unknownTickets++;
    });
  });
  const grandTotal = knownTickets + dayExpenses;

  const root = document.getElementById("trip-root");
  root.innerHTML = `
    <section class="page-head">
      <div class="wrap" style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px;">
        <div>
          <p class="eyebrow text-seal">${esc(t("nav.trip"))}</p>
          <h1 class="page-title">${esc(t("tools.trip"))}</h1>
          <p class="text-ink-2" style="margin-top:8px;max-width:620px;">${esc(t("tools.trip.d"))}</p>
        </div>
        <div class="no-print" style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" id="tr-add-day" class="btn btn-solid">${icon("plus", 16)} ${esc(t("plan.day.add"))}</button>
          <button type="button" id="tr-print" class="btn">${icon("print", 16)} ${esc(t("print"))}</button>
        </div>
      </div>
    </section>

    <section class="wrap" style="padding-top:28px;">
      ${statusMsg ? `<div class="notice notice-ok" role="status" style="margin-bottom:20px;">${esc(statusMsg)}</div>` : ""}

      <!-- SELECTION BASKET -->
      <div class="planner-day no-print" style="background:var(--paper-2);">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <p class="eyebrow text-seal">${esc(t("dock.label"))} (${basket.length})</p>
            <p class="text-ink-2" style="font-size:.88rem;margin-top:4px;">
              ${basket.length ? esc(t("dock.count", { n: basket.length })) : esc(t("plan.basket.empty"))}
            </p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${basket.length ? `<button type="button" id="tr-import-basket" class="btn btn-seal btn-sm">${esc(t("dock.import"))}</button>` : ""}
            ${basket.length ? `<button type="button" id="tr-clear-basket" class="btn btn-sm">${esc(t("plan.basket.clear"))}</button>` : ""}
            ${favs.length ? `<button type="button" id="tr-import-favs" class="btn btn-sm">${esc(t("nav.fav"))} (${favs.length}) → ${esc(t("nav.trip"))}</button>` : ""}
            <a href="./kham-pha.html" class="btn btn-sm">${icon("plus", 15)} ${esc(t("nav.explore"))}</a>
          </div>
        </div>
        ${basket.length ? `
          <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;">
            ${basket.map((id) => {
              const p = placeById(id);
              return `<span class="chip" style="background:var(--paper-card);">
                <a href="./dia-danh.html?id=${encodeURIComponent(id)}" style="text-decoration:none;">${esc(placeName(p, lang))}</a>
                ${inPlan.has(id) ? `<span class="text-seal" style="font-size:.72rem;">✓</span>` : ""}
                <button type="button" data-rm-basket="${esc(id)}" aria-label="${esc(t("delete"))}" style="margin-left:4px;opacity:.7;">×</button>
              </span>`;
            }).join("")}
          </div>` : ""}
      </div>

      <!-- TRIP SETTINGS & BUDGET SUMMARY -->
      <div style="display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr));margin-bottom:28px;">
        <label class="planner-day" style="margin:0;">
          <span class="eyebrow text-mute">${esc(t("plan.start"))}</span>
          <input id="tr-start" type="date" class="field" style="margin-top:8px;" value="${esc(plan.start)}">
        </label>
        <label class="planner-day" style="margin:0;">
          <span class="eyebrow text-mute">${esc(t("plan.people"))}</span>
          <input id="tr-people" type="number" min="1" max="50" class="field" style="margin-top:8px;" value="${plan.people}">
        </label>
        <label class="planner-day" style="margin:0;">
          <span class="eyebrow text-mute">${esc(t("plan.pace"))}</span>
          <input id="tr-pace" type="number" min="1" max="8" class="field" style="margin-top:8px;" value="${plan.pace}">
        </label>
        <div class="planner-day" style="margin:0;background:var(--ink);color:var(--paper);">
          <span class="eyebrow" style="color:rgba(244,239,230,.7);">${esc(t("plan.total"))}</span>
          <p class="font-display tabular" style="font-size:1.75rem;margin-top:6px;">${esc(fmtMoney(grandTotal, lang))}</p>
          <p style="font-size:.76rem;color:rgba(244,239,230,.72);margin-top:2px;">
            ${esc(t("count.places", { n: totalStops }))} · ${plan.days.length} ${esc(t("days"))}
            ${unknownTickets ? ` · ${unknownTickets} ${esc(t("unverified").toLowerCase())}` : ""}
          </p>
        </div>
      </div>

      <!-- DAYS LIST -->
      <div>
        ${plan.days.map((day, di) => `
          <section class="planner-day" data-day-idx="${di}">
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px solid var(--line);">
              <h2 class="font-display" style="font-size:1.65rem;font-weight:400;">
                ${esc(t("plan.day", { n: di + 1 }))}
                <span class="text-mute" style="font-family:var(--font-sans);font-size:.84rem;margin-left:8px;">(${day.items.length})</span>
              </h2>
              ${plan.days.length > 1 ? `<button type="button" class="btn btn-sm no-print" data-rm-day="${di}">${icon("trash", 14)} ${esc(t("delete"))}</button>` : ""}
            </div>

            ${day.items.length ? `
              <div style="margin-top:8px;">
                ${day.items.map((id, ii) => {
                  const p = placeById(id);
                  if (!p) return "";
                  const r = regionById(p.r);
                  return `
                    <div class="planner-item">
                      <a href="./dia-danh.html?id=${encodeURIComponent(id)}" style="display:flex;align-items:center;gap:12px;flex:1;min-width:220px;text-decoration:none;">
                        ${imgHtml(p.img ? thumb(id) : null, "", { tint: r?.theme?.[1] || "#2e3b36", style: "width:60px;height:46px;border-radius:6px;flex-shrink:0;" })}
                        <span style="min-width:0;">
                          <span style="display:block;font-weight:500;">${esc(placeName(p, lang))}</span>
                          <span class="text-mute" style="display:block;font-size:.78rem;">${esc(regionName(r, lang))}${p.d ? ` · ~${p.d} ${esc(t("min"))}` : ""}${p.tk ? ` · ${esc(fmtMoney(p.tk, lang))}` : ""}</span>
                        </span>
                      </a>
                      <div class="no-print" style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">
                        <button type="button" class="icon-btn" data-mv-up="${di}:${ii}" ${ii === 0 ? "disabled" : ""} aria-label="${esc(t("up"))}">${icon("up", 16)}</button>
                        <button type="button" class="icon-btn" data-mv-dn="${di}:${ii}" ${ii === day.items.length - 1 ? "disabled" : ""} aria-label="${esc(t("down"))}">${icon("down", 16)}</button>
                        ${plan.days.length > 1 ? `
                          <select class="field" style="width:auto;min-height:36px;padding:2px 8px;font-size:.8rem;" data-mv-day="${di}:${ii}" aria-label="Move day">
                            ${plan.days.map((_, td) => `<option value="${td}"${td === di ? " selected" : ""}>${esc(t("plan.day", { n: td + 1 }))}</option>`).join("")}
                          </select>` : ""}
                        <button type="button" class="icon-btn" data-rm-item="${di}:${ii}" aria-label="${esc(t("delete"))}">${icon("trash", 16)}</button>
                      </div>
                      <input type="text" class="field" data-place-note="${esc(id)}" value="${esc(plan.placeNotes[id] || "")}" placeholder="${esc(t("plan.note.ph"))}" style="min-height:36px;font-size:.84rem;margin-top:4px;">
                    </div>`;
                }).join("")}
              </div>` : `<p class="text-mute" style="padding:18px 0;font-size:.9rem;">${esc(t("plan.day.empty"))}</p>`}

            <!-- Per-day note & cost inputs -->
            <div style="margin-top:14px;padding-top:14px;border-top:1px dashed var(--line);display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));">
              <label style="grid-column:1/-1;">
                <span class="eyebrow text-mute">${esc(t("plan.day.note"))}</span>
                <input type="text" class="field" data-day-note="${di}" value="${esc(day.note)}" style="margin-top:4px;min-height:38px;">
              </label>
              ${["lodging", "food", "transport", "other"].map((k) => `
                <label>
                  <span class="eyebrow text-mute" style="text-transform:none;letter-spacing:.04em;">${esc(t("cost." + k))}</span>
                  <input type="number" min="0" step="50000" class="field" data-day-cost="${di}:${k}" value="${day[k] || ""}" placeholder="0 ₫" style="margin-top:4px;min-height:38px;">
                </label>`).join("")}
            </div>
          </section>`).join("")}
      </div>
    </section>
  `;

  // Wire controls
  root.querySelector("#tr-add-day").addEventListener("click", () => setPlan((p) => ({ ...p, days: [...p.days, newDay()] })));
  root.querySelector("#tr-print").addEventListener("click", () => window.print());
  root.querySelector("#tr-start").addEventListener("change", (e) => setPlan((p) => ({ ...p, start: e.target.value })));
  root.querySelector("#tr-people").addEventListener("change", (e) => setPlan((p) => ({ ...p, people: Math.max(1, Number(e.target.value) || 1) })));
  root.querySelector("#tr-pace").addEventListener("change", (e) => setPlan((p) => ({ ...p, pace: Math.min(8, Math.max(1, Number(e.target.value) || 3)) })));

  const impBasket = root.querySelector("#tr-import-basket");
  if (impBasket) impBasket.addEventListener("click", () => {
    const res = importToPlan(basketStore.get());
    statusMsg = t("dock.done", { a: res.added, s: res.skipped });
    renderPage();
  });
  const clrBasket = root.querySelector("#tr-clear-basket");
  if (clrBasket) clrBasket.addEventListener("click", () => { basketStore.set([]); renderPage(); });
  const impFavs = root.querySelector("#tr-import-favs");
  if (impFavs) impFavs.addEventListener("click", () => {
    const res = importToPlan(favStore.get());
    statusMsg = t("dock.done", { a: res.added, s: res.skipped });
    renderPage();
  });
  root.querySelectorAll("[data-rm-basket]").forEach((b) => b.addEventListener("click", () => {
    basketStore.set((arr) => arr.filter((x) => x !== b.dataset.rmBasket));
    renderPage();
  }));
  root.querySelectorAll("[data-rm-day]").forEach((b) => b.addEventListener("click", () => {
    const di = Number(b.dataset.rmDay);
    setPlan((p) => ({ ...p, days: p.days.filter((_, i) => i !== di) }));
  }));
  root.querySelectorAll("[data-rm-item]").forEach((b) => b.addEventListener("click", () => {
    const [di, ii] = b.dataset.rmItem.split(":").map(Number);
    setPlan((p) => ({ ...p, days: p.days.map((d, i) => i === di ? { ...d, items: d.items.filter((_, k) => k !== ii) } : d) }));
  }));
  root.querySelectorAll("[data-mv-up]").forEach((b) => b.addEventListener("click", () => {
    const [di, ii] = b.dataset.mvUp.split(":").map(Number);
    if (ii <= 0) return;
    setPlan((p) => ({
      ...p,
      days: p.days.map((d, i) => {
        if (i !== di) return d;
        const a = [...d.items];
        [a[ii - 1], a[ii]] = [a[ii], a[ii - 1]];
        return { ...d, items: a };
      }),
    }));
  }));
  root.querySelectorAll("[data-mv-dn]").forEach((b) => b.addEventListener("click", () => {
    const [di, ii] = b.dataset.mvDn.split(":").map(Number);
    setPlan((p) => ({
      ...p,
      days: p.days.map((d, i) => {
        if (i !== di || ii >= d.items.length - 1) return d;
        const a = [...d.items];
        [a[ii], a[ii + 1]] = [a[ii + 1], a[ii]];
        return { ...d, items: a };
      }),
    }));
  }));
  root.querySelectorAll("[data-mv-day]").forEach((sel) => sel.addEventListener("change", () => {
    const [fromD, ii] = sel.dataset.mvDay.split(":").map(Number);
    const toD = Number(sel.value);
    if (fromD === toD) return;
    setPlan((p) => {
      const id = p.days[fromD].items[ii];
      return {
        ...p,
        days: p.days.map((d, i) => {
          if (i === fromD) return { ...d, items: d.items.filter((_, k) => k !== ii) };
          if (i === toD) return { ...d, items: [...d.items, id] };
          return d;
        }),
      };
    });
  }));
  root.querySelectorAll("[data-day-note]").forEach((inp) => inp.addEventListener("change", () => {
    const di = Number(inp.dataset.dayNote);
    planStore.set((p) => ({ ...p, days: p.days.map((d, i) => i === di ? { ...d, note: inp.value } : d) }));
  }));
  root.querySelectorAll("[data-place-note]").forEach((inp) => inp.addEventListener("change", () => {
    const pid = inp.dataset.placeNote;
    planStore.set((p) => ({ ...p, placeNotes: { ...p.placeNotes, [pid]: inp.value } }));
  }));
  root.querySelectorAll("[data-day-cost]").forEach((inp) => inp.addEventListener("change", () => {
    const [di, k] = inp.dataset.dayCost.split(":");
    const val = Math.max(0, Number(inp.value) || 0);
    setPlan((p) => ({ ...p, days: p.days.map((d, i) => i === Number(di) ? { ...d, [k]: val } : d) }));
  }));
}

loadCoreData().then(() => {
  initShell({ active: "trip", hideDock: true, onLangChange: renderPage });
  renderPage();
});
