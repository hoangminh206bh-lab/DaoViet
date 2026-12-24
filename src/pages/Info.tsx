import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useLang, useT } from "@/lib/i18n";
import { PLACES, REGIONS, loadCredits, norm, placeById, placeName, regionById, regionName, type CreditRow } from "@/lib/data";
import { Img, Notice, PageTitle } from "@/components/ui";

const REPO = "https://github.com/hoangminh206bh-lab/DaoViet";

export function Feedback() {
  const t = useT();
  const lang = useLang();
  const [f, setF] = useState({ type: "idea", place: "", name: "", msg: "" });
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [readyUrl, setReadyUrl] = useState("");
  useEffect(() => { document.title = t("nav.feedback") + " — Dạo Việt"; }, [t]);
  const body = () => `**${t("fb.type")}:** ${t("fb.type." + f.type)}\n${f.place ? `**${t("fb.place")}:** ${placeName(placeById(f.place)!, lang)} (${f.place})\n` : ""}${f.name ? `**${t("fb.name")}:** ${f.name}\n` : ""}\n${f.msg.trim()}\n\n---\nDạo Việt preview · lang=${lang}`;
  const valid = () => { if (f.msg.trim().length < 10) { setErr(t("fb.err")); setReadyUrl(""); return false; } setErr(""); return true; };
  const issueUrl = `${REPO}/issues/new?title=${encodeURIComponent("[" + t("fb.type." + f.type) + "] " + f.msg.trim().slice(0, 60))}&body=${encodeURIComponent(body())}`;
  const prepare = () => {
    if (!valid()) return;
    setReadyUrl(issueUrl);
    setInfo(t("fb.opened"));
  };
  const copy = async () => {
    if (!valid()) return;
    try { await navigator.clipboard.writeText(body()); setInfo(t("fb.copied")); } catch { setInfo(t("plan.copy.fail")); }
  };
  return (
    <>
      <PageTitle eyebrow={t("nav.feedback")} title={t("fb.title")} sub={t("fb.sub")} />
      <div className="mx-auto max-w-2xl px-5 pb-10 sm:px-8">
        <Notice tone="warn">{t("fb.honest")}</Notice>
        <form className="mt-6 space-y-4" noValidate onSubmit={(e) => { e.preventDefault(); prepare(); }}>
          <label className="block text-sm">{t("fb.type")}
            <select className="field mt-1" value={f.type} onChange={(e) => { setF({ ...f, type: e.target.value }); setReadyUrl(""); }}>{["idea", "data", "photo", "bug"].map((k) => <option key={k} value={k}>{t("fb.type." + k)}</option>)}</select>
          </label>
          <label className="block text-sm">{t("fb.place")}
            <select className="field mt-1" value={f.place} onChange={(e) => { setF({ ...f, place: e.target.value }); setReadyUrl(""); }}>
              <option value="">—</option>
              {REGIONS.map((r) => <optgroup key={r.id} label={regionName(r, lang)}>{PLACES.filter((p) => p.r === r.id).map((p) => <option key={p.id} value={p.id}>{placeName(p, lang)}</option>)}</optgroup>)}
            </select>
          </label>
          <label className="block text-sm">{t("fb.name")}<input className="field mt-1" maxLength={80} value={f.name} onChange={(e) => { setF({ ...f, name: e.target.value }); setReadyUrl(""); }} autoComplete="name" /></label>
          <label className="block text-sm">{t("fb.msg")}<textarea className="field mt-1 min-h-40" maxLength={3000} value={f.msg} onChange={(e) => { setF({ ...f, msg: e.target.value }); setReadyUrl(""); }} aria-invalid={!!err} aria-describedby="fb-err" /></label>
          <p id="fb-err" role="alert" className="min-h-5 text-sm text-seal">{err}</p>
          <div className="flex flex-wrap gap-3">
            {f.msg.trim().length >= 10 ? (
              <a href={issueUrl} target="_blank" rel="noreferrer" className="btn btn-solid" onClick={() => setInfo(t("fb.opened"))}>{t("fb.open")} ↗</a>
            ) : (
              <button type="submit" className="btn btn-solid">{t("fb.open")}</button>
            )}
            <button type="button" className="btn" onClick={copy}>{t("fb.copy")}</button>
          </div>
          <p role="status" aria-live="polite" className="min-h-6 text-sm text-ink-2">
            {info}{readyUrl && <> · <a className="underline" href={readyUrl} target="_blank" rel="noreferrer">GitHub ↗</a></>}
          </p>
        </form>
      </div>
    </>
  );
}

