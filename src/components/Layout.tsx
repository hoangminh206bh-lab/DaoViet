import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigationType } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { useLang, useT } from "@/lib/i18n";
import { LANGS, PLACES, REGIONS, type Lang } from "@/lib/data";
import { basketStore, favStore, importToPlan, langStore, planStore, plannedIds } from "@/lib/store";
import { Icon } from "./ui";

function ScrollManager() {
  const loc = useLocation();
  const type = useNavigationType();
  const pos = useRef<Record<string, number>>(JSON.parse(sessionStorage.getItem("dv.scroll") || "{}"));
  const key = loc.key + loc.pathname;
  useEffect(() => { if ("scrollRestoration" in history) history.scrollRestoration = "manual"; }, []);
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        pos.current[key] = window.scrollY;
        try { sessionStorage.setItem("dv.scroll", JSON.stringify(pos.current)); } catch { /* ignore */ }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [key]);
  useEffect(() => {
    // Chỉ khôi phục khi quay lại (POP); đổi tham số trong cùng trang thì giữ nguyên.
    const target = type === "POP" ? pos.current[key] ?? 0 : 0;
    if (loc.hash && !loc.hash.startsWith("#/")) return;
    window.scrollTo(0, target === 0 ? 0 : target);
    if (target > 0) {
      let tries = 0;
      const tick = () => {
        if (Math.abs(window.scrollY - target) < 4 || tries++ > 40) return;
        window.scrollTo(0, target);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname]);
  return null;
}

function Header() {
  const t = useT();
  const lang = useLang();
  const loc = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const basket = basketStore.use();
  const plan = planStore.use();
  const favs = favStore.use();
  const overlay = loc.pathname === "/" || loc.pathname.startsWith("/vung/");
  const planned = plannedIds(plan).size;
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); }, [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open]);
  const light = overlay && !scrolled && !open;
  const links = [
    { to: "/dia-danh", label: t("nav.explore") },
    { to: "/ban-do", label: t("nav.map") },
    { to: "/chuyen-di", label: t("nav.trip"), badge: basket.length + planned },
    { to: "/yeu-thich", label: t("nav.fav"), badge: favs.length },
    { to: "/nhat-ky", label: t("nav.journal") },
  ];
  const cls = ({ isActive }: { isActive: boolean }) => `relative inline-flex min-h-11 items-center gap-1.5 text-sm tracking-wide transition-opacity hover:opacity-100 ${isActive ? "opacity-100 after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:bg-current" : "opacity-75"}`;
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${light ? "text-white" : "text-ink"} ${scrolled || !overlay || open ? "bg-paper/95 backdrop-blur-sm border-b border-line" : "bg-gradient-to-b from-black/40 to-transparent"}`}>
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3 px-4 sm:px-8">
          <Link to="/" className="font-display flex min-h-11 items-center text-xl font-semibold tracking-tight sm:text-2xl" aria-label="Dạo Việt">
            Dạo Việt<span className="ml-1 text-seal" aria-hidden="true">.</span>
          </Link>
          <nav aria-label={t("nav.main")} className="hidden items-center gap-6 lg:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={cls}>
                {l.label}
                {!!l.badge && <span className="rounded-full bg-seal px-1.5 text-[11px] leading-5 text-white">{l.badge}</span>}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <label className="sr-only" htmlFor="lang-sel">{t("nav.lang")}</label>
            <select id="lang-sel" value={lang} onChange={(e) => langStore.set(e.target.value as Lang)}
              className={`min-h-11 cursor-pointer rounded-full border bg-transparent px-3 text-sm ${light ? "border-white/50" : "border-line"}`}>
              {LANGS.map((l) => <option key={l.id} value={l.id} className="text-ink">{l.native}</option>)}
            </select>
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center lg:hidden" aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? t("nav.close") : t("nav.menu")} onClick={() => setOpen((o) => !o)}>
              <Icon name={open ? "close" : "menu"} size={24} />
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div id="mobile-nav" role="dialog" aria-modal="true" aria-label={t("nav.menu")} className="fixed inset-0 z-40 overflow-y-auto bg-paper px-6 pb-10 pt-24 text-ink lg:hidden">
          <nav className="flex flex-col">
            {[{ to: "/", label: t("nav.home") }, ...links, { to: "/gop-y", label: t("nav.feedback") }, { to: "/ghi-cong", label: t("nav.credits") }].map((l, i) => (
              <NavLink key={l.to} to={l.to} className="font-display flex min-h-14 items-baseline justify-between border-b border-line py-3 text-3xl">
                <span><span className="mr-3 font-sans text-xs text-mute">{String(i + 1).padStart(2, "0")}</span>{l.label}</span>
                {"badge" in l && !!l.badge && <span className="rounded-full bg-seal px-2 font-sans text-xs text-white">{l.badge}</span>}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </>
  );
}

function Footer() {
  const t = useT();
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="mx-auto grid max-w-[1500px] gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-3xl">Dạo Việt<span className="text-seal">.</span></p>
          <p className="mt-2 max-w-md text-paper/70">{t("foot.tag")}</p>
          <p className="mt-6 text-sm text-paper/60">{t("foot.stats", { p: PLACES.length, r: REGIONS.length })}</p>
        </div>
        <nav aria-label={t("foot.nav")} className="flex flex-col gap-1 text-sm">
          {[["/dia-danh", t("nav.explore")], ["/ban-do", t("nav.map")], ["/chuyen-di", t("nav.trip")], ["/yeu-thich", t("nav.fav")], ["/nhat-ky", t("nav.journal")]].map(([to, l]) => (
            <Link key={to} to={to} className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">{l}</Link>
          ))}
        </nav>
        <nav aria-label={t("foot.about")} className="flex flex-col gap-1 text-sm">
          <a href="./lienhe.html" className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">{t("nav.contact")}</a>
          <a href="./hanh-trinh-ven-bien.html" className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">{t("nav.coastal")}</a>
          <a href="./international.html" className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">{t("nav.intl")}</a>
          <Link to="/gop-y" className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">{t("nav.feedback")}</Link>
          <Link to="/ghi-cong" className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">{t("nav.credits")}</Link>
          <a href="https://github.com/hoangminh206bh-lab/DaoViet" target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center text-paper/80 hover:text-white">GitHub ↗</a>
        </nav>
      </div>
      <div className="border-t border-white/10 px-5 py-5 text-xs text-paper/55 sm:px-8">
        <div className="mx-auto flex max-w-[1500px] flex-col justify-between gap-2 sm:flex-row">
          <span>© Dạo Việt — Hoàng Văn Minh. {t("foot.preview")}</span>
          <span>{t("foot.photos")}</span>
        </div>
      </div>
    </footer>
  );
}

function SelectionDock() {
  const t = useT();
  const loc = useLocation();
  const basket = basketStore.use();
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!msg) return;
    const timer = window.setTimeout(() => setMsg(""), 4200);
    return () => window.clearTimeout(timer);
  }, [msg]);
  const hidden = loc.pathname === "/dia-danh" || loc.pathname.startsWith("/chuyen-di") || loc.pathname.startsWith("/vung/");
  if (hidden || (!basket.length && !msg)) return null;
  const doImport = () => {
    const r = importToPlan(basket);
    setMsg(t("dock.done", { a: r.added, s: r.skipped }));
  };
  return (
    <aside
      aria-label={t("dock.label")}
      className="no-print fixed bottom-4 left-1/2 z-40 flex w-[min(calc(100%-1.5rem),540px)] -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-full border border-white/15 bg-ink/95 px-4 py-2 text-paper shadow-2xl backdrop-blur-md"
    >
      <p aria-live="polite" className="text-sm font-medium">
        {msg ? <span className="text-[#ffcfbc]">{msg}</span> : t("dock.count", { n: basket.length })}
      </p>
      <div className="flex items-center gap-2">
        <Link to="/chuyen-di" className="inline-flex min-h-9 items-center rounded-full border border-white/30 px-3 text-xs font-medium text-paper transition-colors hover:bg-white hover:text-ink">
          {t("dock.view")}
        </Link>
        {basket.length > 0 && (
          <button type="button" onClick={doImport} className="inline-flex min-h-9 items-center rounded-full bg-seal px-3.5 text-xs font-medium text-white transition-colors hover:bg-seal-2">
            {t("dock.import")}
          </button>
        )}
      </div>
    </aside>
  );
}

export default function Layout() {
  const lang = useLang();
  const t = useT();
  useEffect(() => { document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang; }, [lang]);
  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="sr-only z-[60] bg-white p-3 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">{t("nav.skip")}</a>
      <ScrollManager />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none"><Outlet /></main>
      <SelectionDock />
      <Footer />
    </MotionConfig>
  );
}
