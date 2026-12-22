"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FEATURED_IDS, HIDDEN_IDS, MACROS, REGIONS, pickIds, placesOfRegion, regionHeroUrl, regionById, thumb, type Region } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useRecent, setProfile, EMPTY_PROFILE } from "@/lib/store";
import { INTERESTS } from "@/lib/data";
import { SearchBox } from "./Shell";
import { Icon, Img, PlaceCard, useMounted } from "./ui";
import { Surprise, TodayPicker } from "./Today";
import { useRouter } from "next/navigation";

const HERO_IDS = ["ha-giang", "da-lat", "hoi-an", "ha-long", "ninh-binh", "phu-quoc", "hue", "vung-tau"];

export function RegionCard({ r, big }: { r: Region; big?: boolean }) {
  const { rName, rTag } = useI18n();
  const url = regionHeroUrl(r);
  return (
    <Link href={`/vung-dat/${r.id}/`} className="rcard" style={big ? { width: "100%", aspectRatio: "16/10" } : undefined}>
      {url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.hero ? thumb(r.hero) : url} alt="" loading="lazy" decoding="async" /> : <div className="noimg" style={{ background: r.theme[0], height: "100%" }} />}
      <div className="t"><h3>{rName(r)}</h3><p>{rTag(r)}</p></div>
    </Link>
  );
}

