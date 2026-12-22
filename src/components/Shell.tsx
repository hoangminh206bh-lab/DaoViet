"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { I18nProvider, LANGS, useI18n } from "@/lib/i18n";
import { TOTALS, REGIONS, regionById, thumb } from "@/lib/data";
import { useFav, useSel, useStorageOk } from "@/lib/store";
import { search, INTENTS } from "@/lib/search";
import { COLLECTIONS } from "@/lib/collections";
import { Icon, Img, PlaceCard, Sheet, Toaster, Empty } from "./ui";
import type { Lang } from "@/lib/data";

const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);

function LangSelect({ id }: { id?: string }) {
  const { lang, setLang, t } = useI18n();
  return (
    <select id={id} className="field" style={{ minHeight: 40, padding: "4px 10px", width: "auto", background: "var(--ivory)", color: "var(--ink)" }} aria-label={t("nav.lang")} value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
      {LANGS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
    </select>
  );
}

export function SearchBox({ hero, autoFocus, onDone }: { hero?: boolean; autoFocus?: boolean; onDone?: () => void }) {
  const { t, pName, rName, lang } = useI18n();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [act, setAct] = useState(-1);
  const box = useRef<HTMLDivElement>(null);
  const res = useMemo(() => (q.trim().length >= 1 ? search(q) : null), [q]);
  const rows = useMemo(() => {
    if (!res) return [];
    return [
      ...res.regions.slice(0, 4).map((x) => ({ k: "r:" + x.r.id, href: `/vung-dat/${x.r.id}/`, title: rName(x.r), sub: t("search.region"), img: x.r.hero ? thumb(x.r.hero) : null })),
      ...res.places.slice(0, 6).map((x) => ({ k: "p:" + x.p.id, href: `/dia-danh/${x.p.id}/`, title: pName(x.p), sub: `${t("search.place")} · ${rName(regionById(x.p.r)!)}`, img: x.p.img ? thumb(x.p.id) : null })),
      ...res.collections.slice(0, 2).map((c) => ({ k: "c:" + c.id, href: `/bo-suu-tap/#${c.id}`, title: lang === "vi" ? c.vi : c.en, sub: t("search.collection"), img: null as string | null })),
    ];
  }, [res, t, pName, rName, lang]);
  useEffect(() => { const h = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); }; document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h); }, []);
  const go = (href: string) => { setOpen(false); setQ(""); router.push(href); onDone?.(); };
  return (
    <div className="searchbox" ref={box} role="search" style={{ width: "100%" }}>
      <span className="ico"><Icon n="search" /></span>
      <input type="search" value={q} autoFocus={autoFocus} placeholder={t("search.placeholder")} aria-label={t("search.label")} aria-expanded={open} aria-controls="sg" autoComplete="off" enterKeyHint="search"
        style={hero ? undefined : { boxShadow: "none", border: "1px solid var(--line)", background: "#fff" }}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setAct(-1); }} onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") { e.preventDefault(); setAct((a) => Math.min(rows.length - 1, a + 1)); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setAct((a) => Math.max(-1, a - 1)); }
          else if (e.key === "Escape") setOpen(false);
          else if (e.key === "Enter") { e.preventDefault(); if (act >= 0 && rows[act]) go(rows[act].href); else if (q.trim()) go(`/tim-kiem/?q=${encodeURIComponent(q.trim())}`); }
        }} />
      {open && res ? (
        <div className="suggest" id="sg" role="listbox">
          {rows.length === 0 ? <p className="small muted" style={{ padding: 12 }}>{t("search.none.short")}</p> : null}
          {rows.map((r, i) => (
            <Link key={r.k} href={r.href} role="option" aria-selected={i === act} onClick={() => { setOpen(false); setQ(""); onDone?.(); }}>
              <span className="th">{r.img ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={r.img} alt="" /> : null}</span>
              <span style={{ minWidth: 0 }}><strong style={{ display: "block", lineHeight: 1.3 }}>{r.title}</strong><span className="small muted">{r.sub}</span></span>
            </Link>
          ))}
          {res.intents.length ? <><div className="grp">{t("search.intent")}</div>{res.intents.slice(0, 3).map((it) => <Link key={it.id} href={`/tim-kiem/?q=${encodeURIComponent(q.trim())}`} onClick={() => { setOpen(false); onDone?.(); }}><span>{t(it.key)}</span></Link>)}</> : null}
          <Link href={`/tim-kiem/?q=${encodeURIComponent(q.trim())}`} onClick={() => { setOpen(false); onDone?.(); }}><strong>{t("search.all")}</strong></Link>
        </div>
      ) : null}
    </div>
  );
}

