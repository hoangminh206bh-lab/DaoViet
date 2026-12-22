"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { MONTHS, REGIONS, placeById, regionById, topPlaces, PLACES, type Region } from "@/lib/data";
import { COLLECTIONS, SEASONS, SHORT_TRIPS } from "@/lib/collections";
import { useI18n } from "@/lib/i18n";
import { addPlaces, autoPlan, dayItems, fmtVnd, newTrip, resizeDays } from "@/lib/planner";
import { toast, tripsApi } from "@/lib/store";
import { PlaceCard, useMounted } from "./ui";

function ShortTrips() {
  const { t, rName, pName } = useI18n();
  const sp = useSearchParams();
  const init = SHORT_TRIPS.find((s) => s.id === sp.get("trip")) ?? SHORT_TRIPS[1];
  const [kind, setKind] = useState(init.id);
  const [rid, setRid] = useState("ha-noi");
  const k = SHORT_TRIPS.find((s) => s.id === kind)!;
  const plan = useMemo(() => {
    const n = kind === "half" ? 3 : k.days === 1 ? 4 : k.days === 2 ? 6 : 8;
    let pool = topPlaces(rid, 12);
    if (kind === "half") pool = pool.filter((p) => p.d <= 120);
    const base = addPlaces(resizeDays(newTrip({ regions: [rid], pace: kind === "half" ? "cham" : "vua" }), k.days), pool.slice(0, n).map((p) => p.id)).trip;
    return autoPlan(base, "waiting").trip;
  }, [kind, rid, k.days]);
  const create = () => {
    const trip = { ...plan, id: newTrip().id, name: `${t(k.key)} · ${regionById(rid)!.name}` };
    tripsApi.set((s) => ({ activeId: trip.id, trips: [...s.trips, trip] }));
    toast(t("toast.trip.created"));
  };
  return (
    <section id="chuyen-ngan" className="section wrap">
      <h2 className="h-section" style={{ marginBottom: 6 }}>{t("short.title")}</h2>
      <p className="lead" style={{ marginBottom: 16 }}>{t("short.lead")}</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>{SHORT_TRIPS.map((s) => <button key={s.id} className="chip" aria-pressed={kind === s.id} onClick={() => setKind(s.id)}>{t(s.key)}</button>)}</div>
      <label className="lbl" htmlFor="sr">{t("explore.region")}</label>
      <select id="sr" className="field" style={{ maxWidth: 320, marginBottom: 18 }} value={rid} onChange={(e) => setRid(e.target.value)}>{REGIONS.map((r) => <option key={r.id} value={r.id}>{rName(r)}</option>)}</select>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
        {Array.from({ length: k.days }, (_, i) => i + 1).map((d) => (
          <div key={d} className="card"><h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{t("planner.day", { n: d })}</h3>
            <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>{dayItems(plan, d).map((i) => <li key={i.uid}><Link href={`/dia-danh/${i.placeId}/`}>{pName(placeById(i.placeId)!)}</Link> <span className="small muted">· {t("slot." + i.slot)}</span></li>)}</ol></div>
        ))}
      </div>
      <p className="small muted" style={{ margin: "10px 0" }}>{t("region.itin.note")}</p>
      <button className="btn btn-sm" onClick={create}>{t("region.itin.create")}</button> <Link className="btn btn-ghost btn-sm" href="/lich-trinh">{t("nav.planner")}</Link>
    </section>
  );
}
export function CollectionsPage() {
  const { t, lang } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <div className="wrap section" style={{ paddingTop: 36 }}>
        <h1 className="h-section">{t("col.title")}</h1>
        <p className="lead" style={{ margin: "8px 0 24px" }}>{t("col.lead")}</p>
        <div style={{ display: "grid", gap: 18 }}>
          {COLLECTIONS.map((c) => {
            const list = PLACES.filter(c.test);
            const shown = open === c.id ? list : list.filter((p) => p.img).slice(0, 4);
            return (
              <section key={c.id} id={c.id} className="card" style={{ scrollMarginTop: 90 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", alignItems: "baseline" }}>
                  <h2 style={{ fontSize: "1.35rem" }}>{lang === "vi" ? c.vi : c.en}</h2><span className="small muted">{t("col.count", { n: list.length })}</span>
                </div>
                <p className="muted" style={{ margin: "4px 0 14px" }}>{lang === "vi" ? c.descVi : c.descEn}</p>
                <div className="grid-cards">{shown.map((p) => <PlaceCard key={p.id} p={p} compact />)}</div>
                {list.length > 4 ? <button className="btn btn-ghost btn-sm" style={{ marginTop: 14 }} onClick={() => setOpen(open === c.id ? null : c.id)}>{open === c.id ? t("col.less") : t("col.all", { n: list.length })}</button> : null}
              </section>
            );
          })}
        </div>
      </div>
      <Suspense fallback={null}><ShortTrips /></Suspense>
    </>
  );
}

export function SeasonsPage() {
  const { t, lang, rName } = useI18n();
  const mounted = useMounted();
  const [m, setM] = useState<number>(0);
  const month = m || (mounted ? new Date().getMonth() + 1 : 1);
  const ev = SEASONS.filter((e) => e.months.includes(month));
  const regs = REGIONS.filter((r) => r.bestM.includes(month));
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("season.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 18px" }}>{t("season.lead")}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>{MONTHS.map((x) => <button key={x} className="chip" aria-pressed={month === x} onClick={() => setM(x)}>{t("month")} {x}</button>)}</div>
      <h2 style={{ fontSize: "1.25rem", marginBottom: 10 }}>{t("season.events", { m: month })}</h2>
      {ev.length ? <div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,320px),1fr))", marginBottom: 30 }}>{ev.map((e) => (
        <div key={e.id} className="card"><strong>{lang === "vi" ? e.vi : e.en}</strong>
          <p className="small muted" style={{ margin: "6px 0" }}>{t("season.note")}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="chip" href={`/vung-dat/${e.region}/`}>{rName(regionById(e.region)!)}</Link>{(e.ids ?? []).filter((id) => placeById(id)).slice(0, 2).map((id) => <Link key={id} className="chip" href={`/dia-danh/${id}/`}>{placeById(id)!.n}</Link>)}<a className="chip" target="_blank" rel="noopener noreferrer" href={`https://vi.wikipedia.org/w/index.php?search=${encodeURIComponent(e.q)}`}>{t("season.source")}</a></div></div>))}</div> : <p className="muted" style={{ marginBottom: 30 }}>{t("season.none")}</p>}
      <h2 style={{ fontSize: "1.25rem", marginBottom: 10 }}>{t("season.regions", { m: month })}</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{regs.map((r) => <Link key={r.id} className="chip" href={`/vung-dat/${r.id}/`}>{rName(r)}</Link>)}</div>
    </div>
  );
}

