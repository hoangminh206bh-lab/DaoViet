"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { REGIONS, placeById, placesOfRegion, regionById } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { SLOTS, addPlaces, analyze, autoPlan, computeCosts, dayItems, fmtMin, fmtVnd, mapsRouteUrl, moveItem, newTrip, resizeDays, sanitizeTrip, shiftItem, uid, type Slot, type Trip, type TripItem } from "@/lib/planner";
import { importSelection } from "@/lib/actions";
import { toast, tripsApi, useSel, useTrips } from "@/lib/store";
import { Empty, Icon, Sheet } from "./ui";

const MINS = [30, 45, 60, 90, 120, 150, 180, 240, 300, 360, 480];
const COST_KEYS = ["transport", "lodging", "food", "tickets", "fun", "shopping", "misc"] as const;

export default function PlannerClient() {
  const { t, pName, rName } = useI18n();
  const st = useTrips();
  const sel = useSel();
  const tr = st.trips.find((x) => x.id === st.activeId) ?? st.trips[0] ?? null;
  const [confirmDel, setConfirmDel] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const upd = (fn: (x: Trip) => Trip) => { if (tr) tripsApi.update(tr.id, fn); };
  const create = () => { const n = newTrip({ name: t("planner.default.name", { n: st.trips.length + 1 }) }); tripsApi.set((s) => ({ activeId: n.id, trips: [...s.trips, n] })); };
  const pending = useMemo(() => (tr ? sel.ids.filter((id) => !tr.items.some((i) => i.placeId === id)) : sel.ids), [sel.ids, tr]);
  const warns = useMemo(() => (tr ? analyze(tr) : []), [tr]);
  const costs = useMemo(() => (tr ? computeCosts(tr) : null), [tr]);

  if (!tr) {
    return (
      <div className="wrap section">
        <h1 className="h-section">{t("planner.title")}</h1>
        <p className="lead" style={{ margin: "8px 0 22px" }}>{t("planner.lead")}</p>
        <Empty title={t("planner.empty")}>
          <p>{t("planner.empty.hint", { n: sel.ids.length })}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap", marginTop: 16 }}>
            <button className="btn" onClick={create}>{t("planner.new")}</button>
            {sel.ids.length ? <button className="btn btn-accent" onClick={() => { const r = importSelection("new", sel.ids, t("planner.default.name", { n: 1 })); setReport(t("planner.report", { a: r.added, b: r.skipped, c: r.failed.length })); }}>{t("planner.import.new", { n: sel.ids.length })}</button> : null}
            <Link className="btn btn-ghost" href="/kham-pha">{t("nav.explore")}</Link>
          </div>
          {report ? <p className="okmsg" style={{ marginTop: 14 }}>{report}</p> : null}
        </Empty>
      </div>
    );
  }
  const waiting = tr.items.filter((i) => i.day === 0);
  const itemCard = (it: TripItem) => {
    const p = placeById(it.placeId)!;
    return (
      <div key={it.uid} className="titem" draggable onDragStart={(e) => { setDrag(it.uid); e.dataTransfer.setData("text/plain", it.uid); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => { setDrag(null); setOver(null); }} style={{ opacity: drag === it.uid ? 0.5 : 1 }}>
        <div style={{ display: "flex", gap: 8, justifyContent: "space-between", alignItems: "start" }}>
          <div style={{ minWidth: 0 }}>
            <Link href={`/dia-danh/${p.id}/`} style={{ fontWeight: 600 }}>{pName(p)}</Link>
            <div className="small muted">{rName(regionById(p.r)!)} · {p.lat === null ? t("planner.nocoord") : ""} {p.tk === null ? t("planner.noticket") : ""}</div>
          </div>
          <div style={{ display: "flex", gap: 4, flex: "none" }}>
            <button className="icon-btn" style={{ width: 40, height: 40 }} aria-pressed={it.pinned} aria-label={t("planner.pin")} title={t("planner.pin")} onClick={() => upd((x) => ({ ...x, items: x.items.map((i) => (i.uid === it.uid ? { ...i, pinned: !i.pinned } : i)) }))}><Icon n="pinned" s={18} /></button>
            <button className="icon-btn" style={{ width: 40, height: 40 }} aria-label={t("planner.remove")} onClick={() => upd((x) => ({ ...x, items: x.items.filter((i) => i.uid !== it.uid) }))}><Icon n="trash" s={18} /></button>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 8, alignItems: "center" }}>
          <select className="field" style={{ width: "auto", minHeight: 40, padding: "2px 8px" }} aria-label={t("planner.minutes")} value={MINS.includes(it.minutes) ? it.minutes : it.minutes} onChange={(e) => upd((x) => ({ ...x, items: x.items.map((i) => (i.uid === it.uid ? { ...i, minutes: Number(e.target.value) } : i)) }))}>
            {[...new Set([...MINS, it.minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{fmtMin(m)}</option>)}
          </select>
          <select className="field" style={{ width: "auto", minHeight: 40, padding: "2px 8px" }} aria-label={t("planner.moveto")} value={`${it.day}|${it.slot}`} onChange={(e) => { const [d, s] = e.target.value.split("|"); upd((x) => moveItem(x, it.uid, Number(d), s as Slot)); }}>
            <option value="0|sang">{t("planner.waiting")}</option>
            {Array.from({ length: tr.days }, (_, k) => k + 1).flatMap((d) => SLOTS.map((s) => <option key={`${d}${s}`} value={`${d}|${s}`}>{t("planner.day", { n: d })} · {t("slot." + s)}</option>))}
          </select>
          {it.day > 0 ? <><button className="icon-btn" style={{ width: 40, height: 40 }} aria-label={t("planner.up")} onClick={() => upd((x) => shiftItem(x, it.uid, -1))}><Icon n="up" s={16} /></button><button className="icon-btn" style={{ width: 40, height: 40 }} aria-label={t("planner.down")} onClick={() => upd((x) => shiftItem(x, it.uid, 1))}><Icon n="down" s={16} /></button></> : null}
        </div>
        <details style={{ marginTop: 6 }}><summary className="small">{t("planner.note")}{it.note ? " ✎" : ""}</summary><textarea className="field" style={{ minHeight: 70 }} maxLength={500} value={it.note} onChange={(e) => upd((x) => ({ ...x, items: x.items.map((i) => (i.uid === it.uid ? { ...i, note: e.target.value } : i)) }))} /></details>
        {it.pinned ? <span className="pill" style={{ marginTop: 6 }}>{t("planner.pinned")}</span> : null}
      </div>
    );
  };
  const zone = (key: string, day: number, slot: Slot, items: TripItem[]) => (
    <div key={key} className={`slotbox ${over === key ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(key); }} onDragLeave={() => setOver((o) => (o === key ? null : o))} onDrop={(e) => { e.preventDefault(); const id = e.dataTransfer.getData("text/plain"); if (id) upd((x) => moveItem(x, id, day, slot)); setOver(null); setDrag(null); }}>
      {day > 0 ? <div className="small muted" style={{ fontWeight: 600 }}>{t("slot." + slot)}</div> : null}
      {items.map(itemCard)}
      {!items.length ? <div className="small muted">{t("planner.drop")}</div> : null}
    </div>
  );
  const text = () => {
    const lines = [tr.name || t("planner.title"), `${tr.days} ${t("planner.days.unit")} · ${tr.people} ${t("planner.people.unit")}${tr.startDate ? " · " + tr.startDate : ""}`, ""];
    for (let d = 1; d <= tr.days; d++) {
      lines.push(t("planner.day", { n: d }) + (tr.dayNotes[d] ? ` — ${tr.dayNotes[d]}` : ""));
      for (const i of dayItems(tr, d)) lines.push(`  • ${t("slot." + i.slot)}: ${pName(placeById(i.placeId)!)} (${fmtMin(i.minutes)})${i.note ? " — " + i.note : ""}`);
      lines.push("");
    }
    if (waiting.length) { lines.push(t("planner.waiting")); waiting.forEach((i) => lines.push("  • " + pName(placeById(i.placeId)!))); }
    return lines.join("\n");
  };
  const copy = async () => { try { await navigator.clipboard.writeText(text()); toast(t("toast.copied")); } catch { setMsg(text()); } };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: "dao-viet", version: 2, trips: [tr] }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `dao-viet-${(tr.name || "trip").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.json`; a.click(); URL.revokeObjectURL(a.href);
  };
  const importJson = async (f: File | undefined) => {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      const list = (Array.isArray(j?.trips) ? j.trips : [j]).map(sanitizeTrip).filter(Boolean) as Trip[];
      if (!list.length) throw new Error("empty");
      const fresh = list.map((x) => ({ ...x, id: uid(), updatedAt: Date.now() }));
      tripsApi.set((s) => ({ activeId: fresh[0].id, trips: [...s.trips, ...fresh] }));
      toast(t("toast.import.ok", { n: fresh.length }));
    } catch { toast(t("toast.import.bad")); }
  };
  const doPlan = (mode: "waiting" | "all") => {
    const r = autoPlan(tr, mode);
    upd(() => r.trip);
    setMsg(r.overflow ? t("planner.auto.overflow", { n: r.overflow }) : t("planner.auto.ok", { n: r.placed }));
  };
  const candidates = (tr.regions.length ? tr.regions : REGIONS.map((r) => r.id)).flatMap((r) => placesOfRegion(r)).filter((p) => !tr.items.some((i) => i.placeId === p.id));
  return (
    <div className="wrap section" style={{ paddingTop: 32 }}>
      <div className="no-print" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "end", justifyContent: "space-between" }}>
        <div><h1 className="h-section">{t("planner.title")}</h1><p className="small muted" style={{ marginTop: 4 }}>{t("planner.saved.note")}</p></div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn btn-sm" onClick={create}>{t("planner.new")}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => { const c = { ...tr, id: uid(), name: tr.name + " " + t("planner.copy.suffix"), createdAt: Date.now(), updatedAt: Date.now() }; tripsApi.set((s) => ({ activeId: c.id, trips: [...s.trips, c] })); }}>{t("planner.duplicate")}</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setConfirmDel(true)}>{t("planner.delete")}</button>
        </div>
      </div>
      <div className="no-print" style={{ margin: "16px 0", display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
        <label className="lbl" htmlFor="trip-sel" style={{ margin: 0 }}>{t("planner.open")}</label>
        <select id="trip-sel" className="field" style={{ width: "auto", minWidth: 220 }} value={tr.id} onChange={(e) => tripsApi.set((s) => ({ ...s, activeId: e.target.value }))}>{st.trips.map((x) => <option key={x.id} value={x.id}>{x.name || t("planner.untitled")}</option>)}</select>
        <button className="btn btn-ghost btn-sm" onClick={exportJson}>{t("planner.export")}</button>
        <label className="btn btn-ghost btn-sm" style={{ cursor: "pointer" }}>{t("planner.import")}<input type="file" accept="application/json,.json" hidden onChange={(e) => { void importJson(e.target.files?.[0]); e.target.value = ""; }} /></label>
        <button className="btn btn-ghost btn-sm" onClick={() => window.print()}>{t("planner.print")}</button>
        <button className="btn btn-ghost btn-sm" onClick={copy}>{t("planner.copytext")}</button>
      </div>
      {msg ? <pre className="card small" style={{ whiteSpace: "pre-wrap", marginBottom: 14 }} role="status">{msg}<button className="btn btn-ghost btn-sm" style={{ display: "block", marginTop: 8 }} onClick={() => setMsg(null)}>{t("close")}</button></pre> : null}

      <section className="card no-print" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.15rem", marginBottom: 12 }}>{t("planner.info")}</h2>
        <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
          <div><label className="lbl" htmlFor="tn">{t("planner.name")}</label><input id="tn" className="field" value={tr.name} maxLength={120} onChange={(e) => upd((x) => ({ ...x, name: e.target.value }))} /></div>
          <div><label className="lbl" htmlFor="to">{t("planner.origin")}</label><input id="to" className="field" value={tr.origin} maxLength={120} placeholder={t("planner.origin.ph")} onChange={(e) => upd((x) => ({ ...x, origin: e.target.value }))} /></div>
          <div><label className="lbl" htmlFor="ts">{t("planner.start")}</label><input id="ts" className="field" type="date" value={tr.startDate} onChange={(e) => upd((x) => ({ ...x, startDate: e.target.value }))} /></div>
          <div><label className="lbl" htmlFor="td">{t("planner.days")}</label><input id="td" className="field" type="number" min={1} max={30} value={tr.days} onChange={(e) => upd((x) => resizeDays(x, Number(e.target.value)))} /></div>
          <div><label className="lbl" htmlFor="tp">{t("planner.people")}</label><input id="tp" className="field" type="number" min={1} max={99} value={tr.people} onChange={(e) => upd((x) => ({ ...x, people: Math.max(1, Math.min(99, Number(e.target.value) || 1)) }))} /></div>
          <div><label className="lbl" htmlFor="tt">{t("planner.transport")}</label><select id="tt" className="field" value={tr.transport} onChange={(e) => upd((x) => ({ ...x, transport: e.target.value as Trip["transport"] }))}>{["xe-may", "o-to", "xe-khach", "may-bay", "ket-hop"].map((v) => <option key={v} value={v}>{t("tr." + v)}</option>)}</select></div>
          <div><label className="lbl" htmlFor="tz">{t("planner.pace")}</label><select id="tz" className="field" value={tr.pace} onChange={(e) => upd((x) => ({ ...x, pace: e.target.value as Trip["pace"] }))}>{["cham", "vua", "nhanh"].map((v) => <option key={v} value={v}>{t("pace." + v)}</option>)}</select></div>
          <div><label className="lbl" htmlFor="tb">{t("planner.budget")}</label><input id="tb" className="field" type="number" min={0} step={100000} value={tr.budget || ""} placeholder="0" onChange={(e) => upd((x) => ({ ...x, budget: Math.max(0, Number(e.target.value) || 0) }))} /></div>
          <div><label className="lbl" htmlFor="tl">{t("planner.lodging")}</label><input id="tl" className="field" value={tr.lodging} maxLength={160} placeholder={t("planner.lodging.ph")} onChange={(e) => upd((x) => ({ ...x, lodging: e.target.value }))} /></div>
        </div>
        <div style={{ marginTop: 14 }}><div className="lbl">{t("planner.regions")}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{REGIONS.map((r) => <button key={r.id} className="chip" aria-pressed={tr.regions.includes(r.id)} onClick={() => upd((x) => ({ ...x, regions: x.regions.includes(r.id) ? x.regions.filter((y) => y !== r.id) : [...x.regions, r.id] }))}>{rName(r)}</button>)}</div></div>
      </section>

      <section className="card no-print" style={{ marginBottom: 20, borderColor: pending.length ? "var(--r2)" : undefined }} aria-live="polite">
        <h2 style={{ fontSize: "1.15rem", marginBottom: 8 }}>{t("planner.stage.title")}</h2>
        {pending.length ? (
          <>
            <p className="small muted" style={{ marginBottom: 10 }}>{t("planner.stage.pending", { n: pending.length })}</p>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>{pending.map((id) => <span key={id} className="pill">{pName(placeById(id)!)}</span>)}</div>
            <button className="btn btn-accent btn-sm" onClick={() => { const r = importSelection(tr.id, pending, ""); setReport(t("planner.report", { a: r.added, b: r.skipped, c: r.failed.length })); }}>{t("planner.stage.import", { n: pending.length })}</button>
          </>
        ) : <p className="small muted">{t("planner.stage.none")} <Link href="/da-chon">{t("nav.selected")}</Link></p>}
        {report ? <p className="okmsg" style={{ marginTop: 12 }}>{report}</p> : null}
        <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
          <select className="field" style={{ flex: "1 1 220px", maxWidth: 360 }} aria-label={t("planner.manual")} value={manual} onChange={(e) => setManual(e.target.value)}><option value="">{t("planner.manual")}</option>{candidates.map((p) => <option key={p.id} value={p.id}>{pName(p)} — {rName(regionById(p.r)!)}</option>)}</select>
          <button className="btn btn-ghost btn-sm" disabled={!manual} onClick={() => { upd((x) => addPlaces(x, [manual]).trip); setManual(""); }}>{t("planner.manual.add")}</button>
        </div>
      </section>

      <div className="no-print" style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        <button className="btn btn-sm" onClick={() => doPlan("waiting")} disabled={!waiting.length}>{t("planner.auto.waiting", { n: waiting.length })}</button>
        <button className="btn btn-ghost btn-sm" onClick={() => doPlan("all")} disabled={!tr.items.length}>{t("planner.auto.all")}</button>
      </div>
      {warns.length ? <div className="no-print" style={{ display: "grid", gap: 8, marginBottom: 18 }}>{warns.map((w, i) => <p key={i} className="warn">{t("warn." + w.k, { d: w.day ?? "", n: w.n ?? "", km: w.km ?? "", a: w.a ? pName(placeById(w.a)!) : "", b: w.b ? pName(placeById(w.b)!) : "" })}</p>)}</div> : null}

      <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,330px),1fr))", alignItems: "start" }}>
        <section className="card"><h2 style={{ fontSize: "1.1rem", marginBottom: 8 }}>{t("planner.waiting")} ({waiting.length})</h2>{zone("w", 0, "sang", waiting)}</section>
        {Array.from({ length: tr.days }, (_, k) => k + 1).map((d) => {
          const list = dayItems(tr, d);
          const pts = list.map((i) => placeById(i.placeId)!);
          const url = mapsRouteUrl(pts, d === 1 ? tr.origin || tr.lodging : tr.lodging);
          const date = tr.startDate ? new Date(new Date(tr.startDate).getTime() + (d - 1) * 86400000).toISOString().slice(0, 10) : "";
          return (
            <section key={d} className="card">
              <h2 style={{ fontSize: "1.1rem" }}>{t("planner.day", { n: d })}{date ? <span className="small muted"> · {date}</span> : null}</h2>
              <p className="small muted" style={{ marginBottom: 8 }}>{t("planner.day.total", { m: fmtMin(list.reduce((s, i) => s + i.minutes, 0)), n: list.length })}</p>
              {SLOTS.map((s) => zone(`${d}-${s}`, d, s, list.filter((i) => i.slot === s)))}
              <label className="lbl" htmlFor={`dn${d}`} style={{ marginTop: 10 }}>{t("planner.daynote")}</label>
              <textarea id={`dn${d}`} className="field" style={{ minHeight: 64 }} maxLength={500} value={tr.dayNotes[d] ?? ""} onChange={(e) => upd((x) => ({ ...x, dayNotes: { ...x.dayNotes, [d]: e.target.value } }))} />
              {url ? <a className="btn btn-ghost btn-sm no-print" style={{ marginTop: 10 }} href={url} target="_blank" rel="noopener noreferrer"><Icon n="map" s={16} />{t("planner.route")}</a> : null}
            </section>
          );
        })}
      </div>

      {costs ? (
        <section className="card" style={{ marginTop: 22 }}>
          <h2 style={{ fontSize: "1.2rem", marginBottom: 6 }}>{t("cost.title")}</h2>
          <p className="small muted" style={{ marginBottom: 12 }}>{t("cost.note")}</p>
          <table className="tbl">
            <thead><tr><th>{t("cost.item")}</th><th>{t("cost.est")}</th><th>{t("cost.actual")}</th></tr></thead>
            <tbody>
              {costs.rows.map((r) => (
                <tr key={r.key}><td>{t("cost." + r.key)}{r.key === "tickets" && costs.unknownTickets ? <div className="small muted">{t("cost.tickets.unknown", { n: costs.unknownTickets })}</div> : null}</td><td>{fmtVnd(r.est)}</td>
                  <td><input className="field" style={{ minHeight: 40, maxWidth: 170 }} type="number" min={0} step={10000} aria-label={t("cost." + r.key)} value={tr.costs[r.key] ?? ""} placeholder={t("cost.auto")} onChange={(e) => upd((x) => ({ ...x, costs: { ...x.costs, [r.key]: e.target.value === "" ? null : Math.max(0, Number(e.target.value)) } }))} /> {r.source === "actual" ? <span className="pill">{t("cost.entered")}</span> : <span className="pill">{t("cost.estimated")}</span>}</td></tr>
              ))}
              {tr.costs.custom.map((c) => (
                <tr key={c.id}><td><input className="field" style={{ minHeight: 40 }} value={c.label} aria-label={t("cost.custom")} onChange={(e) => upd((x) => ({ ...x, costs: { ...x.costs, custom: x.costs.custom.map((y) => (y.id === c.id ? { ...y, label: e.target.value } : y)) } }))} /></td><td>—</td><td><input className="field" style={{ minHeight: 40, maxWidth: 170 }} type="number" min={0} value={c.amount || ""} aria-label={t("cost.custom")} onChange={(e) => upd((x) => ({ ...x, costs: { ...x.costs, custom: x.costs.custom.map((y) => (y.id === c.id ? { ...y, amount: Number(e.target.value) || 0 } : y)) } }))} /> <button className="icon-btn" style={{ width: 40, height: 40 }} aria-label={t("planner.remove")} onClick={() => upd((x) => ({ ...x, costs: { ...x.costs, custom: x.costs.custom.filter((y) => y.id !== c.id) } }))}><Icon n="trash" s={16} /></button></td></tr>
              ))}
            </tbody>
          </table>
          <button className="btn btn-ghost btn-sm no-print" style={{ marginTop: 8 }} onClick={() => upd((x) => ({ ...x, costs: { ...x.costs, custom: [...x.costs.custom, { id: uid(), label: "", amount: 0 }] } }))}>{t("cost.add")}</button>
          <div style={{ marginTop: 14, display: "grid", gap: 4 }}>
            <p><strong>{t("cost.total")}: {fmtVnd(costs.total)}</strong></p>
            <p>{t("cost.perperson")}: {fmtVnd(costs.perPerson)}</p>
            {costs.diff !== null ? <p className={costs.diff >= 0 ? "okmsg" : "warn"}>{costs.diff >= 0 ? t("cost.under", { v: fmtVnd(costs.diff) }) : t("cost.over", { v: fmtVnd(-costs.diff) })}</p> : <p className="small muted">{t("cost.nobudget")}</p>}
            {costs.unverifiedFree ? <p className="small muted">{t("cost.unverifiedfree", { n: costs.unverifiedFree })}</p> : null}
          </div>
        </section>
      ) : null}

      {confirmDel ? (
        <Sheet mode="center" label={t("planner.delete")} onClose={() => setConfirmDel(false)}>
          <h2 style={{ fontSize: "1.2rem" }}>{t("planner.delete.title", { n: tr.name || t("planner.untitled") })}</h2>
          <p className="muted" style={{ margin: "8px 0 18px" }}>{t("planner.delete.body")}</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}><button className="btn btn-ghost" onClick={() => setConfirmDel(false)}>{t("cancel")}</button><button className="btn" onClick={() => { tripsApi.set((s) => { const trips = s.trips.filter((x) => x.id !== tr.id); return { activeId: trips[0]?.id ?? null, trips }; }); setConfirmDel(false); }}>{t("planner.delete")}</button></div>
        </Sheet>
      ) : null}
    </div>
  );
}
