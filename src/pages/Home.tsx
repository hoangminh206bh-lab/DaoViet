import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useLang, useT, monthName } from "@/lib/i18n";
import { PLACES, REGIONS, MACROS, INTERESTS, hero, placeName, regionById, regionHero, regionName, regionTagline, type Region } from "@/lib/data";
import { prefStore } from "@/lib/store";
import { topPlaces, topRegions } from "@/lib/reco";
import { usePlace } from "@/lib/hooks";
import { EASE, FavButton, Icon, Img, MaskReveal, Reveal, SelectButton, SplitWords } from "@/components/ui";

const FEATURED = ["ha-giang", "ha-long", "hoi-an", "da-lat", "phan-thiet", "vung-tau", "phu-quoc"];
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));

function Credit({ id, className = "" }: { id: string | null; className?: string }) {
  const t = useT();
  const { data } = usePlace(id);
  const c = data?.image;
  if (!c) return null;
  return (
    <p className={`text-[11px] leading-4 text-white/75 ${className}`}>
      {t("photo")}: {c.author || "—"} · {c.license}{" "}
      {c.sourceUrl && <a href={c.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{t("source")}</a>}
    </p>
  );
}

/* ---------- HERO ---------- */
function Hero() {
  const t = useT();
  const lang = useLang();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "22%"]);
  const imgS = useTransform(scrollYProgress, [0, 1], [1.08, reduce ? 1.08 : 1.28]);
  const ghostX = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-28%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-30%"]);
  const textO = useTransform(scrollYProgress, [0, 0.7], [1, reduce ? 1 : 0]);
  const r = regionById("ha-giang")!;
  return (
    <section ref={ref} className="relative h-screen-s min-h-[560px] overflow-hidden bg-[#1d2a26] text-white on-dark" aria-label="Dạo Việt">
      <motion.div style={{ y: imgY, scale: imgS }} className="absolute inset-0">
        <Img src={hero("deo-ma-pi-leng")} alt={t("home.hero.alt")} className="h-full w-full" eager tint="#2e3b36" pos="50% 60%" />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/35" />
      <motion.div style={{ x: ghostX }} aria-hidden="true" className="font-display pointer-events-none absolute -bottom-[2vw] left-[4vw] whitespace-nowrap text-[26vw] font-light italic leading-none text-white/[0.09] sm:text-[20vw]">
        {lang === "vi" ? "chậm · kỹ · chậm · kỹ" : "slow · close · slow"}
      </motion.div>
      <motion.div style={{ y: textY, opacity: textO }} className="relative z-10 flex h-full flex-col justify-end px-5 pb-24 sm:px-10 sm:pb-20">
        <motion.p initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1.2 }} className="eyebrow mb-4 text-white/85">
          {t("home.kicker")}
        </motion.p>
        <SplitWords text={t("home.title")} animateOnMount delay={0.35} className="font-display max-w-[14ch] text-[clamp(3.2rem,11.5vw,10.5rem)] font-light leading-[.92] tracking-tight" />
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1, duration: 1, ease: EASE }} className="mt-7 flex max-w-5xl flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <p className="max-w-md text-base text-white/90 sm:text-lg pretty">{t("home.lead")}</p>
          <div className="flex flex-wrap gap-3">
            <Link to={`/vung/${r.id}`} className="btn btn-light">{t("home.cta.start")} <Icon name="arrow" size={16} /></Link>
            <Link to="/dia-danh" className="btn btn-light">{t("nav.explore")}</Link>
          </div>
        </motion.div>
        <div className="mt-8 flex items-end justify-between gap-4">
          <p className="text-[11px] leading-4 text-white/75">Mã Pí Lèng · {regionName(r, lang)} · 23.0°N<br /><Credit id="deo-ma-pi-leng" /></p>
          <span aria-hidden="true" className="hidden h-12 w-px overflow-hidden bg-white/25 sm:block"><span className="cue block h-full w-full bg-white" /></span>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- Lời dẫn: chữ sáng dần theo cuộn ---------- */
