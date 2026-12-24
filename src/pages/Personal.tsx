import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLang, useT } from "@/lib/i18n";
import { PLACES, REGIONS, placeById, placeName, regionName } from "@/lib/data";
import { basketStore, favStore, journalStore, newId, sortedByRegion, visitedStore, toggleIn } from "@/lib/store";
import { Notice, PageTitle } from "@/components/ui";
import { PlaceListRow } from "./Explore";

export function Favorites() {
  const t = useT();
  const fav = favStore.use();
  const basket = basketStore.use();
  const [msg, setMsg] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  useEffect(() => { document.title = t("nav.fav") + " — Dạo Việt"; }, [t]);
  const ids = sortedByRegion(fav);
  const toAdd = ids.filter((i) => !basket.includes(i));
  return (
    <>
      <PageTitle eyebrow={t("fav.k")} title={t("fav.title")} sub={t("fav.sub")} />
      <div className="mx-auto max-w-4xl px-5 pb-10 sm:px-8">
        {ids.length === 0 ? (
          <div className="py-12 text-center"><p className="font-display text-3xl">{t("fav.empty")}</p><p className="mx-auto mt-2 max-w-md text-ink-2">{t("fav.empty.d")}</p><Link to="/dia-danh" className="btn btn-solid mt-6">{t("nav.explore")}</Link></div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn" disabled={!toAdd.length} onClick={() => { basketStore.set((b) => [...new Set([...b, ...ids])]); setMsg(t("fav.tosel.done", { n: toAdd.length })); }}>{t("fav.tosel", { n: toAdd.length })}</button>
              <Link to="/chuyen-di" className="btn">{t("nav.trip")}</Link>
              {confirmClear ? (
                <span className="inline-flex flex-wrap items-center gap-2 text-sm">
                  <span className="text-ink-2">{t("fav.clear.confirm")}</span>
                  <button type="button" className="btn btn-solid !min-h-9 !px-3 text-xs" onClick={() => { favStore.set([]); setConfirmClear(false); }}>{t("confirm.yes")}</button>
                  <button type="button" className="btn !min-h-9 !px-3 text-xs" onClick={() => setConfirmClear(false)}>{t("cancel")}</button>
                </span>
              ) : (
                <button type="button" className="text-sm underline underline-offset-4" onClick={() => setConfirmClear(true)}>{t("fav.clear")}</button>
              )}
            </div>
            <p role="status" aria-live="polite" className="mt-2 min-h-6 text-sm text-seal">{msg}</p>
            <p className="mb-2 text-sm text-mute">{t("fav.note")}</p>
            <ul>{ids.map((i) => <PlaceListRow key={i} p={placeById(i)!} />)}</ul>
          </>
        )}
      </div>
    </>
  );
}

