import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLang, useT, monthName } from "@/lib/i18n";
import { REGIONS, hero, thumb, placeById, placeName, placeShort, placesOfRegion, regionById, regionHero, regionIndex, regionName, regionTagline, groupName, shortIsOriginal, fmtMoney, type IPlace, type Region as RegionT } from "@/lib/data";
import { journeyPos, visitedStore, toggleIn } from "@/lib/store";
import { usePlace, useKey } from "@/lib/hooks";
import { tx } from "@/lib/text";
import { EASE, FavButton, Icon, Img, MaskReveal, Reveal, SelectButton, SplitWords, Notice } from "@/components/ui";
import NotFound from "./NotFound";

const OPTIONAL_TOURS: Record<string, { href: string; key: string }[]> = {
  "da-lat": [{ href: "./dalat-3d.html", key: "region.open3d" }],
  "vung-tau": [
    { href: "./vung-tau-3d.html", key: "region.open3d" },
    { href: "./prototype-vung-tau-photo-map/", key: "region.openPhotoMap" },
  ],
  "ha-giang": [{ href: "./ha-giang-3d.html", key: "region.open3d" }],
  "phan-thiet": [{ href: "./phan-thiet-3d.html", key: "region.open3d" }],
};

const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, "") + "…");
const preload = (src: string) => new Promise<void>((res) => {
  const im = new Image();
  const done = () => res();
  im.onload = done; im.onerror = done; im.src = src;
  setTimeout(done, 6000);
});

function stageVariants(m: RegionT["motion"], reduce: boolean) {
  if (reduce) return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 1 } };
  const exit = { opacity: 1, transition: { duration: 1.1 } };
  switch (m) {
    case "rise": return { initial: { opacity: 0, y: "6%" }, animate: { opacity: 1, y: "0%" }, exit };
    case "zoom": return { initial: { opacity: 0, scale: 1.14 }, animate: { opacity: 1, scale: 1 }, exit };
    case "slide": return { initial: { clipPath: "inset(0 0 0 100%)" }, animate: { clipPath: "inset(0 0 0 0%)" }, exit };
    default: return { initial: { opacity: 0, x: "3%", scale: 1.05 }, animate: { opacity: 1, x: "0%", scale: 1 }, exit };
  }
}

function InfoPanel({ r, place, onClose, mobile = false }: { r: RegionT; place: IPlace | null; onClose: () => void; mobile?: boolean }) {
  const t = useT();
  const lang = useLang();
  const { data, error, loading, reload } = usePlace(place?.id);
  const visited = visitedStore.use();
  return (
    <motion.aside
      role="dialog" aria-label={place ? placeName(place, lang) : regionName(r, lang)}
      initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.45, ease: EASE }}
      className={mobile
        ? "relative mx-3 mb-2 flex max-h-[44svh] flex-col overflow-hidden rounded-lg bg-paper text-ink shadow-2xl sm:hidden"
        : "absolute bottom-44 right-6 top-20 z-40 hidden w-[400px] flex-col overflow-hidden rounded-lg bg-paper text-ink shadow-2xl sm:flex"}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-3">
        <div className="min-w-0">
          <p className="eyebrow text-seal">{place ? (data?.kicker || groupName(place.r, place.g) || regionName(r, lang)) : t("macro." + r.macro)}</p>
          <h2 className="font-display truncate text-2xl leading-tight">{place ? placeName(place, lang) : regionName(r, lang)}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label={t("close")} className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center"><Icon name="close" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-[15px] leading-relaxed">
        {!place ? (
          <div className="space-y-3">
            <p>{r.intro}</p>
            <p><b>{t("best")}:</b> {r.best}</p>
            <p><b>{t("transport")}:</b> {r.transport}</p>
            <p className="text-xs text-mute">{t("region.vi.only")}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {loading && <p className="skeleton text-mute">{t("loading")}</p>}
            {error && (
              <div className="space-y-2">
                <Notice tone="warn">{t("err.detail")}</Notice>
                <p>{placeShort(place, lang)}</p>
                <button type="button" className="btn" onClick={reload}>{t("retry")}</button>
              </div>
            )}
            {data && (
              <>
                <p>{tx(data.intro, data, lang)}</p>
                {data.experiences[0] && <p className="border-l-2 border-seal pl-3 text-ink-2">{tx(data.experiences[0], data, lang)}</p>}
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-mute">{t("duration")}</dt>
                  <dd>{data.durationMin ? `${data.durationMin} ${t("min")}${data.durationEst ? " (" + t("estimate") + ")" : ""}` : t("na")}</dd>
                  <dt className="text-mute">{t("ticket")}</dt>
                  <dd>{data.ticket ? (data.ticket.amount && !data.ticket.unverified ? fmtMoney(data.ticket.amount, lang) + " — " : "") + (data.ticket.unverified ? t("unverified") + ": " : "") + tx(data.ticket.text, data, lang) : t("na")}</dd>
                </dl>
                {lang !== "vi" && shortIsOriginal(place, lang) && !data.trMap && <p className="text-xs text-mute">{t("content.vi.only")}</p>}
              </>
            )}
          </div>
        )}
      </div>
      {place && (
        <div className="flex flex-wrap items-center gap-1 border-t border-line px-3 py-2">
          <FavButton id={place.id} /><SelectButton id={place.id} />
          <button type="button" aria-pressed={visited.includes(place.id)} onClick={() => toggleIn(visitedStore, place.id)} className="chip">{visited.includes(place.id) ? t("visited.yes") : t("visited.mark")}</button>
          <Link to={`/dia-danh/${place.id}`} className="btn btn-solid ml-auto">{t("read.full")} <Icon name="arrow" size={16} /></Link>
        </div>
      )}
    </motion.aside>
  );
}

