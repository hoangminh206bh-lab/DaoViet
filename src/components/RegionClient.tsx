"use client";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { MONTHS, asset, placeById, placesOfRegion, regionById, regionHeroUrl, topPlaces, type Region } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { addPlaces, autoPlan, dayItems, newTrip, resizeDays, fmtVnd, type Pace } from "@/lib/planner";
import { pushRecent, tripsApi, toast } from "@/lib/store";
import { PlaceCard, Icon } from "./ui";
import { useScrollRestore } from "./ExploreClient";
const MapView = dynamic(() => import("./MapView"), { ssr: false, loading: () => <div className="skeleton" style={{ height: 380, borderRadius: 14 }} /> });

function Months({ r }: { r: Region }) {
  const { t } = useI18n();
  return (
    <div role="img" aria-label={t("region.best") + ": " + r.best} style={{ display: "grid", gridTemplateColumns: "repeat(12,1fr)", gap: 3 }}>
      {MONTHS.map((m) => <div key={m} style={{ textAlign: "center", fontSize: ".7rem", padding: "6px 0", borderRadius: 4, background: r.bestM.includes(m) ? "var(--r2)" : "var(--mist)", color: r.bestM.includes(m) ? "#1a1408" : "var(--ink-soft)", fontWeight: r.bestM.includes(m) ? 700 : 400 }}>{m}</div>)}
    </div>
  );
}

function Itinerary({ r }: { r: Region }) {
  const { t, pName } = useI18n();
  const [days, setDays] = useState(2);
  const [pace] = useState<Pace>("vua");
  const plan = useMemo(() => {
    const per = { 1: 3, 2: 6, 3: 8 }[days as 1 | 2 | 3] ?? 6;
    const ids = topPlaces(r.id, per).map((p) => p.id);
    const base = addPlaces(resizeDays(newTrip({ regions: [r.id], pace, name: "" }), days), ids).trip;
    return autoPlan(base, "waiting").trip;
  }, [r.id, days, pace]);
  const create = () => {
    const trip = { ...plan, name: t("region.trip.name", { r: r.name, d: days }), id: newTrip().id };
    tripsApi.set((s) => ({ activeId: trip.id, trips: [...s.trips, trip] }));
    toast(t("toast.trip.created"));
  };
  return (
    <div>
      <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>{[1, 2, 3].map((d) => <button key={d} className="chip" aria-pressed={days === d} onClick={() => setDays(d)}>{t("region.days", { n: d })}</button>)}</div>
      <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,260px),1fr))" }}>
        {Array.from({ length: days }, (_, k) => k + 1).map((d) => (
          <div key={d} className="card"><h4 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{t("planner.day", { n: d })}</h4>
            <ol style={{ margin: 0, paddingLeft: 18, display: "grid", gap: 6 }}>{dayItems(plan, d).map((i) => <li key={i.uid}><Link href={`/dia-danh/${i.placeId}/`}>{pName(placeById(i.placeId)!)}</Link> <span className="small muted">· {t("slot." + i.slot)}</span></li>)}</ol>
          </div>
        ))}
      </div>
      <p className="small muted" style={{ margin: "10px 0" }}>{t("region.itin.note")}</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button className="btn btn-sm" onClick={create}>{t("region.itin.create")}</button><Link className="btn btn-ghost btn-sm" href="/lich-trinh">{t("nav.planner")}</Link></div>
    </div>
  );
}

