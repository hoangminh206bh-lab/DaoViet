"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { REGIONS, placeById, regionById, type IPlace } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { importSelection } from "@/lib/actions";
import { addSel, clearSel, removeFav, removeSel, toast, useFav, useSel, useTrips } from "@/lib/store";
import { Empty, FavBtn, Icon, PlaceCard, SelBtn } from "./ui";

function Grouped({ ids, render }: { ids: string[]; render: (p: IPlace) => React.ReactNode }) {
  const { rName } = useI18n();
  const groups = useMemo(() => REGIONS.map((r) => ({ r, items: ids.map(placeById).filter((p): p is IPlace => !!p && p.r === r.id) })).filter((g) => g.items.length), [ids]);
  return <>{groups.map(({ r, items }) => (<section key={r.id} style={{ marginBottom: 28 }}><h2 style={{ fontSize: "1.2rem", marginBottom: 12 }}>{rName(r)} <span className="small muted">· {items.length}</span></h2><div className="grid-cards">{items.map(render)}</div></section>))}</>;
}

export function FavoritesClient() {
  const { t } = useI18n();
  const fav = useFav();
  const sel = useSel();
  const notSel = fav.ids.filter((id) => !sel.ids.includes(id));
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("fav.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 18px" }}>{t("fav.lead")}</p>
      {fav.ids.length ? (
        <>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
            <button className="btn btn-sm" disabled={!notSel.length} onClick={() => { addSel(notSel); toast(t("toast.sel.bulk", { n: notSel.length })); }}>{t("fav.tosel", { n: notSel.length })}</button>
            <Link className="btn btn-ghost btn-sm" href="/da-chon">{t("nav.selected")} ({sel.ids.length})</Link>
          </div>
          <Grouped ids={fav.ids} render={(p) => <div key={p.id}><PlaceCard p={p} /><button className="btn btn-ghost btn-sm" style={{ marginTop: 6, width: "100%" }} onClick={() => removeFav(p.id)}>{t("fav.remove")}</button></div>} />
        </>
      ) : <Empty title={t("fav.empty")}><p>{t("fav.empty.hint")}</p><Link className="btn btn-sm" style={{ marginTop: 14 }} href="/kham-pha">{t("nav.explore")}</Link></Empty>}
    </div>
  );
}

export function SelectionClient() {
  const { t } = useI18n();
  const sel = useSel();
  const fav = useFav();
  const trips = useTrips();
  const [target, setTarget] = useState<string>("");
  const [report, setReport] = useState<string | null>(null);
  const favNot = fav.ids.filter((id) => !sel.ids.includes(id));
  const tgt = target || trips.activeId || "new";
  const doImport = () => {
    const name = t("planner.default.name", { n: trips.trips.length + 1 });
    const r = importSelection(tgt === "none" ? "new" : tgt, sel.ids, name);
    setReport(t("planner.report", { a: r.added, b: r.skipped, c: r.failed.length }) + (sel.ids.length ? "" : ""));
  };
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("sel.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 18px" }}>{t("sel.lead")}</p>
      {report ? <p className="okmsg" role="status" style={{ marginBottom: 16 }}>{report} <Link href="/lich-trinh">{t("sel.open.planner")}</Link></p> : null}
      {sel.ids.length ? (
        <>
          <div className="card" style={{ marginBottom: 22 }}>
            <h2 style={{ fontSize: "1.1rem", marginBottom: 10 }}>{t("sel.import.title", { n: sel.ids.length })}</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <label className="lbl" htmlFor="tg" style={{ margin: 0 }}>{t("sel.target")}</label>
              <select id="tg" className="field" style={{ width: "auto", minWidth: 220 }} value={tgt} onChange={(e) => setTarget(e.target.value)}>
                <option value="new">{t("sel.target.new")}</option>
                {trips.trips.map((x) => <option key={x.id} value={x.id}>{x.name || t("planner.untitled")}</option>)}
              </select>
              <button className="btn btn-accent btn-sm" onClick={doImport}>{t("sel.import")}</button>
              <button className="btn btn-ghost btn-sm" onClick={() => { clearSel(); toast(t("toast.sel.cleared")); }}>{t("sel.clear")}</button>
              {favNot.length ? <button className="btn btn-ghost btn-sm" onClick={() => { addSel(favNot); toast(t("toast.sel.bulk", { n: favNot.length })); }}>{t("fav.tosel", { n: favNot.length })}</button> : null}
            </div>
          </div>
          <Grouped ids={sel.ids} render={(p) => <div key={p.id}><PlaceCard p={p} /><button className="btn btn-ghost btn-sm" style={{ marginTop: 6, width: "100%" }} onClick={() => removeSel([p.id])}><Icon n="trash" s={16} />{t("sel.remove")}</button></div>} />
        </>
      ) : (
        <Empty title={t("sel.empty")}><p>{t("sel.empty.hint")}</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap", marginTop: 14 }}><Link className="btn btn-sm" href="/kham-pha">{t("nav.explore")}</Link>{favNot.length ? <button className="btn btn-ghost btn-sm" onClick={() => addSel(favNot)}>{t("fav.tosel", { n: favNot.length })}</button> : null}</div>
        </Empty>
      )}
      <span className="sr-only">{regionById("ha-noi")?.name}<FavBtn id="x" /><SelBtn id="x" /></span>
    </div>
  );
}
