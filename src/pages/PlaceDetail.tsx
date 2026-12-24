import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLang, useT } from "@/lib/i18n";
import { PLACES, hero, thumb, placeById, placeName, placeShort, regionById, regionName, groupName, haversineKm, fmtMoney, hasCoords, type Credit, type PlaceFull } from "@/lib/data";
import { importToPlan, visitedStore, toggleIn } from "@/lib/store";
import { usePlace } from "@/lib/hooks";
import { googleMapsUrl, hasTranslation, mapsUrl, tx } from "@/lib/text";
import { FavButton, Icon, Img, MaskReveal, Notice, Reveal, SelectButton, SplitWords } from "@/components/ui";
import NotFound from "./NotFound";

const LeafletMap = lazy(() => import("@/components/LeafletMap"));

function Figure({ c, id, tint, wide }: { c: Credit; id?: string; tint: string; wide?: boolean }) {
  const t = useT();
  return (
    <figure className={wide ? "" : "mx-auto max-w-4xl"}>
      <MaskReveal from="bottom">
        <Img src={`./img/${c.file}`} alt={c.alt || c.caption || id || ""} className="w-full" style={{ aspectRatio: `${c.w}/${c.h}` }} tint={tint} />
      </MaskReveal>
      <figcaption className="mt-2 text-xs text-mute">
        {c.caption && <span>{c.caption} </span>}
        {t("photo")}: {c.author || "—"} · {c.licenseUrl ? <a className="underline" href={c.licenseUrl} target="_blank" rel="noreferrer">{c.license}</a> : c.license}
        {c.sourceUrl && <> · <a className="underline" href={c.sourceUrl} target="_blank" rel="noreferrer">{t("source")}</a></>}
      </figcaption>
    </figure>
  );
}

function Hero({ id, full }: { id: string; full: PlaceFull | null }) {
  const t = useT();
  const lang = useLang();
  const reduce = useReducedMotion();
  const p = placeById(id)!;
  const r = regionById(p.r)!;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const s = useTransform(scrollYProgress, [0, 1], [1.02, reduce ? 1.02 : 1.18]);
  const to = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0]);
  return (
    <section ref={ref} className="relative h-[78svh] min-h-[480px] overflow-hidden text-white on-dark" style={{ background: r.theme[0] }}>
      <motion.div className="absolute inset-0" style={{ y, scale: s }}>
        <Img src={p.img ? hero(p.id) : null} alt={full?.image?.alt || placeName(p, lang)} className="h-full w-full" eager tint={r.theme[0]} />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/45" />
      {!p.img && <div className="absolute inset-0 flex items-center justify-center px-6 pb-40 text-center text-sm text-white/80">{t("stage.noimg")}</div>}
      <motion.div style={{ opacity: to }} className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-5 pb-10 sm:px-8">
        <p className="eyebrow mb-3 text-white/85">{full?.kicker || groupName(p.r, p.g) || regionName(r, lang)}</p>
        <SplitWords as="h1" animateOnMount text={placeName(p, lang)} className="font-display text-[clamp(2.6rem,9vw,7.5rem)] font-light leading-[.95] tracking-tight balance" />
        {full?.subtitle && lang === "vi" && <p className="mt-3 max-w-2xl text-lg text-white/90">{full.subtitle}</p>}
        {full?.image && <p className="mt-4 text-[11px] text-white/70">{t("photo")}: {full.image.author} · {full.image.license}{full.image.sourceUrl && <> · <a className="underline" href={full.image.sourceUrl} target="_blank" rel="noreferrer">{t("source")}</a></>}</p>}
      </motion.div>
    </section>
  );
}