function Hero() {
  const { t, rName, rTag } = useI18n();
  const slides = HERO_IDS.map((id) => REGIONS.find((r) => r.id === id)!).filter((r) => r && r.hero);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const touch = useRef(0);
  useEffect(() => { setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  const go = useCallback((n: number) => setI((x) => (x + n + slides.length) % slides.length), [slides.length]);
  useEffect(() => {
    if (paused || reduced) return;
    const id = setInterval(() => { if (!document.hidden) go(1); }, 7500);
    return () => clearInterval(id);
  }, [paused, reduced, go]);
  const cur = slides[i];
  return (
    <section className="hero" aria-roledescription="carousel" aria-label={t("home.hero.label")} tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") { setPaused(true); go(1); } if (e.key === "ArrowLeft") { setPaused(true); go(-1); } }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 50) { setPaused(true); go(d < 0 ? 1 : -1); } }}>
      {slides.map((r, k) => (
        <div key={r.id} className={`slide ${k === i ? "on" : ""}`} aria-hidden={k !== i} style={{ ["--kx" as string]: k % 2 ? "1.5%" : "-1.5%" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {Math.abs(k - i) <= 1 || (i === 0 && k === slides.length - 1) || (i === slides.length - 1 && k === 0) ? <img src={regionHeroUrl(r)!} alt="" loading={k === 0 ? "eager" : "lazy"} fetchPriority={k === 0 ? "high" : "auto"} decoding="async" /> : null}
        </div>
      ))}
      <div className="content">
        <p className="eyebrow" style={{ color: "#e9c27a" }}>{t("home.eyebrow")}</p>
        <h1 className="h-display" style={{ maxWidth: 760, textShadow: "0 2px 30px rgba(0,0,0,.4)" }}>{t("brand.slogan")}</h1>
        <p className="lead" style={{ color: "rgba(255,255,255,.9)", margin: "14px 0 22px" }}>{t("home.lead")}</p>
        <div style={{ maxWidth: 620 }}><SearchBox hero /></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
          <Link className="btn btn-accent" href="/kham-pha">{t("home.cta.explore")}</Link>
          <Link className="btn btn-light" href={`/hanh-trinh/${cur.id}/`}>{t("home.cta.journey", { r: rName(cur) })}</Link>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
          <div aria-live={paused ? "polite" : "off"} style={{ minWidth: 0, flex: "1 1 240px" }}>
            <Link href={`/vung-dat/${cur.id}/`} style={{ textDecoration: "none" }}><strong style={{ fontFamily: "var(--serif)", fontSize: "1.3rem" }}>{rName(cur)}</strong></Link>
            <p className="small" style={{ opacity: .85 }}>{rTag(cur)}</p>
          </div>
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <button className="icon-btn dark" aria-label={t("home.prev")} onClick={() => { setPaused(true); go(-1); }}><Icon n="left" /></button>
            <div role="tablist" aria-label={t("home.hero.label")} style={{ display: "flex", gap: 4 }}>
              {slides.map((r, k) => <button key={r.id} role="tab" aria-selected={k === i} aria-label={rName(r)} onClick={() => { setPaused(true); setI(k); }} style={{ width: 28, height: 44, background: "none", border: 0, padding: 0 }}><span style={{ display: "block", height: 4, margin: "20px 0", borderRadius: 2, background: k === i ? "var(--r2)" : "rgba(255,255,255,.45)" }} /></button>)}
            </div>
            <button className="icon-btn dark" aria-label={t("home.next")} onClick={() => { setPaused(true); go(1); }}><Icon n="right" /></button>
            <button className="icon-btn dark" aria-label={paused ? t("home.play") : t("home.pause")} aria-pressed={paused} onClick={() => setPaused((p) => !p)}><Icon n={paused ? "play" : "pause"} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomeClient() {
  const { t, rName } = useI18n();
  const router = useRouter();
  const mounted = useMounted();
  const recent = useRecent();
  const month = mounted ? new Date().getMonth() + 1 : 0;
  const seasonRegions = month ? REGIONS.filter((r) => r.bestM.includes(month)).slice(0, 6) : [];
  const featured = pickIds(FEATURED_IDS, 6);
  const hidden = pickIds(HIDDEN_IDS, 4);
  const recentP = recent.places.slice(0, 6).map((id) => ({ id })).map((x) => x.id);
  return (
    <>
      <Hero />
      <section className="section wrap">
        <p className="eyebrow">{t("home.regions.eyebrow")}</p>
        <h2 className="h-section" style={{ marginBottom: 6 }}>{t("home.regions.title")}</h2>
        <p className="lead" style={{ marginBottom: 22 }}>{t("home.regions.lead")}</p>
        {MACROS.map((m) => (
          <div key={m.id} style={{ marginBottom: 26 }}>
            <h3 style={{ fontSize: "1.15rem", marginBottom: 10 }}>{t(m.key)}</h3>
            <div className="hscroll">{REGIONS.filter((r) => r.macro === m.id && r.hero).map((r) => <RegionCard key={r.id} r={r} />)}</div>
          </div>
        ))}
        <Link className="btn btn-ghost" href="/vung-dat">{t("home.regions.all")}</Link>
      </section>

      <section style={{ background: "var(--ivory)" }} className="section">
        <div className="wrap">
          <p className="eyebrow">{t("home.featured.eyebrow")}</p>
          <h2 className="h-section" style={{ marginBottom: 20 }}>{t("home.featured.title")}</h2>
          <div className="mosaic">{featured.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
        </div>
      </section>

      <section className="section wrap">
        <p className="eyebrow">{t("home.interest.eyebrow")}</p>
        <h2 className="h-section" style={{ marginBottom: 16 }}>{t("home.interest.title")}</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 26 }}>
          {INTERESTS.filter((x) => x.core).map((x) => <Link key={x.id} className="chip" href={`/kham-pha/?i=${x.id}`} onClick={() => setProfile((p) => (p.interests.length ? p : { ...EMPTY_PROFILE }))}>{t(x.key)}</Link>)}
        </div>
        <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))" }}><TodayPicker /><Surprise /></div>
      </section>

      {seasonRegions.length ? (
        <section style={{ background: "var(--r3)" }} className="section">
          <div className="wrap">
            <p className="eyebrow">{t("home.season.eyebrow")}</p>
            <h2 className="h-section" style={{ marginBottom: 6 }}>{t("home.season.title", { m: month })}</h2>
            <p className="lead" style={{ marginBottom: 20 }}>{t("home.season.lead")}</p>
            <div className="hscroll">{seasonRegions.map((r) => r.hero ? <RegionCard key={r.id} r={r} /> : null)}</div>
            <Link className="btn btn-ghost" href="/theo-mua" style={{ marginTop: 10 }}>{t("home.season.more")}</Link>
          </div>
        </section>
      ) : null}

      <section className="section wrap">
        <p className="eyebrow">{t("home.short.eyebrow")}</p>
        <h2 className="h-section" style={{ marginBottom: 16 }}>{t("home.short.title")}</h2>
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,230px),1fr))" }}>
          {(["half", "one", "weekend"] as const).map((k) => <Link key={k} href={`/bo-suu-tap/?trip=${k}#chuyen-ngan`} className="card" style={{ textDecoration: "none" }}><h3 style={{ fontSize: "1.2rem" }}>{t("trip." + k)}</h3><p className="small muted" style={{ marginTop: 6 }}>{t("trip." + k + ".d")}</p></Link>)}
        </div>
      </section>

      {hidden.length ? (
        <section className="section wrap" style={{ paddingTop: 0 }}>
          <p className="eyebrow">{t("home.hidden.eyebrow")}</p>
          <h2 className="h-section" style={{ marginBottom: 16 }}>{t("home.hidden.title")}</h2>
          <div className="grid-cards">{hidden.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
        </section>
      ) : null}

      {recentP.length ? (
        <section className="section wrap" style={{ paddingTop: 0 }}>
          <h2 className="h-section" style={{ marginBottom: 16 }}>{t("home.recent.title")}</h2>
          <div className="hscroll">{recent.places.slice(0, 8).map((id) => { const p = pickIds([id], 1)[0]; return p ? <div key={id} style={{ width: 240 }}><PlaceCard p={p} compact /></div> : null; })}</div>
          {recent.regions.length ? <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>{recent.regions.slice(0, 5).map((id) => { const r = regionById(id); return r ? <Link key={id} className="chip" href={`/vung-dat/${id}/`}>{rName(r)}</Link> : null; })}</div> : null}
        </section>
      ) : null}

      <section className="section" style={{ background: "var(--forest)", color: "#fff" }}>
        <div className="wrap" style={{ textAlign: "center" }}>
          <h2 className="h-section">{t("home.plan.title")}</h2>
          <p className="lead" style={{ margin: "10px auto 22px", color: "rgba(255,255,255,.85)" }}>{t("home.plan.lead")}</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link className="btn btn-accent" href="/lich-trinh">{t("home.plan.cta")}</Link>
            <button className="btn btn-light" onClick={() => router.push("/goi-y")}>{t("home.plan.suggest")}</button>
          </div>
        </div>
      </section>
    </>
  );
}
export { placesOfRegion };
