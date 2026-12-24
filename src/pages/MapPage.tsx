import { lazy, Suspense, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLang, useT } from "@/lib/i18n";
import { PLACES, REGIONS, MACROS, thumb, placeById, placeName, regionById, regionName, hasCoords } from "@/lib/data";
import { basketStore, favStore, planStore, plannedIds } from "@/lib/store";
import { FavButton, Img, Notice, SelectButton } from "@/components/ui";

const LeafletMap = lazy(() => import("@/components/LeafletMap"));
const MACRO_COLOR = { bac: "#2e6f66", trung: "#b8862f", nam: "#3a5f9a" } as const;

export default function MapPage() {
  const t = useT();
  const lang = useLang();
  const [sp, setSp] = useSearchParams();
  const fav = favStore.use(), basket = basketStore.use(), plan = planStore.use();
  const rid = sp.get("r") || "";
  const macro = sp.get("m") || "";
  const layer = sp.get("l") || "all";
  const sel = sp.get("p") || "";
  const setP = (patch: Record<string, string | null>) => {
    const n = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) (v ? n.set(k, v) : n.delete(k));
    setSp(n, { replace: true });
  };
  useEffect(() => { document.title = t("nav.map") + " — Dạo Việt"; }, [t]);
  const planned = useMemo(() => plannedIds(plan), [plan]);
  const visible = useMemo(() => PLACES.filter((p) => {
    const r = regionById(p.r)!;
    if (rid && p.r !== rid) return false;
    if (macro && r.macro !== macro) return false;
    if (layer === "fav" && !fav.includes(p.id)) return false;
    if (layer === "sel" && !basket.includes(p.id)) return false;
    if (layer === "plan" && !planned.has(p.id)) return false;
    return true;
  }), [rid, macro, layer, fav, basket, planned]);
  const withCoords = visible.filter(hasCoords);
  const noCoords = visible.length - withCoords.length;
  const totalNo = PLACES.filter((p) => !hasCoords(p)).length;
  const points = useMemo(() => withCoords.map((p) => ({ id: p.id, lat: p.lat!, lng: p.lng!, label: placeName(p, lang), color: MACRO_COLOR[regionById(p.r)!.macro], active: p.id === sel })), [withCoords, lang, sel]);
  const cur = sel ? placeById(sel) : null;

  return (
    <div className="pt-16">
      <div className="mx-auto max-w-[1500px] px-4 pb-3 pt-6 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-4xl font-light leading-none sm:text-6xl">{t("map.title")}</h1>
          <p className="text-sm text-mute" role="status" aria-live="polite">{t("map.count", { n: withCoords.length })}</p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <select aria-label={t("macro.all")} className="field !w-auto" value={macro} onChange={(e) => setP({ m: e.target.value || null, r: null })}>
            <option value="">{t("macro.all")}</option>{MACROS.map((m) => <option key={m.id} value={m.id}>{t(m.key)}</option>)}
          </select>
          <select aria-label={t("region")} className="field !w-auto" value={rid} onChange={(e) => setP({ r: e.target.value || null })}>
            <option value="">{t("region.all")}</option>{REGIONS.filter((r) => !macro || r.macro === macro).map((r) => <option key={r.id} value={r.id}>{regionName(r, lang)}</option>)}
          </select>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("map.layer")}>
            {([["all", "map.l.all"], ["fav", "map.l.fav"], ["sel", "map.l.sel"], ["plan", "map.l.plan"]] as const).map(([k, l]) => (
              <button key={k} type="button" className="chip" aria-pressed={layer === k} onClick={() => setP({ l: k === "all" ? null : k })}>{t(l)}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-[1500px] gap-0 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="relative">
          <Suspense fallback={<div className="skeleton h-[60svh] bg-line lg:h-[calc(100svh-12rem)]" />}>
            <LeafletMap className="h-[58svh] min-h-[360px] lg:h-[calc(100svh-12rem)]" points={points} fitKey={`${rid}|${macro}|${layer}`} onSelect={(id) => setP({ p: id })} />
          </Suspense>
          <div className="absolute left-14 top-3 z-[500] rounded bg-paper/95 px-2.5 py-1.5 text-xs shadow">
            {MACROS.map((m) => <span key={m.id} className="mr-3 inline-flex items-center gap-1"><i className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: MACRO_COLOR[m.id] }} />{t(m.key)}</span>)}
          </div>
          {cur && (
            <div className="absolute inset-x-3 bottom-8 z-[500] mx-auto flex max-w-md items-center gap-3 rounded-lg bg-paper p-2 shadow-xl">
              <Img src={cur.img ? thumb(cur.id) : null} alt="" className="h-16 w-20 shrink-0 rounded" tint="#d8cfbd" />
              <div className="min-w-0 flex-1">
                <Link to={`/dia-danh/${cur.id}`} className="font-display block truncate text-lg leading-tight underline-offset-2 hover:underline">{placeName(cur, lang)}</Link>
                <p className="truncate text-xs text-mute">{regionName(regionById(cur.r)!, lang)} · {t("coords.type." + (cur.cs || "area_reference"))}</p>
              </div>
              <FavButton id={cur.id} /><SelectButton id={cur.id} />
              <button type="button" aria-label={t("close")} className="h-11 w-8 text-xl" onClick={() => setP({ p: null })}>×</button>
            </div>
          )}
        </div>
        <aside className="max-h-[60svh] overflow-y-auto border-t border-line p-4 lg:max-h-[calc(100svh-12rem)] lg:border-l lg:border-t-0" aria-label={t("map.list")}>
          <Notice>{t("map.note", { n: totalNo })}</Notice>
          {noCoords > 0 && <p className="mt-2 text-xs text-mute">{t("map.hidden", { n: noCoords })}</p>}
          <ul className="mt-3 divide-y divide-line">
            {withCoords.map((p) => (
              <li key={p.id}>
                <button type="button" onClick={() => setP({ p: p.id })} aria-pressed={p.id === sel} className={`flex min-h-11 w-full items-center gap-2 px-1 py-2 text-left text-sm hover:bg-paper-2 ${p.id === sel ? "bg-paper-2 font-semibold" : ""}`}>
                  <i className="inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: MACRO_COLOR[regionById(p.r)!.macro] }} />
                  <span className="min-w-0 flex-1 truncate">{placeName(p, lang)}</span><span className="shrink-0 text-xs text-mute">{regionName(regionById(p.r)!, lang)}</span>
                </button>
              </li>
            ))}
          </ul>
          {withCoords.length === 0 && <p className="py-6 text-center text-sm text-mute">{t("noresult")}</p>}
        </aside>
      </div>
    </div>
  );
}
