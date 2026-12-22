"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { PLACES, REGIONS, haversineKm, placeById, regionById, type IPlace } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { dayItems } from "@/lib/planner";
import { journalApi, toast, useJournal, useTrips, useFav } from "@/lib/store";
import { Empty, PlaceCard } from "./ui";
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="skeleton" style={{ height: 520, borderRadius: 14 }} /> });

function MapBody() {
  const { t, pName, rName } = useI18n();
  const sp = useSearchParams();
  const [rid, setRid] = useState(sp.get("region") ?? "");
  const [focus, setFocus] = useState<string | null>(sp.get("p"));
  const [user, setUser] = useState<[number, number] | null>(null);
  const [geoMsg, setGeoMsg] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const [day, setDay] = useState("");
  const trips = useTrips();
  const tr = trips.trips.find((x) => x.id === trips.activeId) ?? trips.trips[0];
  const base = useMemo(() => (rid ? PLACES.filter((p) => p.r === rid) : PLACES), [rid]);
  const list = useMemo(() => {
    if (near) { const c = placeById(near); if (c && c.lat !== null) return base.filter((p) => p.lat !== null && p.id !== near).map((p) => ({ p, km: haversineKm([c.lat!, c.lng!], [p.lat!, p.lng!]) })).filter((x) => x.km <= 30).sort((a, b) => a.km - b.km).slice(0, 15); }
    if (user) return base.filter((p) => p.lat !== null).map((p) => ({ p, km: haversineKm(user, [p.lat!, p.lng!]) })).sort((a, b) => a.km - b.km).slice(0, 15);
    return base.slice(0, 60).map((p) => ({ p, km: null as number | null }));
  }, [base, near, user]);
  const route = useMemo(() => {
    if (!tr || !day) return null;
    const pts = dayItems(tr, Number(day)).map((i) => placeById(i.placeId)).filter((p): p is IPlace => !!p && p.lat !== null).map((p) => [p.lat!, p.lng!] as [number, number]);
    return pts.length > 1 ? pts : null;
  }, [tr, day]);
  const shown = near || user ? list.map((x) => x.p) : base;
  const locate = () => {
    if (!navigator.geolocation) { setGeoMsg(t("map.geo.unsupported")); return; }
    navigator.geolocation.getCurrentPosition((pos) => { setUser([pos.coords.latitude, pos.coords.longitude]); setGeoMsg(null); setNear(null); }, () => setGeoMsg(t("map.geo.denied")), { timeout: 10000 });
  };
  return (
    <div className="wrap section" style={{ paddingTop: 30 }}>
      <h1 className="h-section">{t("map.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 16px" }}>{t("map.lead")}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
        <select className="field" style={{ width: "auto", minWidth: 200 }} aria-label={t("explore.region")} value={rid} onChange={(e) => { setRid(e.target.value); setNear(null); setFocus(null); }}><option value="">{t("map.allregions")}</option>{REGIONS.map((r) => <option key={r.id} value={r.id}>{rName(r)}</option>)}</select>
        <button className="btn btn-ghost btn-sm" onClick={locate}>{t("map.nearme")}</button>
        {(user || near) ? <button className="btn btn-ghost btn-sm" onClick={() => { setUser(null); setNear(null); }}>{t("map.clearnear")}</button> : null}
        {tr ? <select className="field" style={{ width: "auto", minWidth: 180 }} aria-label={t("map.route")} value={day} onChange={(e) => setDay(e.target.value)}><option value="">{t("map.route.none")}</option>{Array.from({ length: tr.days }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{t("planner.day", { n: d })} — {tr.name || t("planner.untitled")}</option>)}</select> : null}
      </div>
      {geoMsg ? <p className="warn" style={{ marginBottom: 10 }}>{geoMsg}</p> : null}
      {route ? <p className="small muted" style={{ marginBottom: 8 }}>{t("map.route.note")}</p> : null}
      <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))" }}>
        <div style={{ gridColumn: "span 2", minWidth: 0 }}><MapView places={shown} height={520} focusId={focus} onSelect={setFocus} route={route} user={user} /></div>
        <div style={{ maxHeight: 520, overflowY: "auto", display: "grid", gap: 8, alignContent: "start" }} aria-label={t("map.list")}>
          {(near || user) ? <p className="small muted">{t("map.straight.note")}</p> : null}
          {list.map(({ p, km }) => (
            <div key={p.id} className="card" style={{ padding: 10, borderColor: focus === p.id ? "var(--r2)" : undefined }}>
              <button style={{ background: "none", border: 0, padding: 0, textAlign: "left", width: "100%" }} onClick={() => setFocus(p.id)}><strong>{pName(p)}</strong><span className="small muted" style={{ display: "block" }}>{rName(regionById(p.r)!)}{km !== null ? ` · ${t("detail.straight", { km: Math.max(1, Math.round(km)) })}` : ""}{p.lat === null ? ` · ${t("detail.coords.none")}` : ""}</span></button>
              <div style={{ display: "flex", gap: 8, marginTop: 6, flexWrap: "wrap" }}><Link className="small" href={`/dia-danh/${p.id}/`}>{t("detail.view")}</Link>{p.lat !== null ? <button className="small" style={{ background: "none", border: 0, textDecoration: "underline", padding: "6px 0" }} onClick={() => { setNear(p.id); setUser(null); setFocus(p.id); }}>{t("map.nearby")}</button> : null}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
export function MapPage() { return <Suspense fallback={<div className="wrap section skeleton" style={{ height: 500 }} />}><MapBody /></Suspense>; }

export function JournalPage() {
  const { t, rName, pName } = useI18n();
  const j = useJournal();
  const fav = useFav();
  const [name, setName] = useState("");
  const visited = Object.keys(j.visited).filter((id) => placeById(id));
  const stamps = REGIONS.map((r) => ({ r, n: visited.filter((id) => placeById(id)!.r === r.id).length, total: PLACES.filter((p) => p.r === r.id).length }));
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("journal.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 8px" }}>{t("journal.lead")}</p>
      <p className="small muted" style={{ marginBottom: 22 }}>{t("journal.local")}</p>
      <h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>{t("journal.passport")}</h2>
      <div style={{ display: "grid", gap: 10, gridTemplateColumns: "repeat(auto-fill,minmax(150px,1fr))", marginBottom: 32 }}>
        {stamps.map(({ r, n, total }) => <Link key={r.id} href={`/vung-dat/${r.id}/`} style={{ textDecoration: "none", border: `2px ${n ? "solid" : "dashed"} ${n ? r.theme[1] : "var(--line)"}`, borderRadius: 12, padding: "10px 12px", background: n ? r.theme[2] : "transparent", color: "var(--ink)" }}><strong style={{ fontFamily: "var(--serif)" }}>{rName(r)}</strong><span className="small muted" style={{ display: "block" }}>{n ? t("journal.stamp", { n, t: total }) : t("journal.nostamp")}</span></Link>)}
      </div>
      <h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>{t("journal.visited", { n: visited.length })}</h2>
      {visited.length ? <div style={{ display: "grid", gap: 10, marginBottom: 32 }}>{visited.sort((a, b) => (j.visited[b].date > j.visited[a].date ? 1 : -1)).map((id) => { const p = placeById(id)!; const v = j.visited[id]; return (<div key={id} className="card" style={{ display: "flex", gap: 12, justifyContent: "space-between", flexWrap: "wrap" }}><div><Link href={`/dia-danh/${id}/`}><strong>{pName(p)}</strong></Link><span className="small muted"> · {v.date}</span>{v.note ? <p className="small" style={{ marginTop: 4 }}>{v.note}</p> : null}</div><button className="btn btn-ghost btn-sm" onClick={() => journalApi.set((x) => { const c = { ...x.visited }; delete c[id]; return { ...x, visited: c }; })}>{t("journal.unmark")}</button></div>); })}</div> : <Empty title={t("journal.empty")}><p>{t("journal.empty.hint")}</p></Empty>}
      <h2 style={{ fontSize: "1.2rem", margin: "28px 0 12px" }}>{t("journal.collections")}</h2>
      <form style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }} onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; journalApi.set((x) => ({ ...x, collections: [...x.collections, { id: Math.random().toString(36).slice(2, 9), name: name.trim().slice(0, 80), ids: [] }] })); setName(""); }}>
        <label className="sr-only" htmlFor="cn">{t("journal.col.name")}</label><input id="cn" className="field" style={{ maxWidth: 320 }} value={name} placeholder={t("journal.col.name")} onChange={(e) => setName(e.target.value)} /><button className="btn btn-sm">{t("journal.col.add")}</button>
      </form>
      <div style={{ display: "grid", gap: 14 }}>
        {j.collections.map((c) => (
          <div key={c.id} className="card"><div style={{ display: "flex", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}><h3 style={{ fontSize: "1.1rem" }}>{c.name}</h3><button className="btn btn-ghost btn-sm" onClick={() => journalApi.set((x) => ({ ...x, collections: x.collections.filter((y) => y.id !== c.id) }))}>{t("planner.delete")}</button></div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", margin: "10px 0" }}>{c.ids.map((id) => <span key={id} className="chip">{placeById(id)?.n}<button aria-label={t("planner.remove")} style={{ marginLeft: 6, background: "none", border: 0 }} onClick={() => journalApi.set((x) => ({ ...x, collections: x.collections.map((y) => (y.id === c.id ? { ...y, ids: y.ids.filter((z) => z !== id) } : y)) }))}>×</button></span>)}</div>
            <select className="field" style={{ maxWidth: 320 }} aria-label={t("journal.col.addplace")} value="" onChange={(e) => { const v = e.target.value; if (v) { journalApi.set((x) => ({ ...x, collections: x.collections.map((y) => (y.id === c.id && !y.ids.includes(v) ? { ...y, ids: [...y.ids, v] } : y)) })); toast(t("toast.col.add")); } }}><option value="">{t("journal.col.addplace")}</option>{fav.ids.map((id) => placeById(id)).filter(Boolean).map((p) => <option key={p!.id} value={p!.id}>{p!.n}</option>)}</select>
          </div>
        ))}
      </div>
      <span className="sr-only"><PlaceCard p={PLACES[0]} /></span>
    </div>
  );
}