function Word({ w, i, n, p }: { w: string; i: number; n: number; p: MotionValue<number> }) {
  const o = useTransform(p, [i / n, (i + 2) / n], [0.16, 1]);
  return <motion.span style={{ opacity: o }} className="inline-block">{w}&nbsp;</motion.span>;
}
function Prologue() {
  const t = useT();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const words = t("home.prologue").split(" ");
  return (
    <section className="mx-auto max-w-6xl px-5 py-28 sm:px-8 sm:py-44">
      <p className="eyebrow mb-8 text-seal">{t("home.prologue.k")}</p>
      <div ref={ref}>
        <p className="font-display text-[clamp(1.9rem,4.8vw,4rem)] font-light leading-[1.15] balance" aria-label={t("home.prologue")}>
          {reduce ? t("home.prologue") : words.map((w, i) => <Word key={i} w={w} i={i} n={words.length} p={scrollYProgress} />)}
        </p>
      </div>
    </section>
  );
}

/* ---------- Hành trình xuyên Việt (sticky, mask, parallax) ---------- */
function clipFor(m: Region["motion"], t: number) {
  const e = 1 - t;
  if (m === "rise") return `inset(${e * 100}% 0 0 0)`;
  if (m === "slide") return `inset(0 0 0 ${e * 100}%)`;
  if (m === "zoom") return `circle(${t * 80}% at 50% 58%)`;
  return `inset(0 ${e * 100}% 0 0)`;
}
function Layer({ i, n, r, p }: { i: number; n: number; r: Region; p: MotionValue<number> }) {
  const clip = useTransform(p, (v) => (i === 0 ? "inset(0 0 0 0)" : clipFor(r.motion, clamp((v * n - (i - 0.45)) / 0.55))));
  const scale = useTransform(p, [Math.max(0, (i - 0.5) / n), (i + 1) / n], [1.2, 1.02]);
  const y = useTransform(p, [(i - 0.5) / n, (i + 1) / n], ["4%", "-4%"]);
  return (
    <motion.div className="absolute inset-0" style={{ clipPath: clip, zIndex: i }}>
      <motion.div className="absolute inset-0" style={{ scale, y }}>
        <Img src={regionHero(r)} alt="" className="h-full w-full" eager tint={r.theme[0]} />
      </motion.div>
    </motion.div>
  );
}
const textVariants = {
  drift: { initial: { opacity: 0, x: -40 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: 40 } },
  rise: { initial: { opacity: 0, y: 60 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -60 } },
  zoom: { initial: { opacity: 0, scale: 0.9 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 1.08 } },
  slide: { initial: { opacity: 0, x: 80 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -80 } },
};
function Journey() {
  const t = useT();
  const lang = useLang();
  const reduce = useReducedMotion();
  const regs = useMemo(() => FEATURED.map((id) => regionById(id)!).filter(Boolean), []);
  const n = regs.length;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActive(clamp(Math.floor(v * n + 0.02), 0, n - 1)));
  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.08) / n) * (el.offsetHeight - window.innerHeight), behavior: reduce ? "auto" : "smooth" });
  };
  if (reduce) {
    return (
      <section aria-label={t("home.journey.k")} className="bg-ink text-white">
        {regs.map((r) => (
          <div key={r.id} className="relative min-h-[80svh]" style={{ background: r.theme[0] }}>
            <Img src={regionHero(r)} alt="" className="absolute inset-0 h-full w-full" tint={r.theme[0]} />
            <div className="absolute inset-0 bg-black/35" />
            <div className="relative flex min-h-[80svh] flex-col justify-end p-6 sm:p-12">
              <h2 className="font-display text-6xl">{regionName(r, lang)}</h2>
              <p className="mt-2 max-w-lg text-white/90">{regionTagline(r, lang)}</p>
              <Link to={`/vung/${r.id}`} className="btn btn-light mt-5 self-start">{t("home.journey.enter")}</Link>
            </div>
          </div>
        ))}
      </section>
    );
  }
  const cur = regs[active];
  const lat = cur.center[0];
  const hp = cur.hero;
  return (
    <section ref={ref} aria-label={t("home.journey.k")} style={{ height: `${n * 135}svh`, background: cur.theme[0], transition: "background-color .8s" }} className="relative text-white on-dark">
      <div className="sticky top-0 h-screen-s min-h-[520px] overflow-hidden">
        {regs.map((r, i) => <Layer key={r.id} i={i} n={n} r={r} p={scrollYProgress} />)}
        <div className="absolute inset-0 z-[20] bg-gradient-to-t from-black/75 via-black/5 to-black/40" />
        <div className="absolute inset-x-0 top-20 z-[30] flex items-start justify-between px-5 sm:px-10">
          <p className="eyebrow text-white/90">{t("home.journey.k")}</p>
          <p className="font-display text-right text-sm tabular-nums text-white/85">
            <span className="text-2xl">{String(active + 1).padStart(2, "0")}</span> / {String(n).padStart(2, "0")}
            <span className="ml-3 hidden sm:inline">{lat.toFixed(1)}°N</span>
          </p>
        </div>
        <ol className="absolute right-3 top-1/2 z-[30] hidden -translate-y-1/2 flex-col gap-1 sm:right-6 sm:flex" aria-label={t("home.journey.k")}>
          {regs.map((r, i) => (
            <li key={r.id}>
              <button type="button" onClick={() => go(i)} aria-label={regionName(r, lang)} aria-current={i === active} className="group flex min-h-9 items-center justify-end gap-3 text-xs">
                <span className={`transition-opacity ${i === active ? "opacity-100" : "opacity-0 group-hover:opacity-80 group-focus-visible:opacity-80"}`}>{regionName(r, lang)}</span>
                <span className={`block h-px bg-white transition-all ${i === active ? "w-10" : "w-4 opacity-60"}`} />
              </button>
            </li>
          ))}
        </ol>
        <div className="absolute inset-x-0 bottom-0 z-[30] px-5 pb-10 sm:px-10 sm:pb-12">
          <AnimatePresence mode="wait">
            <motion.div key={cur.id} variants={textVariants[cur.motion]} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.7, ease: EASE }}>
              <p className="eyebrow mb-2 text-white/85">{t("macro." + cur.macro)}</p>
              <h2 className="font-display text-[clamp(3.4rem,13vw,11rem)] font-light leading-[.9] tracking-tight">{regionName(cur, lang)}</h2>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <p className="max-w-lg text-base text-white/90 sm:text-lg pretty">{regionTagline(cur, lang)}</p>
                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <Link to={`/vung/${cur.id}`} className="btn btn-light">{t("home.journey.enter")} <Icon name="arrow" size={16} /></Link>
                  <Credit id={hp} className="sm:text-right" />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* ---------- La bàn cá nhân hóa ---------- */