export function ComparePage() {
  const { t, rName, gName } = useI18n();
  const [ids, setIds] = useState<string[]>(["da-lat", "hoi-an"]);
  const rs = ids.map(regionById).filter((r): r is Region => !!r);
  const set = (i: number, v: string) => setIds((x) => { const n = [...x]; if (v) n[i] = v; else n.splice(i, 1); return n; });
  const rows: [string, (r: Region) => string][] = [
    ["cmp.macro", (r) => t("macro." + r.macro)], ["cmp.tagline", (r) => r.tagline], ["region.best", (r) => r.best], ["region.duration", (r) => (r.days[0] === r.days[1] ? t("region.days", { n: r.days[0] }) : t("region.days.range", { a: r.days[0], b: r.days[1] }))],
    ["region.effort", (r) => t("effort." + r.effort)], ["cmp.cost", (r) => fmtVnd(r.day)], ["cmp.types", (r) => r.groups.map((g) => gName(r.id, g.id)).join(" · ")], ["cmp.places", (r) => String(PLACES.filter((p) => p.r === r.id).length)], ["region.transport", (r) => r.transport],
  ];
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("cmp.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 18px" }}>{t("cmp.lead")}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 18 }}>
        {[0, 1, 2].map((i) => <select key={i} className="field" style={{ width: "auto", minWidth: 200 }} aria-label={t("cmp.pick", { n: i + 1 })} value={ids[i] ?? ""} onChange={(e) => set(i, e.target.value)}><option value="">{i < 2 ? t("cmp.choose") : t("cmp.none")}</option>{REGIONS.map((r) => <option key={r.id} value={r.id}>{rName(r)}</option>)}</select>)}
      </div>
      {rs.length >= 2 ? (
        <div style={{ overflowX: "auto" }}><table className="tbl" style={{ minWidth: 560 }}><thead><tr><th scope="col"></th>{rs.map((r) => <th scope="col" key={r.id}><Link href={`/vung-dat/${r.id}/`}>{rName(r)}</Link></th>)}</tr></thead>
          <tbody>{rows.map(([k, f]) => <tr key={k}><th scope="row" style={{ whiteSpace: "nowrap" }}>{t(k)}</th>{rs.map((r) => <td key={r.id}>{f(r)}</td>)}</tr>)}</tbody></table>
          <p className="small muted" style={{ marginTop: 10 }}>{t("region.budget.note")}</p></div>
      ) : <p className="muted">{t("cmp.need2")}</p>}
    </div>
  );
}