function Results() {
  const sp = useSearchParams();
  const q = sp.get("q") ?? "";
  const { t, pName, rName, rTag } = useI18n();
  const res = useMemo(() => search(q), [q]);
  const none = !res.regions.length && !res.places.length && !res.collections.length;
  return (
    <div className="wrap section">
      <h1 className="h-section">{t("search.results", { q })}</h1>
      <div style={{ maxWidth: 560, margin: "18px 0 28px" }}><SearchBox /></div>
      {res.fuzzy ? <p className="small muted" style={{ marginBottom: 12 }}>{t("search.fuzzy")}</p> : null}
      {res.regions.length ? <section style={{ marginBottom: 32 }}><h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>{t("search.region")}</h2><div style={{ display: "grid", gap: 12, gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,260px),1fr))" }}>{res.regions.slice(0, 6).map(({ r }) => (<Link key={r.id} href={`/vung-dat/${r.id}/`} className="card" style={{ textDecoration: "none" }}><strong>{rName(r)}</strong><p className="small muted">{rTag(r)}</p></Link>))}</div></section> : null}
      {res.collections.length ? <section style={{ marginBottom: 32 }}><h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>{t("search.collection")}</h2><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{res.collections.map((c) => <Link key={c.id} className="chip" href={`/bo-suu-tap/#${c.id}`}>{c.vi}</Link>)}</div></section> : null}
      {res.places.length ? <section><h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>{t("search.place")} ({res.places.length})</h2><div className="grid-cards">{res.places.slice(0, 48).map(({ p, why }) => <PlaceCard key={p.id} p={p} sub={why.length ? <span className="small muted">{why.map((k) => t(k)).join(" · ")}</span> : null} />)}</div></section> : null}
      {none ? (
        <Empty title={t("search.none")}>
          <p>{t("search.none.hint")}</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", marginTop: 16 }}>
            {REGIONS.slice(0, 8).map((r) => <Link key={r.id} className="chip" href={`/vung-dat/${r.id}/`}>{rName(r)}</Link>)}
            {INTENTS.slice(0, 6).map((i) => <Link key={i.id} className="chip" href={`/tim-kiem/?q=${encodeURIComponent(t(i.key))}`}>{t(i.key)}</Link>)}
            {COLLECTIONS.slice(0, 3).map((c) => <Link key={c.id} className="chip" href={`/bo-suu-tap/#${c.id}`}>{c.vi}</Link>)}
          </div>
        </Empty>
      ) : null}
    </div>
  );
}
export function SearchPage() { return <Suspense fallback={<div className="wrap section skeleton" style={{ height: 300 }} />}><Results /></Suspense>; }

