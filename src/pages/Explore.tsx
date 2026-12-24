import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLang, useT, monthName } from "@/lib/i18n";
import { PLACES, REGIONS, MACROS, INTERESTS, thumb, norm, placeName, regionById, regionName, type IPlace } from "@/lib/data";
import { basketStore, importToPlan, prefStore } from "@/lib/store";
import { placeScore } from "@/lib/reco";
import { FavButton, Icon, Img, PageTitle, SelectButton } from "@/components/ui";

const PAGE = 36;

export function PlaceTile({ p }: { p: IPlace }) {
  const lang = useLang();
  const r = regionById(p.r)!;
  const ratio = p.img ? Math.min(1.8, Math.max(0.75, p.iw / p.ih)) : 1.3;
  return (
    <article className="relative mb-6 break-inside-avoid">
      <Link to={`/dia-danh/${p.id}`} className="group block">
        <Img src={p.img ? thumb(p.id) : null} alt={placeName(p, lang)} className="w-full" style={{ aspectRatio: String(ratio) }} tint={r.theme[1]} imgClassName="transition-transform duration-700 group-hover:scale-105" />
        <h3 className="font-display mt-2 text-xl leading-tight group-hover:underline">{placeName(p, lang)}</h3>
        <p className="text-xs text-mute">{regionName(r, lang)}</p>
      </Link>
      <div className="absolute right-1.5 top-1.5 flex rounded-full bg-black/45 backdrop-blur-[2px]"><FavButton id={p.id} light /><SelectButton id={p.id} light /></div>
    </article>
  );
}
export function PlaceListRow({ p }: { p: IPlace }) {
  const lang = useLang();
  const t = useT();
  const r = regionById(p.r)!;
  return (
    <li className="flex items-center gap-3 border-b border-line py-2">
      <Link to={`/dia-danh/${p.id}`} className="group flex min-w-0 flex-1 items-center gap-4">
        <Img src={p.img ? thumb(p.id) : null} alt="" className="h-16 w-20 shrink-0 rounded-sm" tint={r.theme[1]} imgClassName="transition-transform duration-700 group-hover:scale-110" />
        <span className="min-w-0">
          <span className="font-display block truncate text-xl leading-tight group-hover:underline">{placeName(p, lang)}</span>
          <span className="block truncate text-xs text-mute">{regionName(r, lang)}{p.i.length ? " · " + p.i.slice(0, 3).map((i) => t("int." + i)).join(", ") : ""}</span>
        </span>
      </Link>
      <FavButton id={p.id} /><SelectButton id={p.id} />
    </li>
  );
}