export default function PlaceDetail() {
  const { id } = useParams();
  const p = id ? placeById(id) : undefined;
  const t = useT();
  const lang = useLang();
  const nav = useNavigate();
  const loc = useLocation();
  const { data, error, loading, reload } = usePlace(p?.id);
  const visited = visitedStore.use();
  const [planMsg, setPlanMsg] = useState("");
  useEffect(() => { setPlanMsg(""); }, [id]);
  useEffect(() => { if (p) document.title = `${placeName(p, lang)} — Dạo Việt`; }, [p, lang]);
  const nearby = useMemo(() => {
    if (!p || !hasCoords(p)) return [];
    return PLACES.filter((x) => x.id !== p.id && hasCoords(x))
      .map((x) => ({ x, d: haversineKm([p.lat!, p.lng!], [x.lat!, x.lng!]) })).filter((o) => o.d <= 60).sort((a, b) => a.d - b.d).slice(0, 4);
  }, [p]);
  if (!p) return <NotFound />;
  const r = regionById(p.r)!;
  const hasHistory = (loc.state as { from?: string } | null)?.from || loc.key !== "default";
  const full = data;
  const gal = full?.gallery ?? [];
  const sections = full?.sections ?? [];
  const idxIn = PLACES.filter((x) => x.r === p.r);
  const k = idxIn.findIndex((x) => x.id === p.id);
  const prev = idxIn[(k - 1 + idxIn.length) % idxIn.length], next = idxIn[(k + 1) % idxIn.length];
  const tk = full?.ticket;
  const notTranslated = lang !== "vi" && !!full && !hasTranslation(full, lang);

  return (
    <article>
      <Hero id={p.id} full={full} />
      <div className="sticky top-16 z-30 border-b border-line bg-paper/95 backdrop-blur-sm no-print">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-1 px-3 py-1 sm:px-6">
          <button type="button" onClick={() => (hasHistory ? nav(-1) : nav(`/vung/${p.r}`))} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm"><Icon name="left" size={16} />{t("back")}</button>
          <Link to={`/vung/${p.r}?p=${p.id}`} className="inline-flex min-h-11 items-center px-2 text-sm underline underline-offset-4">{t("detail.in.journey")}</Link>
          <div className="ml-auto flex items-center gap-1">
            <FavButton id={p.id} label /><SelectButton id={p.id} label />
            <button type="button" className="btn !min-h-10" onClick={() => { const x = importToPlan([p.id]); setPlanMsg(x.added ? t("plan.added1") : t("plan.exists")); }}>{t("plan.add")}</button>
          </div>
        </div>
        {planMsg && <p role="status" className="mx-auto max-w-6xl px-6 pb-1 text-xs text-seal">{planMsg} <Link to="/chuyen-di" className="underline">{t("plan.open")}</Link></p>}
      </div>

      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          {loading && <div className="space-y-3" aria-busy="true"><div className="skeleton h-5 w-3/4 rounded bg-line" /><div className="skeleton h-5 w-full rounded bg-line" /><div className="skeleton h-5 w-2/3 rounded bg-line" /></div>}
          {error && (
            <div className="space-y-3"><Notice tone="warn">{t("err.detail")}</Notice><p className="text-lg">{placeShort(p, lang)}</p><button className="btn" type="button" onClick={reload}>{t("retry")}</button></div>
          )}
          {full && (
            <>
              {notTranslated && <div className="mb-6"><Notice>{t("content.vi.only")}</Notice></div>}
              <Reveal><p className="drop-cap font-display text-xl leading-[1.55] sm:text-2xl pretty">{tx(full.intro, full, lang)}</p></Reveal>
              {lang === "en" && p.se && !full.trMap && <p className="mt-4 border-l-2 border-seal pl-3 text-ink-2">{p.se}</p>}
              {full.special && <Reveal className="mt-8"><p className="border-l-2 border-seal pl-4 text-lg italic text-ink-2">{tx(full.special, full, lang)}</p></Reveal>}
              {full.pick && <Reveal className="mt-6"><p className="rounded-md bg-paper-2 p-4 text-[15px]"><b>{t("detail.pick")}:</b> {full.pick}</p></Reveal>}

              {full.experiences.length > 0 && (
                <section className="mt-12" aria-labelledby="exp-h">
                  <h2 id="exp-h" className="eyebrow border-b border-ink pb-2">{t("detail.exp")}</h2>
                  <ol className="mt-5 space-y-5">
                    {full.experiences.map((e, i) => (
                      <Reveal as="li" key={i} className="grid grid-cols-[2.5rem_1fr] gap-3"><span className="font-display text-3xl leading-none text-seal">{i + 1}</span><span className="pt-0.5 text-[17px]">{tx(e, full, lang)}</span></Reveal>
                    ))}
                  </ol>
                </section>
              )}

              {gal[0] && <div className="mt-12"><Figure c={gal[0]} id={p.id} tint={r.theme[1]} /></div>}
              {sections.map((s, i) => (
                <section key={i} className="mt-12">
                  <Reveal><h2 className="font-display text-3xl leading-tight sm:text-4xl">{tx(s.title, full, lang)}</h2></Reveal>
                  <Reveal delay={0.05}><p className="mt-3 text-[17px] leading-relaxed pretty">{tx(s.text, full, lang)}</p></Reveal>
                  {gal[i + 1] && <div className="mt-8"><Figure c={gal[i + 1]} id={p.id} tint={r.theme[1]} /></div>}
                </section>
              ))}
              {gal.slice(sections.length + 1).map((c, i) => <div key={i} className="mt-10"><Figure c={c} tint={r.theme[1]} /></div>)}

              {full.facts.length > 0 && (
                <section className="mt-12"><h2 className="eyebrow border-b border-ink pb-2">{t("detail.facts")}</h2>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">{full.facts.map((f, i) => <li key={i} className="border-l border-line pl-3 text-[15px]">{tx(f, full, lang)}</li>)}</ul>
                </section>
              )}
              <section className="mt-12" aria-labelledby="notes-h">
                <h2 id="notes-h" className="eyebrow border-b border-ink pb-2">{t("detail.notes")}</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-[15px]">
                  {full.notes.map((n, i) => <li key={i}>{tx(n, full, lang)}</li>)}
                  <li>{t("detail.generic.note")}</li>
                </ul>
              </section>
              {full.sources.length > 0 && (
                <section className="mt-12"><h2 className="eyebrow border-b border-ink pb-2">{t("detail.sources")}</h2>
                  <ul className="mt-4 space-y-1.5 text-sm">{full.sources.map((s, i) => <li key={i}><a href={s.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{s.label}</a>{s.publisher && <span className="text-mute"> — {s.publisher}</span>}</li>)}</ul>
                </section>
              )}
            </>
          )}
        </div>

        <aside className="space-y-8 lg:sticky lg:top-36 lg:self-start" aria-label={t("detail.quick")}>
          <div>
            <h2 className="eyebrow border-b border-ink pb-2">{t("detail.quick")}</h2>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
              <dt className="text-mute">{t("region")}</dt><dd><Link className="underline underline-offset-2" to={`/vung/${r.id}`}>{regionName(r, lang)}</Link></dd>
              <dt className="text-mute">{t("duration")}</dt>
              <dd>{full ? (full.durationMin ? `${full.durationMin} ${t("min")}${full.durationEst ? " (" + t("estimate") + ")" : ""}` : full.durationText || t("na")) : "…"}</dd>
              <dt className="text-mute">{t("ticket")}</dt>
              <dd>{full ? (tk ? <>{tk.amount && !tk.unverified ? <b>{fmtMoney(tk.amount, lang)} </b> : null}{tk.unverified && <span className="mr-1 rounded bg-amber-100 px-1 text-xs text-amber-950">{t("unverified")}</span>}{tx(tk.text, full, lang)}</> : t("na")) : "…"}</dd>
              <dt className="text-mute">{t("hours")}</dt><dd>{full ? full.hours || t("hours.na") : "…"}</dd>
              <dt className="text-mute">{t("coords")}</dt>
              <dd>{hasCoords(p) ? <>{p.lat!.toFixed(4)}, {p.lng!.toFixed(4)}<span className="block text-xs text-mute">{t("coords.type." + (p.cs || "area_reference"))}</span></> : t("coords.none")}</dd>
            </dl>
            <button type="button" aria-pressed={visited.includes(p.id)} onClick={() => toggleIn(visitedStore, p.id)} className="chip mt-4">{visited.includes(p.id) ? t("visited.yes") : t("visited.mark")}</button>
          </div>
          {hasCoords(p) ? (
            <div>
              <Suspense fallback={<div className="skeleton aspect-[4/3] bg-line" />}>
                <LeafletMap className="aspect-[4/3] w-full overflow-hidden rounded-md" points={[{ id: p.id, lat: p.lat!, lng: p.lng!, label: placeName(p, lang), color: r.theme[1], active: true }]} fitKey={p.id} zoom={p.cs === "area_reference" ? 11 : 13} />
              </Suspense>
              <p className="mt-2 flex flex-wrap gap-x-4 text-sm">
                <a className="underline underline-offset-2" href={mapsUrl(p.lat!, p.lng!)} target="_blank" rel="noreferrer">OpenStreetMap ↗</a>
                <a className="underline underline-offset-2" href={googleMapsUrl(p.lat!, p.lng!)} target="_blank" rel="noreferrer">Google Maps ↗</a>
              </p>
            </div>
          ) : <Notice>{t("coords.none.d")}</Notice>}
          {nearby.length > 0 && (
            <div>
              <h2 className="eyebrow border-b border-ink pb-2">{t("detail.nearby")}</h2>
              <ul className="mt-2 divide-y divide-line">
                {nearby.map(({ x, d }) => (
                  <li key={x.id}><Link to={`/dia-danh/${x.id}`} className="flex min-h-12 items-center gap-3 py-1.5">
                    <Img src={x.img ? thumb(x.id) : null} alt="" className="h-11 w-14 shrink-0 rounded-sm" tint={r.theme[1]} />
                    <span className="min-w-0 flex-1 truncate">{placeName(x, lang)}</span><span className="shrink-0 text-xs text-mute">≈{d < 10 ? d.toFixed(1) : Math.round(d)} km</span>
                  </Link></li>
                ))}
              </ul>
              <p className="mt-1 text-[11px] text-mute">{t("detail.nearby.note")}</p>
            </div>
          )}
        </aside>
      </div>

      <nav aria-label={t("detail.more")} className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-px border-y border-line bg-line sm:grid-cols-2">
        {[{ x: prev, a: "left" as const, k: "prev" }, { x: next, a: "right" as const, k: "next" }].map(({ x, a, k: kk }) => (
          <Link key={x.id} to={`/dia-danh/${x.id}`} className={`group flex min-h-24 min-w-0 items-center gap-4 bg-paper p-5 ${a === "right" ? "flex-row-reverse text-right" : ""}`}>
            <Icon name={a} size={22} className="shrink-0 transition-transform group-hover:scale-125" />
            <span className="min-w-0"><span className="eyebrow block text-mute">{t(kk)} · {regionName(r, lang)}</span><span className="font-display block truncate text-2xl">{placeName(x, lang)}</span></span>
          </Link>
        ))}
      </nav>
    </article>
  );
}