export default function RegionClient({ id }: { id: string }) {
  const r = regionById(id)!;
  const { t, rName, rTag, gName } = useI18n();
  const all = placesOfRegion(id);
  const [grp, setGrp] = useState<string>("");
  const [view, setView] = useState<"list" | "map">("list");
  const list = grp ? all.filter((p) => p.g === grp) : all;
  const hl = topPlaces(id, 6);
  const hero = regionHeroUrl(r);
  const save = useScrollRestore("region:" + id, true);
  useEffect(() => { pushRecent("regions", id); }, [id]);
  const hp = r.hero ? placeById(r.hero) : null;
  const style = { ["--r1" as string]: r.theme[0], ["--r2" as string]: r.theme[1], ["--r3" as string]: r.theme[2] } as React.CSSProperties;
  const nm = rName(r);
  const heroText = (
    <>
      <p className="eyebrow" style={{ color: "#f0cf8a" }}>{t("macro." + r.macro)}</p>
      <h1 className="h-display">{nm}</h1>
      <p className="lead" style={{ color: "inherit", opacity: .92, marginTop: 10 }}>{rTag(r)}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
        <Link className="btn btn-accent" href={`/hanh-trinh/${id}/`}><Icon n="compass" />{t("region.journey.cta")}</Link>
        <a className="btn btn-light" href="#danh-sach">{t("region.list.cta")}</a>
      </div>
    </>
  );
  return (
    <div style={style}>
      {r.layout === "split" ? (
        <section style={{ background: r.theme[0], color: "#fff", paddingTop: "var(--nav-h)" }}>
          <div className="wrap" style={{ display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", alignItems: "center", padding: "32px 0 48px" }}>
            <div>{heroText}</div>
            {hero ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={hero} alt={hp?.nm?.vi ?? nm} style={{ width: "100%", aspectRatio: "4/3", objectFit: "cover", borderRadius: 18 }} fetchPriority="high" /> : null}
          </div>
        </section>
      ) : r.layout === "strip" ? (
        <section style={{ background: r.theme[0], color: "#fff", paddingTop: "var(--nav-h)" }}>
          {hero ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={hero} alt="" style={{ width: "100%", height: "clamp(220px,38vw,420px)", objectFit: "cover", display: "block" }} fetchPriority="high" /> : null}
          <div className="wrap" style={{ padding: "28px 0 40px" }}>{heroText}</div>
        </section>
      ) : (
        <section style={{ position: "relative", color: "#fff", minHeight: r.layout === "full" ? "min(92svh,760px)" : "min(78svh,640px)", display: "flex", alignItems: "flex-end", background: r.theme[0], overflow: "hidden" }}>
          {hero ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={hero} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", animation: "kb 22s ease-out forwards" }} fetchPriority="high" /> : null}
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.05) 35%,rgba(0,0,0,.75))" }} />
          <div className="wrap" style={{ position: "relative", padding: "120px 0 40px", textAlign: r.layout === "full" ? "left" : "left", maxWidth: r.layout === "editorial" ? 1200 : 1200 }}><div style={{ maxWidth: 720 }}>{heroText}</div></div>
        </section>
      )}
      {hp?.id && r.hero ? <div className="wrap small muted credit" style={{ paddingTop: 6 }}>{t("region.photo.of")} <Link href={`/dia-danh/${hp.id}/`}>{hp.n}</Link></div> : null}

      <section className="wrap section" style={{ display: "grid", gap: 36, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))" }}>
        <div><h2 className="h-section" style={{ marginBottom: 12 }}>{t("region.intro.title")}</h2><p className="lead" style={{ color: "var(--ink)" }}>{r.intro}</p></div>
        <div><h3 style={{ fontSize: "1.15rem", marginBottom: 10 }}>{t("region.why")}</h3><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>{r.why.map((w) => <li key={w}>{w}</li>)}</ul></div>
      </section>

      <section style={{ background: "var(--r3)" }} className="section">
        <div className="wrap" style={{ display: "grid", gap: 22, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,300px),1fr))" }}>
          <div><h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{t("region.best")}</h3><Months r={r} /><p className="small" style={{ marginTop: 8 }}><strong>{r.best}.</strong> {r.bestNote}</p></div>
          <div><h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{t("region.duration")}</h3><p>{r.days[0] === r.days[1] ? t("region.days", { n: r.days[0] }) : t("region.days.range", { a: r.days[0], b: r.days[1] })}</p><h3 style={{ fontSize: "1.05rem", margin: "14px 0 6px" }}>{t("region.effort")}</h3><p>{t("effort." + r.effort)}</p><h3 style={{ fontSize: "1.05rem", margin: "14px 0 6px" }}>{t("region.budget")}</h3><p>{t("region.budget.v", { v: fmtVnd(r.day) })}</p><p className="small muted">{t("region.budget.note")}</p></div>
          <div><h3 style={{ fontSize: "1.05rem", marginBottom: 8 }}>{t("region.transport")}</h3><p>{r.transport}</p><h3 style={{ fontSize: "1.05rem", margin: "14px 0 6px" }}>{t("region.admin")}</h3><p className="small">{r.admin} {t("region.admin.note")}</p></div>
        </div>
      </section>

      <section className="wrap section">
        <h2 className="h-section" style={{ marginBottom: 18 }}>{t("region.highlights")}</h2>
        <div className="grid-cards" onClickCapture={save}>{hl.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
      </section>

      <section style={{ background: r.theme[0], color: "#fff" }} className="section">
        <div className="wrap" style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", alignItems: "center" }}>
          <div><h2 className="h-section">{t("region.journey.title")}</h2><p className="lead" style={{ color: "rgba(255,255,255,.85)", margin: "10px 0 18px" }}>{t("region.journey.lead", { n: r.groups.length })}</p><Link className="btn btn-accent" href={`/hanh-trinh/${id}/`}>{t("region.journey.cta")}</Link></div>
          <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 8 }}>{r.groups.map((g) => <li key={g.id}>{gName(id, g.id)} <span style={{ opacity: .7 }}>· {all.filter((p) => p.g === g.id).length}</span></li>)}</ol>
        </div>
      </section>

      <section className="wrap section" id="danh-sach">
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10, alignItems: "end", marginBottom: 14 }}>
          <h2 className="h-section">{t("region.all", { n: all.length })}</h2>
          <div style={{ display: "flex", gap: 8 }}><button className="chip" aria-pressed={view === "list"} onClick={() => setView("list")}>{t("view.list")}</button><button className="chip" aria-pressed={view === "map"} onClick={() => setView("map")}>{t("view.map")}</button></div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
          <button className="chip" aria-pressed={!grp} onClick={() => setGrp("")}>{t("all")}</button>
          {r.groups.map((g) => <button key={g.id} className="chip" aria-pressed={grp === g.id} onClick={() => setGrp(g.id)}>{gName(id, g.id)}</button>)}
        </div>
        {view === "map" ? <div style={{ height: 460 }}><MapView places={list} height={460} center={r.center} zoom={9} /></div> : <div className="grid-cards" onClickCapture={save}>{list.map((p) => <PlaceCard key={p.id} p={p} />)}</div>}
      </section>

      <section style={{ background: "var(--ivory)" }} className="section"><div className="wrap"><h2 className="h-section" style={{ marginBottom: 16 }}>{t("region.itin.title")}</h2><Itinerary r={r} /></div></section>

      <section className="wrap section" style={{ display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))" }}>
        <div><h2 className="h-section" style={{ fontSize: "1.5rem", marginBottom: 10 }}>{t("region.food")}</h2><p>{r.food}</p></div>
        <div><h2 className="h-section" style={{ fontSize: "1.5rem", marginBottom: 10 }}>{t("region.tips")}</h2><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>{r.tips.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>
      <div className="wrap" style={{ paddingBottom: 24 }}><p className="small muted">{t("region.note")} <Link href={`/lien-he/?region=${id}&type=fix`}>{t("detail.report")}</Link></p><span className="sr-only">{asset("")}</span></div>
    </div>
  );
}
