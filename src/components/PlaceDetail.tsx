"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { asset, haversineKm, placeById, placesOfRegion, regionById, type Place } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { fmtVnd, mapsDirectionsTo, mapsPlaceUrl } from "@/lib/planner";
import { journalApi, pushRecent, toast, useJournal } from "@/lib/store";
import { FavBtn, Icon, Img, PlaceCard, SelBtn } from "./ui";

function Body({ p }: { p: Place }) {
  const { t, lang, igKey, pName, rName, gName } = useI18n();
  const router = useRouter();
  const sp = useSearchParams();
  const from = sp.get("from"), fromRegion = sp.get("r");
  const r = regionById(p.region)!;
  const idx = placeById(p.id)!;
  const jr = useJournal();
  const visited = jr.visited[p.id];
  const [gal, setGal] = useState(0);
  useEffect(() => { pushRecent("places", p.id); pushRecent("regions", p.region); }, [p.id, p.region]);
  const tr = (s: string) => (lang === "vi" ? s : p.trMap?.[igKey]?.[s] ?? p.trMap?.en?.[s] ?? s);
  const foreignShort = lang !== "vi" ? p.sl[igKey] || p.sl.en : null;
  const untranslated = lang !== "vi" && !p.trMap;
  const imgs = [p.image, ...p.gallery].filter(Boolean) as NonNullable<Place["image"]>[];
  const im = imgs[gal] ?? null;
  const near = useMemo(() => {
    const me = idx;
    const pool = placesOfRegion(p.region).filter((x) => x.id !== p.id);
    if (me.lat !== null) {
      const d = pool.filter((x) => x.lat !== null).map((x) => ({ x, km: haversineKm([me.lat!, me.lng!], [x.lat!, x.lng!]) })).filter((o) => o.km <= 25).sort((a, b) => a.km - b.km).slice(0, 3);
      if (d.length) return d;
    }
    return pool.filter((x) => x.g === p.group).slice(0, 3).map((x) => ({ x, km: null as number | null }));
  }, [p, idx]);
  const back = () => { if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) router.back(); else router.push(from === "journey" && fromRegion ? `/hanh-trinh/${fromRegion}/?p=${p.id}` : `/vung-dat/${p.region}/`); };
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    try { if (navigator.share) { await navigator.share({ title: p.name, url }); return; } await navigator.clipboard.writeText(url); toast(t("toast.link.copied")); } catch { toast(url); }
  };
  const suit = [ idx.i.includes("gia-dinh") ? "gia-dinh" : "", idx.i.includes("lang-man") ? "lang-man" : "", idx.i.includes("phieu-luu") ? "phieu-luu" : "", idx.i.includes("yen-tinh") ? "yen-tinh" : "", idx.i.includes("chup-anh") ? "chup-anh" : "", idx.i.includes("van-hoa") ? "van-hoa" : "" ].filter(Boolean);
  const style = { ["--r1" as string]: r.theme[0], ["--r2" as string]: r.theme[1], ["--r3" as string]: r.theme[2] } as React.CSSProperties;
  return (
    <article className="wrap section" style={{ ...style, paddingTop: 26 }}>
      <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap", marginBottom: 16 }}>
        <button className="btn btn-ghost btn-sm" onClick={back}><Icon n="left" s={16} />{from === "journey" ? t("detail.back.journey") : t("detail.back")}</button>
        <nav className="small muted" aria-label="breadcrumb"><Link href="/vung-dat">{t("nav.regions")}</Link> › <Link href={`/vung-dat/${r.id}/`}>{rName(r)}</Link></nav>
      </div>
      <header style={{ marginBottom: 20 }}>
        <p className="eyebrow">{gName(p.region, p.group)}{p.kicker ? ` · ${p.kicker.toLowerCase()}` : ""}</p>
        <h1 className="h-display" style={{ fontSize: "clamp(1.9rem,4.6vw,3.1rem)" }}>{pName(idx)}</h1>
        {lang !== "vi" ? <p className="muted">{p.name}</p> : p.aka.length ? <p className="muted">{t("detail.aka")}: {p.aka.join(", ")}</p> : null}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 16 }}>
          <FavBtn id={p.id} label /><SelBtn id={p.id} label />
          {idx.lat !== null ? <Link className="btn btn-ghost btn-sm" href={`/ban-do/?p=${p.id}`}><Icon n="map" s={16} />{t("detail.onmap")}</Link> : null}
          <a className="btn btn-ghost btn-sm" href={mapsDirectionsTo(idx)} target="_blank" rel="noopener noreferrer"><Icon n="pin" s={16} />{t("detail.directions")}</a>
          <button className="btn btn-ghost btn-sm" onClick={share}><Icon n="share" s={16} />{t("detail.share")}</button>
          <Link className="btn btn-ghost btn-sm" href={`/hanh-trinh/${p.region}/?p=${p.id}`}><Icon n="compass" s={16} />{t("detail.injourney")}</Link>
        </div>
      </header>

      <figure style={{ margin: "0 0 28px" }}>
        {im ? <Img src={asset(im.file)} alt={im.alt || p.name} eager style={{ aspectRatio: im.w && im.h ? `${im.w}/${im.h}` : "3/2", maxHeight: "72vh", width: "100%", borderRadius: 16 }} /> : (
          <div className="card" style={{ background: "var(--r3)", textAlign: "center", padding: 28 }}><strong>{t("detail.noimage")}</strong><p className="small muted" style={{ marginTop: 6 }}>{t("detail.noimage.note")}</p></div>
        )}
        {im ? <figcaption className="credit" style={{ marginTop: 6 }}>{im.caption ? im.caption + " · " : ""}{t("credit.photo")}: {im.author || "—"} · {im.license || "—"} · <a href={im.sourceUrl} target="_blank" rel="noopener noreferrer">{t("credit.source")}</a></figcaption> : null}
        {imgs.length > 1 ? <div style={{ display: "flex", gap: 8, marginTop: 10 }}>{imgs.map((g, k) => <button key={g.file} className="icon-btn" style={{ width: 72, height: 52, borderRadius: 8, overflow: "hidden", padding: 0, borderColor: k === gal ? "var(--r2)" : undefined }} aria-label={t("detail.photo", { n: k + 1 })} aria-pressed={k === gal} onClick={() => setGal(k)}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={asset(g.file)} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /></button>)}</div> : null}
      </figure>

      <div style={{ display: "grid", gap: 36, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", alignItems: "start" }}>
        <div style={{ display: "grid", gap: 26, minWidth: 0 }}>
          {foreignShort ? <p className="lead" style={{ color: "var(--ink)" }}>{foreignShort}</p> : null}
          {untranslated ? <p className="small warn">{t("detail.untranslated")}</p> : null}
          <section><h2 className="h-section" style={{ fontSize: "1.4rem", marginBottom: 8 }}>{t("detail.intro")}</h2><p className="lead" style={{ color: "var(--ink)" }}>{tr(p.intro)}</p></section>
          {p.special ? <section><h2 className="h-section" style={{ fontSize: "1.4rem", marginBottom: 8 }}>{t("detail.special")}</h2><p>{tr(p.special)}</p></section> : null}
          {p.experiences.length ? <section><h2 className="h-section" style={{ fontSize: "1.4rem", marginBottom: 8 }}>{t("detail.try")}</h2><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>{p.experiences.map((x) => <li key={x}>{tr(x)}</li>)}</ul></section> : null}
          {p.sections.map((s) => <section key={s.title}><h2 className="h-section" style={{ fontSize: "1.4rem", marginBottom: 8 }}>{tr(s.title)}</h2><p>{tr(s.text)}</p></section>)}
          {p.facts.length ? <section><h2 className="h-section" style={{ fontSize: "1.25rem", marginBottom: 8 }}>{t("detail.facts")}</h2><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 6 }}>{p.facts.map((x) => <li key={x}>{tr(x)}</li>)}</ul></section> : null}
          {p.pick ? <aside className="card" style={{ background: "var(--r3)", borderColor: "var(--r2)" }}><h2 style={{ fontSize: "1.1rem", marginBottom: 6 }}>{t("detail.pick")}</h2><p>{tr(p.pick)}</p></aside> : null}
          {p.notes.length ? <section><h2 className="h-section" style={{ fontSize: "1.25rem", marginBottom: 8 }}>{t("detail.notes")}</h2><ul style={{ margin: 0, paddingLeft: 20, display: "grid", gap: 8 }}>{p.notes.map((x) => <li key={x}>{tr(x)}</li>)}</ul></section> : null}
        </div>

        <aside style={{ display: "grid", gap: 16, position: "relative" }}>
          <div className="card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 10 }}>{t("detail.practical")}</h2>
            <dl style={{ margin: 0, display: "grid", gap: 10, fontSize: ".93rem" }}>
              <div><dt className="muted small">{t("detail.duration")}</dt><dd style={{ margin: 0 }}>{p.durationText ?? `${Math.round(p.durationMin / 15) * 15} ${t("min")}`}{p.durationEst ? ` (${t("estimate")})` : ""}</dd></div>
              <div><dt className="muted small">{t("detail.best")}</dt><dd style={{ margin: 0 }}>{r.best}</dd></div>
              <div><dt className="muted small">{t("detail.transport")}</dt><dd style={{ margin: 0 }}>{r.transport}</dd></div>
              <div><dt className="muted small">{t("detail.ticket")}</dt><dd style={{ margin: 0 }}>{p.ticket ? (p.ticket.amount && p.ticket.amount > 0 ? `${fmtVnd(p.ticket.amount)} — ` : "") + p.ticket.text : t("detail.ticket.unknown")}</dd></div>
              <div><dt className="muted small">{t("detail.hours")}</dt><dd style={{ margin: 0 }}>{p.hours ?? t("detail.hours.unknown")}</dd></div>
              <div><dt className="muted small">{t("detail.walk")}</dt><dd style={{ margin: 0 }}>{t("walk." + p.walk)}</dd></div>
              {suit.length ? <div><dt className="muted small">{t("detail.suit")}</dt><dd style={{ margin: 0 }}>{suit.map((s) => t("int." + s)).join(", ")}</dd></div> : null}
            </dl>
          </div>
          <div className="card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 8 }}>{t("detail.location")}</h2>
            {p.coords ? <p className="small muted">{p.coords.lat.toFixed(5)}, {p.coords.lng.toFixed(5)} · {p.coords.type === "area_reference" ? t("detail.coords.area") : t("detail.coords.verified")}</p> : <p className="small warn">{t("detail.coords.none")}</p>}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
              <a className="btn btn-sm" href={mapsPlaceUrl(idx)} target="_blank" rel="noopener noreferrer">{t("detail.gmaps")}</a>
              {p.coords ? <Link className="btn btn-ghost btn-sm" href={`/ban-do/?p=${p.id}`}>{t("detail.onmap")}</Link> : null}
            </div>
          </div>
          <div className="card">
            <h2 style={{ fontSize: "1.1rem", marginBottom: 8 }}>{t("detail.journal")}</h2>
            {visited ? (
              <div style={{ display: "grid", gap: 8 }}>
                <label className="lbl" htmlFor="vd">{t("journal.date")}</label>
                <input id="vd" className="field" type="date" value={visited.date} onChange={(e) => journalApi.set((j) => ({ ...j, visited: { ...j.visited, [p.id]: { ...visited, date: e.target.value } } }))} />
                <label className="lbl" htmlFor="vn">{t("journal.note")}</label>
                <textarea id="vn" className="field" value={visited.note} maxLength={800} onChange={(e) => journalApi.set((j) => ({ ...j, visited: { ...j.visited, [p.id]: { ...visited, note: e.target.value } } }))} />
                <button className="btn btn-ghost btn-sm" onClick={() => journalApi.set((j) => { const v = { ...j.visited }; delete v[p.id]; return { ...j, visited: v }; })}>{t("journal.unmark")}</button>
              </div>
            ) : <button className="btn btn-ghost btn-sm" onClick={() => { journalApi.set((j) => ({ ...j, visited: { ...j.visited, [p.id]: { date: new Date().toISOString().slice(0, 10), note: "" } } })); toast(t("toast.journal.add")); }}>{t("journal.mark")}</button>}
          </div>
        </aside>
      </div>

      {near.length ? (
        <section style={{ marginTop: 40 }}><h2 className="h-section" style={{ fontSize: "1.4rem", marginBottom: 6 }}>{t("detail.combine")}</h2><p className="small muted" style={{ marginBottom: 14 }}>{t("detail.combine.note")}</p>
          <div className="grid-cards">{near.map(({ x, km }) => <PlaceCard key={x.id} p={x} compact sub={km !== null ? <span className="small muted">{t("detail.straight", { km: Math.max(1, Math.round(km)) })}</span> : null} />)}</div>
        </section>
      ) : null}

      <section id="nguon" style={{ marginTop: 40 }} className="card">
        <h2 style={{ fontSize: "1.1rem", marginBottom: 8 }}>{t("detail.sources")}</h2>
        {p.editorial ? <p className="small warn" style={{ marginBottom: 10 }}>{t("detail.editorial")}</p> : <p className="small muted" style={{ marginBottom: 10 }}>{t("detail.legacy")}</p>}
        {p.sources.length ? <ul className="small" style={{ paddingLeft: 18, margin: 0, display: "grid", gap: 4 }}>{p.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{s.publisher ? <span className="muted"> — {s.publisher}</span> : null}</li>)}</ul> : <p className="small muted">{t("detail.sources.none")}</p>}
        {im ? <p className="small muted" style={{ marginTop: 10 }}>{t("credit.photo")}: {im.author || "—"} · {im.licenseUrl ? <a href={im.licenseUrl} target="_blank" rel="noopener noreferrer">{im.license}</a> : im.license} · {im.modification}{im.viaArticle ? ` · ${t("credit.article")}` : ""}</p> : null}
        <p className="small" style={{ marginTop: 12 }}><Link href={`/lien-he/?type=fix&place=${p.id}`}>{t("detail.report")}</Link></p>
      </section>
    </article>
  );
}
export default function PlaceDetail({ place }: { place: Place }) {
  return <Suspense fallback={<div className="wrap section"><div className="skeleton" style={{ height: 400, borderRadius: 16 }} /></div>}><Body p={place} /></Suspense>;
}