function Panorama({ r }: { r: RegionT }) {
  const t = useT();
  const lang = useLang();
  const reduce = !!useReducedMotion();
  const [sp, setSp] = useSearchParams();
  const places = useMemo(() => placesOfRegion(r.id), [r.id]);
  const urlSel = sp.get("p");
  const sel = urlSel && places.some((p) => p.id === urlSel) ? urlSel : null;
  const [info, setInfo] = useState(false);
  const [contain, setContain] = useState(false);
  const [shown, setShown] = useState<string | null>(sel);
  const [loadingImg, setLoadingImg] = useState(false);
  const railRef = useRef<HTMLDivElement>(null);
  const place = sel ? placeById(sel)! : null;
  const { data: full } = usePlace(sel);

  // Khôi phục vị trí đã xem lần trước nếu vào trang mà chưa có ?p=
  useEffect(() => {
    if (!urlSel) {
      const last = journeyPos.get()[r.id];
      if (last && places.some((p) => p.id === last) && sessionStorage.getItem("dv.rj." + r.id) === "1") setSp({ p: last }, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [r.id]);
  const select = useCallback((id: string | null) => {
    if (id) { journeyPos.set((m) => ({ ...m, [r.id]: id })); sessionStorage.setItem("dv.rj." + r.id, "1"); }
    else sessionStorage.setItem("dv.rj." + r.id, "0");
    setSp(id ? { p: id } : {}, { replace: true });
  }, [r.id, setSp]);

  // ảnh đích
  const targetSrc = place && place.img ? hero(place.id) : regionHero(r);
  const targetKey = (place && place.img ? place.id : "region-" + r.id);
  useEffect(() => {
    let live = true;
    if (targetKey === shown) return;
    setLoadingImg(true);
    preload(targetSrc || "").then(() => { if (live) { setShown(targetKey); setLoadingImg(false); } });
    return () => { live = false; };
  }, [targetKey, targetSrc, shown]);
  const shownSrc = shown === null ? targetSrc : shown.startsWith("region-") ? regionHero(r) : hero(shown);
  const shownKey = shown ?? targetKey;
  // preload ảnh lân cận để chuyển cảnh không giật
  useEffect(() => {
    const i = sel ? places.findIndex((p) => p.id === sel) : -1;
    [places[i + 1], places[i - 1]].forEach((p) => p?.img && preload(hero(p.id)));
  }, [sel, places]);

  const order = useMemo(() => [null, ...places.map((p) => p.id)] as (string | null)[], [places]);
  const step = useCallback((d: number) => {
    const i = order.indexOf(sel);
    select(order[(i + d + order.length) % order.length]);
  }, [order, sel, select]);

  useKey((e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
    else if (e.key === "Escape") { if (info) setInfo(false); else if (sel) select(null); }
  }, [step, info, sel, select]);

  useEffect(() => {
    const el = railRef.current?.querySelector<HTMLElement>('[aria-current="true"]');
    el?.scrollIntoView({ inline: "center", block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [sel, reduce]);

  const pt = useRef<{ x: number; y: number } | null>(null);
  const v = stageVariants(r.motion, reduce);
  const noImg = !!place && !place.img;
  const credit = place && place.img ? full?.image : null;

  return (
    <section
      aria-roledescription="carousel" aria-label={regionName(r, lang)}
      className="relative h-screen-s min-h-[560px] touch-pan-y select-none overflow-hidden text-white on-dark" style={{ background: r.theme[0] }}
      onPointerDown={(e) => { pt.current = { x: e.clientX, y: e.clientY }; }}
      onPointerUp={(e) => {
        const s = pt.current; pt.current = null;
        if (!s) return;
        const dx = e.clientX - s.x, dy = e.clientY - s.y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
      }}
    >
      <AnimatePresence initial={false}>
        <motion.div key={shownKey} className="absolute inset-0" {...v} transition={{ duration: reduce ? 0.3 : 1.1, ease: EASE }}>
          {contain && <Img src={shownSrc} alt="" className="absolute inset-0 h-full w-full" imgClassName="scale-110 blur-2xl" tint={r.theme[0]} />}
          <motion.div className="absolute inset-0" animate={reduce ? undefined : { scale: [1, 1.07] }} transition={{ duration: 24, ease: "linear", repeat: Infinity, repeatType: "reverse" }}>
            <Img src={shownSrc} alt={place ? (full?.image?.alt || placeName(place, lang)) : regionName(r, lang)} className="h-full w-full" eager tint={r.theme[0]} fit={contain ? "contain" : "cover"} imgClassName={noImg ? "blur-sm brightness-75" : ""} />
          </motion.div>
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-transparent to-black/45" />
      {loadingImg && <div className="absolute inset-x-0 top-16 z-30 h-0.5 overflow-hidden bg-white/20" role="status" aria-label={t("loading")}><div className="cue h-full w-full bg-white" /></div>}

      <div className="absolute inset-x-0 top-20 z-30 flex items-center justify-between px-4 sm:px-8">
        <Link to="/" className="eyebrow inline-flex min-h-11 items-center text-white/85 hover:text-white">← {t("nav.home")}</Link>
        <button type="button" aria-pressed={contain} onClick={() => setContain((c) => !c)} className="btn btn-light !min-h-10 !px-3 text-xs"><Icon name="expand" size={15} />{t("stage.fit")}</button>
      </div>

      {noImg && (
        <p className="absolute left-1/2 top-1/3 z-30 w-[min(90%,420px)] -translate-x-1/2 rounded bg-black/55 px-4 py-3 text-center text-sm">{t("stage.noimg")}</p>
      )}

      <div className="absolute inset-x-0 bottom-0 z-30">
        <AnimatePresence>{info && <InfoPanel key={"m" + (sel ?? "r")} mobile r={r} place={place} onClose={() => setInfo(false)} />}</AnimatePresence>
        <div className="flex flex-col gap-3 px-4 pb-3 sm:flex-row sm:items-end sm:justify-between sm:px-8">
          <div className="min-w-0">
            <AnimatePresence mode="wait">
              <motion.div key={sel ?? "overview"} initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease: EASE }}>
                <p className="eyebrow text-white/80">{place ? `${String(places.indexOf(place) + 1).padStart(2, "0")} / ${String(places.length).padStart(2, "0")} · ${groupName(place.r, place.g) || regionName(r, lang)}` : t("macro." + r.macro)}</p>
                <h1 className="font-display text-[clamp(2.2rem,8vw,6.5rem)] font-light leading-[.95] tracking-tight balance">{place ? placeName(place, lang) : regionName(r, lang)}</h1>
                <p className="mt-1.5 max-w-xl text-sm text-white/90 sm:text-base">{place ? clip(placeShort(place, lang), 130) : regionTagline(r, lang)}</p>
              </motion.div>
            </AnimatePresence>
            {credit && <p className="mt-1 text-[11px] text-white/70">{t("photo")}: {credit.author} · {credit.license}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" className="btn btn-light !px-3" onClick={() => step(-1)} aria-label={t("prev")}><Icon name="left" /></button>
            <button type="button" className="btn btn-light !px-3" onClick={() => step(1)} aria-label={t("next")}><Icon name="right" /></button>
            <button type="button" className={`btn ${info ? "bg-white !text-ink" : "btn-light"}`} aria-expanded={info} onClick={() => setInfo((i) => !i)}><Icon name="info" size={16} />{t("stage.info")}</button>
          </div>
        </div>
        <div ref={railRef} role="tablist" aria-label={t("stage.chapters")} className="no-scrollbar flex gap-1 overflow-x-auto border-t border-white/20 bg-black/35 px-3 py-1 sm:px-6">
          {order.map((id, i) => {
            const on = id === sel;
            const label = id ? placeName(placeById(id)!, lang) : t("stage.overview");
            return (
              <button key={id ?? "ov"} role="tab" aria-selected={on} aria-current={on} type="button" onClick={() => select(id)}
                className={`relative min-h-11 shrink-0 whitespace-nowrap px-3 text-sm transition-colors ${on ? "text-white after:absolute after:inset-x-3 after:bottom-1 after:h-px after:bg-white" : "text-white/65 hover:text-white"}`}>
                {i > 0 && <span className="mr-1.5 text-[10px] opacity-60">{String(i).padStart(2, "0")}</span>}{label}
              </button>
            );
          })}
        </div>
      </div>
      <AnimatePresence>{info && <InfoPanel key={sel ?? "r"} r={r} place={place} onClose={() => setInfo(false)} />}</AnimatePresence>
    </section>
  );
}

function MonthStrip({ r }: { r: RegionT }) {
  const lang = useLang();
  return (
    <div role="img" aria-label={r.best} className="grid grid-cols-12 gap-1">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
        const on = r.bestM.includes(m);
        return (
          <div key={m} className="text-center">
            <div className="h-10 rounded-sm transition-colors" style={{ background: on ? r.theme[1] : "rgba(0,0,0,.08)" }} />
            <span className="mt-1 block text-[10px] opacity-70 sm:text-xs">{lang === "vi" ? m : monthName(m, lang).replace(/月|월/, "").slice(0, 3)}</span>
          </div>
        );
      })}
    </div>
  );
}

function PlaceRow({ p, r }: { p: IPlace; r: RegionT }) {
  const lang = useLang();
  return (
    <li className="flex items-center gap-3 border-b border-current/15 py-2">
      <Link to={`/dia-danh/${p.id}`} state={{ from: `/vung/${r.id}` }} className="group flex min-w-0 flex-1 items-center gap-4">
        <Img src={p.img ? thumb(p.id) : null} alt="" className="h-16 w-16 shrink-0 rounded-sm sm:h-20 sm:w-24" tint={r.theme[1]} imgClassName="transition-transform duration-700 group-hover:scale-110" />
        <span className="min-w-0">
          <span className="font-display block truncate text-xl leading-tight group-hover:underline sm:text-2xl">{placeName(p, lang)}</span>
          <span className="block truncate text-sm opacity-70">{placeShort(p, lang)}</span>
        </span>
      </Link>
      <FavButton id={p.id} /><SelectButton id={p.id} />
    </li>
  );
}

function Places({ r }: { r: RegionT }) {
  const t = useT();
  const lang = useLang();
  const places = placesOfRegion(r.id);
  const groups = r.groups.length ? r.groups : [{ id: "", name: "" }];
  const byGroup = groups.map((g) => ({ g, items: places.filter((p) => (g.id ? p.gs.includes(p.g) && p.g === g.id : true)) })).filter((x) => x.items.length);
  const assigned = new Set(byGroup.flatMap((x) => x.items.map((p) => p.id)));
  const rest = places.filter((p) => !assigned.has(p.id));
  if (rest.length) byGroup.push({ g: { id: "other", name: t("other") }, items: rest });
  const withImg = places.filter((p) => p.img);

  if (r.layout === "strip") {
    return (
      <div>
        <div className="no-scrollbar -mx-5 flex gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:px-8" tabIndex={0} aria-label={t("region.places")}>
          {places.map((p, i) => (
            <Link key={p.id} to={`/dia-danh/${p.id}`} className="group w-[68vw] shrink-0 sm:w-[300px]" style={{ marginTop: i % 2 ? 40 : 0 }}>
              <Img src={p.img ? thumb(p.id) : null} alt={placeName(p, lang)} className="aspect-[3/4] w-full" tint={r.theme[1]} imgClassName="transition-transform duration-700 group-hover:scale-105" />
              <span className="font-display mt-2 block text-xl leading-tight">{placeName(p, lang)}</span>
              <span className="line-clamp-2 text-sm opacity-70">{placeShort(p, lang)}</span>
            </Link>
          ))}
        </div>
      </div>
    );
  }
  if (r.layout === "full") {
    return (
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {places.map((p) => (
          <div key={p.id} className="relative mb-5 break-inside-avoid">
            <Link to={`/dia-danh/${p.id}`} className="group block">
              <Img src={p.img ? thumb(p.id) : null} alt={placeName(p, lang)} className="w-full" style={{ aspectRatio: p.img ? `${p.iw}/${p.ih}` : "4/3" }} tint={r.theme[1]} imgClassName="transition-transform duration-700 group-hover:scale-105" />
              <span className="font-display mt-2 block text-xl leading-tight group-hover:underline">{placeName(p, lang)}</span>
            </Link>
            <div className="absolute right-1 top-1 flex rounded-full bg-black/40 text-white"><FavButton id={p.id} light /><SelectButton id={p.id} light /></div>
          </div>
        ))}
      </div>
    );
  }
  const list = (
    <div className="space-y-10">
      {byGroup.map(({ g, items }) => (
        <div key={g.id}>
          {g.name && <h3 className="eyebrow border-b border-current pb-2">{g.name} <span className="opacity-60">· {items.length}</span></h3>}
          <ul>{items.map((p) => <PlaceRow key={p.id} p={p} r={r} />)}</ul>
        </div>
      ))}
    </div>
  );
  if (r.layout === "split") {
    return (
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="hidden lg:block">
          <div className="sticky top-24 grid gap-3">
            {withImg.slice(0, 3).map((p, i) => (
              <MaskReveal key={p.id} from={i % 2 ? "right" : "left"}><Img src={thumb(p.id)} alt={placeName(p, lang)} className={i === 0 ? "aspect-[4/3]" : "aspect-[16/9]"} tint={r.theme[1]} /></MaskReveal>
            ))}
          </div>
        </div>
        {list}
      </div>
    );
  }
  return <div className="max-w-3xl">{list}</div>;
}

function Story({ r }: { r: RegionT }) {
  const t = useT();
  const lang = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", reduce ? "-8%" : "8%"]);
  const i = regionIndex(r.id);
  const next = REGIONS[(i + 1) % REGIONS.length];
  const prev = REGIONS[(i - 1 + REGIONS.length) % REGIONS.length];
  return (
    <div style={{ background: r.theme[2], color: r.theme[0] }}>
      <section ref={ref} className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow" style={{ color: r.theme[1] === "#f0a24c" ? "#9a5a14" : r.theme[0] }}>{t("region.story")}</p>
          <SplitWords as="h2" text={regionTagline(r, lang)} className="font-display mt-3 text-[clamp(2rem,4.6vw,3.6rem)] font-light leading-[1.05] balance" />
          <Reveal><p className="drop-cap mt-8 text-lg leading-relaxed pretty">{r.intro}</p></Reveal>
          {lang !== "vi" && <p className="mt-3 text-xs opacity-70">{t("region.vi.only")}</p>}
        </div>
        <div className="relative hidden overflow-hidden lg:block">
          {r.hero && (
            <MaskReveal from="bottom" className="relative h-full min-h-[360px]">
              <motion.div style={{ y }} className="absolute -inset-y-[10%] inset-x-0"><Img src={regionHero(r)} alt="" className="h-full w-full" tint={r.theme[1]} /></motion.div>
            </MaskReveal>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-20 sm:px-8">
        <div className="grid gap-10 border-t border-current/25 pt-10 md:grid-cols-2">
          <div>
            <h3 className="eyebrow">{t("region.why")}</h3>
            <ol className="mt-4 space-y-3">
              {r.why.map((w, k) => <li key={k} className="flex gap-4"><span className="font-display text-3xl leading-none opacity-50">{k + 1}</span><span className="pt-1">{w}</span></li>)}
            </ol>
          </div>
          <div>
            <h3 className="eyebrow">{t("best")} — {r.best}</h3>
            <div className="mt-4"><MonthStrip r={r} /></div>
            <p className="mt-3 text-sm opacity-80">{r.bestNote}</p>
            <p className="mt-4 text-sm"><b>{t("region.days")}:</b> {r.days[0]}–{r.days[1]} {t("days")}</p>
          </div>
        </div>
        <dl className="mt-10 grid gap-8 border-t border-current/25 pt-10 md:grid-cols-3">
          <div><dt className="eyebrow">{t("transport")}</dt><dd className="mt-2 text-[15px]">{r.transport}</dd></div>
          <div><dt className="eyebrow">{t("food")}</dt><dd className="mt-2 text-[15px]">{r.food}</dd></div>
          <div><dt className="eyebrow">{t("tips")}</dt><dd><ul className="mt-2 list-disc space-y-1 pl-4 text-[15px]">{r.tips.map((x, k) => <li key={k}>{x}</li>)}</ul></dd></div>
        </dl>
        <p className="mt-8 text-xs opacity-65">{t("region.note")}</p>
        {OPTIONAL_TOURS[r.id] && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-current/20 pt-6">
            <div className="min-w-0 max-w-xl">
              <p className="eyebrow opacity-80">{t("region.opt3d")}</p>
              <p className="mt-1 text-sm opacity-75">{t("region.opt3d.d")}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {OPTIONAL_TOURS[r.id].map((item) => (
                <a key={item.href} href={item.href} className="btn !text-current">
                  {t(item.key)} <Icon name="arrow" size={16} />
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8" aria-label={t("region.places")}>
        <div className="mb-8 flex items-end justify-between gap-4 border-t border-current pt-6">
          <h2 className="font-display text-3xl sm:text-5xl">{t("region.places")}</h2>
          <Link to={`/dia-danh?r=${r.id}`} className="btn !text-current">{t("region.filter")}</Link>
        </div>
        <Places r={r} />
      </section>

      <nav aria-label={t("region.next")} className="grid border-t border-current/25 sm:grid-cols-2">
        {[{ x: prev, k: "region.prev", a: "left" as const }, { x: next, k: "region.next", a: "right" as const }].map(({ x, k, a }) => (
          <Link key={x.id} to={`/vung/${x.id}`} className="group relative flex min-h-[220px] items-end overflow-hidden p-6 text-white sm:min-h-[300px] sm:p-10 on-dark" style={{ background: x.theme[0] }}>
            <Img src={regionHero(x)} alt="" className="absolute inset-0 h-full w-full opacity-80" tint={x.theme[0]} imgClassName="transition-transform duration-[1.4s] group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-black/10" />
            <div className={`relative flex w-full items-end justify-between ${a === "left" ? "flex-row-reverse" : ""}`}>
              <div><p className="eyebrow text-white/80">{t(k)}</p><p className="font-display text-4xl sm:text-6xl">{regionName(x, lang)}</p></div>
              <Icon name={a === "left" ? "left" : "right"} size={36} className="transition-transform duration-500 group-hover:translate-x-1" />
            </div>
          </Link>
        ))}
      </nav>
    </div>
  );
}

export default function Region() {
  const { id } = useParams();
  const r = id ? regionById(id) : undefined;
  const lang = useLang();
  useEffect(() => { if (r) document.title = `${regionName(r, lang)} — Dạo Việt`; }, [r, lang]);
  if (!r) return <NotFound />;
  return (
    <div key={r.id}>
      <Panorama r={r} />
      <Story r={r} />
    </div>
  );
}