function Compass() {
  const t = useT();
  const lang = useLang();
  const prefs = prefStore.use();
  const [more, setMore] = useState(false);
  const set = (patch: Partial<typeof prefs>) => prefStore.set({ ...prefs, ...patch, touched: true });
  const regs = useMemo(() => topRegions(prefs, 3), [prefs]);
  const places = useMemo(() => topPlaces(prefs, regs.map((x) => x.r.id), 6), [prefs, regs]);
  const shown = more ? INTERESTS : INTERESTS.slice(0, 8);
  return (
    <section className="bg-paper-2 py-24 sm:py-32" aria-labelledby="compass-h">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <Reveal><p className="eyebrow text-seal">{t("home.compass.k")}</p></Reveal>
        <SplitWords as="h2" text={t("home.compass.title")} className="font-display mt-3 max-w-3xl text-[clamp(2.2rem,5.5vw,4.4rem)] font-light leading-[1.02] balance" />
        <div id="compass-h" className="sr-only">{t("home.compass.title")}</div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block">
            <span className="eyebrow text-mute">{t("pref.month")}</span>
            <select className="field mt-2" value={prefs.month} onChange={(e) => set({ month: +e.target.value })}>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => <option key={m} value={m}>{monthName(m, lang)}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="eyebrow text-mute">{t("pref.days")}</span>
            <select className="field mt-2" value={prefs.days} onChange={(e) => set({ days: +e.target.value })}>
              {Array.from({ length: 14 }, (_, i) => i + 1).map((d) => <option key={d} value={d}>{t("pref.nd", { n: d })}</option>)}
            </select>
          </label>
          <fieldset>
            <legend className="eyebrow text-mute">{t("pref.pace")}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(["slow", "mid", "fast"] as const).map((p) => <button key={p} type="button" className="chip" aria-pressed={prefs.pace === p} onClick={() => set({ pace: p })}>{t("pace." + p)}</button>)}
            </div>
          </fieldset>
          <label className="block">
            <span className="eyebrow text-mute">{t("pref.budget")}</span>
            <select className="field mt-2" value={prefs.budget} onChange={(e) => set({ budget: e.target.value as typeof prefs.budget })}>
              {(["any", "low", "mid", "high"] as const).map((b) => <option key={b} value={b}>{t("budget." + b)}</option>)}
            </select>
          </label>
        </div>
        <fieldset className="mt-8">
          <legend className="eyebrow text-mute">{t("pref.interests")}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {shown.map((i) => (
              <button key={i} type="button" className="chip" aria-pressed={prefs.interests.includes(i)} onClick={() => set({ interests: prefs.interests.includes(i) ? prefs.interests.filter((x) => x !== i) : [...prefs.interests, i] })}>{t("int." + i)}</button>
            ))}
            <button type="button" className="chip border-dashed" onClick={() => setMore((m) => !m)}>{more ? t("less") : t("more")}</button>
          </div>
        </fieldset>

        <div className="mt-14 grid gap-12 lg:grid-cols-[1.25fr_1fr]" aria-live="polite">
          <ol>
            {regs.map(({ r, reasons }, i) => (
              <li key={r.id} className="border-t border-ink/20 py-5 first:border-t-0 first:pt-0">
                <Link to={`/vung/${r.id}`} className="group grid grid-cols-[auto_1fr_auto] items-center gap-4 sm:gap-6">
                  <span className="font-display text-4xl text-seal sm:text-5xl">{i + 1}</span>
                  <span>
                    <span className="font-display block text-3xl leading-tight group-hover:underline sm:text-4xl">{regionName(r, lang)}</span>
                    <span className="mt-1 block text-sm text-ink-2">{reasons.length ? reasons.map((x) => t(x.k, x.v)).join(" · ") : regionTagline(r, lang)}</span>
                  </span>
                  <Img src={regionHero(r)} alt="" className="h-20 w-20 rounded-full sm:h-24 sm:w-24" tint={r.theme[0]} imgClassName="transition-transform duration-700 group-hover:scale-110" />
                </Link>
              </li>
            ))}
          </ol>
          <div>
            <p className="eyebrow text-mute">{t("home.compass.places")}</p>
            <ul className="mt-3 divide-y divide-line border-y border-line">
              {places.map((p) => (
                <li key={p.id} className="flex items-center gap-2 py-1">
                  <Link to={`/dia-danh/${p.id}`} className="min-w-0 flex-1 py-2">
                    <span className="block truncate font-medium">{placeName(p, lang)}</span>
                    <span className="block truncate text-xs text-mute">{regionName(regionById(p.r)!, lang)}</span>
                  </Link>
                  <FavButton id={p.id} /><SelectButton id={p.id} />
                </li>
              ))}
            </ul>
            <Link to="/dia-danh?sort=fit" className="btn mt-5">{t("home.compass.all")} <Icon name="arrow" size={16} /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Mục lục các vùng ---------- */
function RegionIndex() {
  const t = useT();
  const lang = useLang();
  const [hover, setHover] = useState<Region>(REGIONS[1]);
  const counts = useMemo(() => Object.fromEntries(REGIONS.map((r) => [r.id, PLACES.filter((p) => p.r === r.id).length])), []);
  return (
    <section className="mx-auto max-w-[1400px] px-5 py-24 sm:px-8 sm:py-36" aria-labelledby="idx-h">
      <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,420px)]">
        <div>
          <Reveal><p className="eyebrow text-seal">{t("home.index.k")}</p></Reveal>
          <h2 id="idx-h" className="font-display mt-3 text-[clamp(2.2rem,5vw,4rem)] font-light leading-none">{t("home.index.title", { n: REGIONS.length })}</h2>
          {MACROS.map((m) => (
            <div key={m.id} className="mt-12">
              <p className="eyebrow border-b border-ink pb-2 text-mute">{t(m.key)}</p>
              <ul>
                {REGIONS.filter((r) => r.macro === m.id).map((r) => (
                  <li key={r.id} className="border-b border-line">
                    <Link to={`/vung/${r.id}`} onMouseEnter={() => setHover(r)} onFocus={() => setHover(r)} className="group flex min-h-14 items-baseline justify-between gap-4 py-3">
                      <span className="font-display text-[clamp(1.8rem,4vw,3rem)] font-light leading-none transition-transform duration-500 group-hover:translate-x-3">{regionName(r, lang)}</span>
                      <span className="hidden truncate text-sm text-mute sm:block">{regionTagline(r, lang)}</span>
                      <span className="shrink-0 text-xs tabular-nums text-mute">{t("count.places", { n: counts[r.id] })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <aside className="relative hidden lg:block" aria-hidden="true">
          <div className="sticky top-24">
            <div className="relative aspect-[3/4] overflow-hidden">
              <AnimatePresence>
                <motion.div key={hover.id} className="absolute inset-0" initial={{ clipPath: "inset(100% 0 0 0)" }} animate={{ clipPath: "inset(0% 0 0 0)" }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.77, 0, 0.18, 1] }}>
                  <Img src={regionHero(hover)} alt="" className="h-full w-full" tint={hover.theme[0]} />
                </motion.div>
              </AnimatePresence>
            </div>
            <p className="mt-3 text-sm text-mute">{regionName(hover, lang)} — {hover.best}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}

/* ---------- Công cụ ---------- */
function Tools() {
  const t = useT();
  const items = [
    { to: "/ban-do", k: "tools.map" }, { to: "/chuyen-di", k: "tools.trip" }, { to: "/nhat-ky", k: "tools.journal" },
  ];
  return (
    <section className="mx-auto max-w-6xl px-5 pb-6 sm:px-8" aria-label={t("tools.k")}>
      <p className="eyebrow mb-6 text-seal">{t("tools.k")}</p>
      {items.map((it, i) => (
        <MaskReveal key={it.to} from="left">
          <Link to={it.to} className="group grid grid-cols-[3rem_1fr_auto] items-center gap-3 border-t border-ink py-6 sm:grid-cols-[5rem_1fr_auto] sm:py-9">
            <span className="font-display text-xl text-mute">0{i + 1}</span>
            <span>
              <span className="font-display block text-[clamp(1.8rem,4.5vw,3.4rem)] font-light leading-none">{t(it.k)}</span>
              <span className="mt-2 block max-w-xl text-sm text-ink-2">{t(it.k + ".d")}</span>
            </span>
            <Icon name="arrow" size={28} className="transition-transform duration-500 group-hover:translate-x-2" />
          </Link>
        </MaskReveal>
      ))}
      <hr className="rule bg-ink" />
    </section>
  );
}

export default function Home() {
  const lang = useLang();
  useEffect(() => { document.title = "Dạo Việt — " + (lang === "vi" ? "Đi chậm, nhìn kỹ" : "Travel slowly, look closely"); }, [lang]);
  return (
    <>
      <Hero />
      <Prologue />
      <Journey />
      <Compass />
      <RegionIndex />
      <Tools />
    </>
  );
}