export function Journal() {
  const t = useT();
  const lang = useLang();
  const visited = visitedStore.use();
  const entries = journalStore.use();
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ date: today, place: "", title: "", text: "", mark: true });
  const [err, setErr] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  useEffect(() => { document.title = t("nav.journal") + " — Dạo Việt"; }, [t]);
  const byRegion = useMemo(() => REGIONS.map((r) => ({ r, total: PLACES.filter((p) => p.r === r.id).length, got: PLACES.filter((p) => p.r === r.id && visited.includes(p.id)).length })), [visited]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.text.trim().length < 3) { setErr(t("journal.err")); return; }
    setErr("");
    if (edit) journalStore.set((l) => l.map((x) => (x.id === edit ? { ...x, date: f.date, place: f.place, title: f.title.trim(), text: f.text.trim() } : x)));
    else journalStore.set((l) => [{ id: newId(), date: f.date, place: f.place, title: f.title.trim(), text: f.text.trim() }, ...l]);
    if (f.place && f.mark && !visited.includes(f.place)) visitedStore.set((v) => [...v, f.place]);
    setEdit(null);
    setF({ date: today, place: "", title: "", text: "", mark: true });
  };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: "daoviet", version: 2, visited, entries }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "daoviet-nhat-ky.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <>
      <PageTitle eyebrow={t("journal.k")} title={t("journal.title")} sub={t("journal.sub")} />
      <div className="mx-auto grid max-w-6xl gap-14 px-5 pb-10 sm:px-8 lg:grid-cols-[1fr_380px]">
        <div>
          <h2 className="eyebrow border-b border-ink pb-2">{t("journal.write")}</h2>
          <form onSubmit={submit} className="mt-4 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm">{t("journal.date")}<input type="date" className="field mt-1" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
              <label className="block text-sm">{t("journal.place")}
                <select className="field mt-1" value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })}>
                  <option value="">—</option>
                  {REGIONS.map((r) => <optgroup key={r.id} label={regionName(r, lang)}>{PLACES.filter((p) => p.r === r.id).map((p) => <option key={p.id} value={p.id}>{placeName(p, lang)}</option>)}</optgroup>)}
                </select>
              </label>
            </div>
            <label className="block text-sm">{t("journal.etitle")}<input className="field mt-1" maxLength={120} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
            <label className="block text-sm">{t("journal.text")}<textarea className="field mt-1 min-h-32" maxLength={4000} value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} aria-invalid={!!err} /></label>
            {f.place && <label className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#a8412a]" checked={f.mark} onChange={(e) => setF({ ...f, mark: e.target.checked })} />{t("journal.mark")}</label>}
            {err && <p role="alert" className="text-sm text-seal">{err}</p>}
            <div className="flex gap-3"><button className="btn btn-solid" type="submit">{edit ? t("save") : t("journal.add")}</button>{edit && <button type="button" className="btn" onClick={() => { setEdit(null); setF({ date: today, place: "", title: "", text: "", mark: true }); }}>{t("cancel")}</button>}</div>
          </form>
          <div className="mt-12 flex items-center justify-between border-b border-ink pb-2"><h2 className="eyebrow">{t("journal.entries")} ({entries.length})</h2>{entries.length > 0 && <button type="button" className="text-sm underline underline-offset-4" onClick={exportJson}>{t("journal.export")}</button>}</div>
          {entries.length === 0 && <p className="py-8 text-ink-2">{t("journal.empty")}</p>}
          <ul>
            {entries.map((e) => {
              const p = e.place ? placeById(e.place) : null;
              return (
                <li key={e.id} className="border-b border-line py-5">
                  <p className="text-xs text-mute">{e.date}{p && <> · <Link className="underline" to={`/dia-danh/${p.id}`}>{placeName(p, lang)}</Link></>}</p>
                  {e.title && <h3 className="font-display mt-1 text-2xl">{e.title}</h3>}
                  <p className="mt-1 whitespace-pre-line text-[15px]">{e.text}</p>
                  <div className="mt-2 flex gap-4 text-sm">
                    <button type="button" className="min-h-9 underline underline-offset-4" onClick={() => { setEdit(e.id); setF({ date: e.date, place: e.place, title: e.title, text: e.text, mark: false }); window.scrollTo({ top: 200, behavior: "smooth" }); }}>{t("edit")}</button>
                    {confirmDel === e.id ? (
                      <span className="inline-flex flex-wrap items-center gap-2">
                        <span className="text-ink-2">{t("journal.del.confirm")}</span>
                        <button type="button" className="btn btn-solid !min-h-9 !px-3 text-xs" onClick={() => { journalStore.set((l) => l.filter((x) => x.id !== e.id)); setConfirmDel(null); }}>{t("confirm.yes")}</button>
                        <button type="button" className="btn !min-h-9 !px-3 text-xs" onClick={() => setConfirmDel(null)}>{t("cancel")}</button>
                      </span>
                    ) : (
                      <button type="button" className="min-h-9 underline underline-offset-4" onClick={() => setConfirmDel(e.id)}>{t("delete")}</button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <aside aria-label={t("journal.collection")}>
          <h2 className="eyebrow border-b border-ink pb-2">{t("journal.collection")}</h2>
          <p className="font-display mt-4 text-6xl">{visited.length}<span className="text-2xl text-mute"> / {PLACES.length}</span></p>
          <p className="text-sm text-ink-2">{t("journal.collection.d")}</p>
          <ul className="mt-5 space-y-2">
            {byRegion.filter((x) => x.got > 0).map(({ r, total, got }) => (
              <li key={r.id}><Link to={`/vung/${r.id}`} className="block text-sm"><span className="flex justify-between"><span>{regionName(r, lang)}</span><span className="tabular-nums text-mute">{got}/{total}</span></span><span className="mt-1 block h-1 bg-line"><span className="block h-full" style={{ width: `${(got / total) * 100}%`, background: r.theme[1] }} /></span></Link></li>
            ))}
          </ul>
          {visited.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {sortedByRegion(visited).map((i) => <span key={i} className="inline-flex items-center rounded-full border border-line pl-3 text-xs"><Link to={`/dia-danh/${i}`} className="py-2">{placeName(placeById(i)!, lang)}</Link><button type="button" aria-label={t("visited.remove")} className="h-9 w-9" onClick={() => toggleIn(visitedStore, i)}>×</button></span>)}
            </div>
          )}
          {visited.length === 0 && <div className="mt-4"><Notice>{t("journal.collection.empty")}</Notice></div>}
        </aside>
      </div>
    </>
  );
}