export default function Explore() {
  const t = useT();
  const lang = useLang();
  const [sp, setSp] = useSearchParams();
  const basket = basketStore.use();
  const prefs = prefStore.use();
  const [limit, setLimit] = useState(PAGE);
  const [fOpen, setFOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const q = sp.get("q") || "";
  const rid = sp.get("r") || "";
  const macro = sp.get("m") || "";
  const ints = (sp.get("i") || "").split(",").filter(Boolean);
  const view = sp.get("v") === "list" ? "list" : "grid";
  const sort = sp.get("sort") || "region";
  const bm = sp.get("bm") === "1";
  const onlyImg = sp.get("img") === "1";
  const setP = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) (v ? n.set(k, v) : n.delete(k));
    setSp(n, { replace: true });
    setLimit(PAGE);
  };
  useEffect(() => { document.title = t("nav.explore") + " — Dạo Việt"; }, [t]);

  const results = useMemo(() => {
    const nq = norm(q);
    let list = PLACES.filter((p) => {
      const r = regionById(p.r)!;
      if (rid && p.r !== rid) return false;
      if (macro && r.macro !== macro) return false;
      if (ints.length && !ints.some((i) => p.i.includes(i))) return false;
      if (bm && !r.bestM.includes(prefs.month)) return false;
      if (onlyImg && !p.img) return false;
      if (nq) {
        const hay = norm([p.n, ...p.aka, ...Object.values(p.nm), r.name, ...r.nm, p.s].join(" "));
        if (!nq.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    if (nq && sort === "region") {
      const rank = (p: IPlace) => { const n = norm([p.n, ...p.aka, ...Object.values(p.nm)].join(" | ")); return n.split(" | ").some((x) => x.startsWith(nq)) ? 0 : n.includes(nq) ? 1 : 2; };
      list = [...list].sort((a, b) => rank(a) - rank(b));
    }
    if (sort === "name") list = [...list].sort((a, b) => placeName(a, lang).localeCompare(placeName(b, lang), lang === "zh" ? "zh" : lang));
    else if (sort === "fit") list = [...list].sort((a, b) => placeScore(b, prefs) - placeScore(a, prefs));
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, rid, macro, sp.get("i"), bm, onlyImg, sort, lang, prefs]);

  const shown = results.slice(0, limit);
  const regionsInMacro = REGIONS.filter((r) => !macro || r.macro === macro);
  const hasFilter = !!(q || rid || macro || ints.length || bm || onlyImg);

  return (
    <>
      <PageTitle eyebrow={t("explore.k")} title={t("explore.title")} sub={t("explore.sub", { p: PLACES.length, r: REGIONS.length })} />
      <div className="mx-auto max-w-6xl px-5 pb-32 sm:px-8">
        <div className="sticky top-16 z-30 -mx-5 border-y border-line bg-paper/95 px-5 py-3 backdrop-blur-sm sm:-mx-8 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <label htmlFor="q" className="sr-only">{t("search")}</label>
              <input id="q" type="search" value={q} onChange={(e) => setP({ q: e.target.value || null })} placeholder={t("search.ph")} className="field !pl-10" autoComplete="off" />
              <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-3 h-5 w-5 text-mute" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l5 5" strokeLinecap="round" /></svg>
            </div>
            <button type="button" className="btn lg:hidden" aria-expanded={fOpen} onClick={() => setFOpen((o) => !o)}>{t("filters")}{hasFilter ? " •" : ""}</button>
            <div className="flex overflow-hidden rounded-full border border-line" role="group" aria-label={t("view")}>
              {(["grid", "list"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setP({ v: v === "grid" ? null : v })} className={`min-h-11 px-4 text-sm ${view === v ? "bg-ink text-paper" : ""}`}>{t("view." + v)}</button>
              ))}
            </div>
          </div>
          <div className={`${fOpen ? "block" : "hidden"} mt-4 space-y-4 pb-2 lg:block`}>
            <div className="grid gap-3 sm:grid-cols-4">
              <label className="block text-xs text-mute">{t("macro.all")}
                <select className="field mt-1 text-ink" value={macro} onChange={(e) => setP({ m: e.target.value || null, r: null })}>
                  <option value="">{t("all")}</option>{MACROS.map((m) => <option key={m.id} value={m.id}>{t(m.key)}</option>)}
                </select>
              </label>
              <label className="block text-xs text-mute">{t("region")}
                <select className="field mt-1 text-ink" value={rid} onChange={(e) => setP({ r: e.target.value || null })}>
                  <option value="">{t("all")}</option>{regionsInMacro.map((r) => <option key={r.id} value={r.id}>{regionName(r, lang)}</option>)}
                </select>
              </label>
              <label className="block text-xs text-mute">{t("sort")}
                <select className="field mt-1 text-ink" value={sort} onChange={(e) => setP({ sort: e.target.value === "region" ? null : e.target.value })}>
                  <option value="region">{t("sort.region")}</option><option value="name">{t("sort.name")}</option><option value="fit">{t("sort.fit")}</option>
                </select>
              </label>
              <div className="flex flex-col justify-end gap-1 text-sm">
                <label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={bm} onChange={(e) => setP({ bm: e.target.checked ? "1" : null })} className="h-4 w-4 accent-[#a8412a]" />{t("filter.month", { m: monthName(prefs.month, lang) })}</label>
                <label className="flex min-h-9 items-center gap-2"><input type="checkbox" checked={onlyImg} onChange={(e) => setP({ img: e.target.checked ? "1" : null })} className="h-4 w-4 accent-[#a8412a]" />{t("filter.img")}</label>
              </div>
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t("pref.interests")}>
              {INTERESTS.map((i) => (
                <button key={i} type="button" className="chip" aria-pressed={ints.includes(i)} onClick={() => setP({ i: (ints.includes(i) ? ints.filter((x) => x !== i) : [...ints, i]).join(",") || null })}>{t("int." + i)}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p role="status" aria-live="polite" className="text-sm text-mute">{t("results", { n: results.length, t: PLACES.length })}</p>
          {hasFilter && <button type="button" className="text-sm underline underline-offset-4" onClick={() => { setSp({}, { replace: true }); setLimit(PAGE); }}>{t("clear")}</button>}
        </div>

        {results.length === 0 ? (
          <div className="py-20 text-center"><p className="font-display text-3xl">{t("noresult")}</p><p className="mt-2 text-ink-2">{t("noresult.d")}</p></div>
        ) : view === "grid" ? (
          <div className="mt-6 columns-2 gap-4 sm:gap-6 md:columns-3 lg:columns-4">{shown.map((p) => <PlaceTile key={p.id} p={p} />)}</div>
        ) : (
          <ul className="mt-4">{shown.map((p) => <PlaceListRow key={p.id} p={p} />)}</ul>
        )}
        {shown.length < results.length && (
          <div className="mt-8 text-center"><button type="button" className="btn" onClick={() => setLimit((l) => l + PAGE)}>{t("more.n", { n: results.length - shown.length })}</button></div>
        )}
      </div>

      {basket.length > 0 && (
        <div role="region" aria-label={t("sel.bar")} className="fixed inset-x-0 bottom-0 z-40 border-t border-ink bg-ink text-paper">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2 sm:px-8">
            <p className="text-sm"><b>{basket.length}</b> {t("sel.count")}</p>
            <p role="status" aria-live="polite" className="min-w-0 flex-1 truncate text-xs text-paper/70">{msg}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className="btn btn-light !min-h-10" onClick={() => { const r = importToPlan(basket); setMsg(t("import.done", { a: r.added, s: r.skipped })); }}>{t("import.btn")}</button>
              <Link to="/chuyen-di" className="btn btn-light !min-h-10">{t("sel.view")} <Icon name="arrow" size={15} /></Link>
              <button type="button" className="px-2 text-sm underline underline-offset-4" onClick={() => { basketStore.set([]); setMsg(""); }}>{t("sel.clear")}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