export function Credits() {
  const t = useT();
  const lang = useLang();
  const [rows, setRows] = useState<CreditRow[] | null>(null);
  const [err, setErr] = useState(false);
  const [q, setQ] = useState("");
  const [n, setN] = useState(0);
  useEffect(() => { document.title = t("nav.credits") + " — Dạo Việt"; }, [t]);
  useEffect(() => { let live = true; setErr(false); loadCredits().then((r) => live && setRows(r)).catch(() => live && setErr(true)); return () => { live = false; }; }, [n]);
  const list = useMemo(() => {
    if (!rows) return [];
    const nq = norm(q);
    return rows.filter((r) => !nq || norm([r.name, r.author || "", r.license || "", regionById(r.region)?.name || ""].join(" ")).includes(nq));
  }, [rows, q]);
  const coordTypes = useMemo(() => { const m: Record<string, number> = {}; PLACES.forEach((p) => { const k = p.cs || "none"; m[k] = (m[k] || 0) + 1; }); return m; }, []);
  const licenses = useMemo(() => { const m: Record<string, number> = {}; (rows || []).forEach((r) => (m[r.license || "?"] = (m[r.license || "?"] || 0) + 1)); return Object.entries(m).sort((a, b) => b[1] - a[1]); }, [rows]);
  return (
    <>
      <PageTitle eyebrow={t("nav.credits")} title={t("cr.title")} sub={t("cr.sub")} />
      <div className="mx-auto max-w-6xl px-5 pb-10 sm:px-8">
        <section className="grid gap-10 md:grid-cols-2" aria-label={t("cr.data")}>
          <div>
            <h2 className="eyebrow border-b border-ink pb-2">{t("cr.data")}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-[15px]">
              <li>{t("cr.d1")} <a className="underline" href={REPO} target="_blank" rel="noreferrer">{REPO.replace("https://", "")}</a></li>
              <li>{t("cr.d2", { p: PLACES.length })}</li>
              <li>{t("cr.d3")} <a className="underline" href="https://commons.wikimedia.org" target="_blank" rel="noreferrer">Wikimedia Commons</a></li>
              <li>{t("cr.d4")} <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a> · <a className="underline" href="https://leafletjs.com" target="_blank" rel="noreferrer">Leaflet</a></li>
              <li>{t("cr.d5")}</li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow border-b border-ink pb-2">{t("cr.coords")}</h2>
            <dl className="mt-3 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 text-sm">
              {Object.entries(coordTypes).map(([k, v]) => <div key={k} className="contents"><dt>{k === "none" ? t("coords.none") : t("coords.type." + k)}</dt><dd className="tabular-nums">{v}</dd></div>)}
            </dl>
            <p className="mt-3 text-xs text-mute">{t("cr.coords.d")}</p>
          </div>
        </section>
        <section className="mt-14" aria-labelledby="cr-img">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-ink pb-2">
            <h2 id="cr-img" className="eyebrow">{t("cr.images")} {rows ? `(${rows.length})` : ""}</h2>
            <label className="sr-only" htmlFor="crq">{t("search")}</label>
            <input id="crq" type="search" className="field !w-64 max-w-full" placeholder={t("search")} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          {rows && <p className="mt-3 text-xs text-mute">{licenses.map(([l, c]) => `${l}: ${c}`).join(" · ")}</p>}
          {err && <div className="mt-4"><Notice tone="warn">{t("err.detail")} <button className="underline" type="button" onClick={() => setN((x) => x + 1)}>{t("retry")}</button></Notice></div>}
          {!rows && !err && <p className="skeleton py-8 text-mute">{t("loading")}</p>}
          <ul className="mt-2">
            {list.map((r, i) => (
              <li key={r.file + i} className="grid grid-cols-[72px_1fr] gap-4 border-b border-line py-3 sm:grid-cols-[96px_1fr_1fr]">
                <Img src={`./img/${r.file}`} alt="" className="h-14 w-[72px] rounded-sm sm:h-16 sm:w-24" tint="#d8cfbd" />
                <div className="min-w-0 text-sm"><Link to={`/dia-danh/${r.id}`} className="font-medium underline underline-offset-2">{placeName(placeById(r.id) || { n: r.name, nm: {} }, lang)}</Link><p className="text-xs text-mute">{regionName(regionById(r.region)!, lang)}</p></div>
                <div className="col-span-2 min-w-0 text-xs text-ink-2 sm:col-span-1">
                  <p>{t("photo")}: <b>{r.author || "—"}</b> · {r.licenseUrl ? <a className="underline" href={r.licenseUrl} target="_blank" rel="noreferrer">{r.license}</a> : r.license}</p>
                  {r.sourceUrl && <p className="truncate"><a className="underline" href={r.sourceUrl} target="_blank" rel="noreferrer">{t("source")} ↗</a></p>}
                  {r.modification && <p className="text-mute">{r.modification}</p>}
                </div>
              </li>
            ))}
          </ul>
          {rows && list.length === 0 && <p className="py-6 text-center text-mute">{t("noresult")}</p>}
        </section>
      </div>
    </>
  );
}