function Header() {
  const { t } = useI18n();
  const path = norm(usePathname() || "/");
  const fav = useFav().ids.length, sel = useSel().ids.length;
  const [menu, setMenu] = useState(false), [find, setFind] = useState(false), [more, setMore] = useState(false);
  const [solid, setSolid] = useState(false);
  const home = path === "/";
  useEffect(() => { const f = () => setSolid(window.scrollY > 40); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  const cur = (h: string) => (path === h || (h !== "/" && path.startsWith(h + "/")) ? "page" : undefined);
  const links: [string, string][] = [["/kham-pha", "nav.explore"], ["/vung-dat", "nav.regions"], ["/goi-y", "nav.suggest"], ["/ban-do", "nav.map"], ["/lich-trinh", "nav.planner"]];
  const extra: [string, string][] = [["/bo-suu-tap", "nav.collections"], ["/theo-mua", "nav.seasons"], ["/so-sanh", "nav.compare"], ["/nhat-ky", "nav.journal"], ["/lien-he", "nav.contact"], ["/nguon", "nav.sources"]];
  const ov = home && !solid;
  return (
    <>
      <a className="skip" href="#main">{t("nav.skip")}</a>
      <header className={`topbar ${home ? "overlay" : ""} ${home && solid ? "solid" : ""}`}>
        <div className="wrap" style={{ display: "flex", alignItems: "center", height: "100%", gap: 6 }}>
          <Link href="/" className="brand" aria-label="Dạo Việt">Dạo Việt<small>{t("brand.slogan")}</small></Link>
          <nav className="desk-only" style={{ display: "flex", alignItems: "center", marginLeft: 18, gap: 2 }} aria-label="main">
            {links.map(([h, k]) => <Link key={h} href={h} className="navlink" aria-current={cur(h)}>{t(k)}</Link>)}
            <div style={{ position: "relative" }}>
              <button className="navlink" style={{ background: "none", border: 0, color: "inherit" }} aria-expanded={more} onClick={() => setMore((m) => !m)}>{t("nav.more")} ▾</button>
              {more ? <div className="card" style={{ position: "absolute", top: "100%", left: 0, minWidth: 190, padding: 8, color: "var(--ink)", zIndex: 90 }} onMouseLeave={() => setMore(false)}>{extra.map(([h, k]) => <Link key={h} href={h} className="navlink" style={{ display: "block" }} onClick={() => setMore(false)}>{t(k)}</Link>)}</div> : null}
            </div>
          </nav>
          <div style={{ flex: 1 }} />
          <button className="icon-btn" style={ov ? { background: "rgba(255,255,255,.16)", color: "#fff", borderColor: "rgba(255,255,255,.4)" } : undefined} aria-label={t("search.label")} onClick={() => setFind(true)}><Icon n="search" /></button>
          <Link href="/yeu-thich" className="icon-btn desk-only" aria-label={t("nav.favorites")} style={{ position: "relative", ...(ov ? { background: "rgba(255,255,255,.16)", color: "#fff", borderColor: "rgba(255,255,255,.4)" } : {}) }}><Icon n="heart" />{fav ? <span className="badge" style={{ position: "absolute", top: -4, right: -4, margin: 0 }}>{fav}</span> : null}</Link>
          <Link href="/da-chon" className="btn btn-sm btn-accent desk-only">{t("nav.selected")}<span className="badge" style={{ background: "#1a1408", color: "#fff" }}>{sel}</span></Link>
          <span className="desk-only"><LangSelect /></span>
          <button className="icon-btn mob-only" aria-label={t("nav.menu")} onClick={() => setMenu(true)} style={ov ? { background: "rgba(255,255,255,.16)", color: "#fff", borderColor: "rgba(255,255,255,.4)" } : undefined}><Icon n="menu" /></button>
        </div>
      </header>
      <nav className="tabbar" aria-label="tabs">
        <Link href="/kham-pha" aria-current={cur("/kham-pha")}><Icon n="compass" /><span>{t("tab.explore")}</span></Link>
        <Link href="/goi-y" aria-current={cur("/goi-y")}><Icon n="sun" /><span>{t("tab.suggest")}</span></Link>
        <Link href="/da-chon" aria-current={cur("/da-chon")}><Icon n="list" /><span>{t("tab.selected")}</span>{sel ? <span className="badge">{sel}</span> : null}</Link>
        <Link href="/lich-trinh" aria-current={cur("/lich-trinh")}><Icon n="cal" /><span>{t("tab.planner")}</span></Link>
        <Link href="/yeu-thich" aria-current={cur("/yeu-thich")}><Icon n="heart" /><span>{t("tab.favorites")}</span>{fav ? <span className="badge">{fav}</span> : null}</Link>
      </nav>
      {find ? <Sheet mode="center" label={t("search.label")} onClose={() => setFind(false)}><div style={{ minHeight: 260 }}><SearchBox autoFocus onDone={() => setFind(false)} /></div></Sheet> : null}
      {menu ? (
        <Sheet label={t("nav.menu")} onClose={() => setMenu(false)}>
          <div style={{ display: "grid", gap: 4 }} onClick={() => setMenu(false)}>
            {[["/vung-dat", "nav.regions"], ["/ban-do", "nav.map"], ...extra].map(([h, k]) => <Link key={h} href={h} className="navlink" style={{ padding: "12px 8px", fontSize: "1.02rem" }}>{t(k)}</Link>)}
          </div>
          <hr className="rule" />
          <label className="lbl" htmlFor="lm">{t("nav.lang")}</label><LangSelect id="lm" />
        </Sheet>
      ) : null}
    </>
  );
}

function Footer() {
  const { t } = useI18n();
  const ok = useStorageOk();
  return (
    <footer style={{ background: "#161a15", color: "#e9e6dc", padding: "48px 0 32px", marginTop: 40 }}>
      <div className="wrap" style={{ display: "grid", gap: 28, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
        <div><div className="brand" style={{ fontSize: "1.5rem" }}>Dạo Việt</div><p style={{ marginTop: 8, fontFamily: "var(--serif)", fontSize: "1.1rem" }}>{t("brand.slogan")}</p><p className="small" style={{ marginTop: 10, opacity: .8 }}>{t("footer.project")}</p></div>
        <div><h3 style={{ fontSize: "1rem", fontFamily: "var(--sans)" }}>{t("footer.links")}</h3><ul style={{ listStyle: "none", padding: 0, margin: "10px 0 0", display: "grid", gap: 6 }}>
          {[["/lien-he", "nav.contact"], ["/lien-he?type=suggest", "footer.feedback"], ["/nguon", "footer.sources"], ["/nguon#anh", "footer.credits"], ["/nhat-ky", "nav.journal"]].map(([h, k]) => <li key={h}><Link href={h} style={{ textDecoration: "none", opacity: .9 }}>{t(k)}</Link></li>)}
        </ul></div>
        <div><h3 style={{ fontSize: "1rem", fontFamily: "var(--sans)" }}>{t("footer.data")}</h3>
          <p className="small" style={{ marginTop: 10, opacity: .85 }}>{t("footer.counts", { r: TOTALS.regions, p: TOTALS.places, i: TOTALS.withImage, c: TOTALS.withCoords })}</p>
          <p className="small" style={{ marginTop: 8, opacity: .85 }}>{t("footer.privacy")}</p>
          {!ok ? <p className="small" style={{ marginTop: 8, color: "#f2c46d" }}>{t("footer.storage.bad")}</p> : null}
        </div>
      </div>
      <div className="wrap small" style={{ marginTop: 28, opacity: .7 }}>© Dạo Việt · Hoàng Văn Minh · {t("footer.preview")}</div>
    </footer>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <I18nProvider>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Toaster />
    </I18nProvider>
  );
}
