"use client";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo } from "react";
import { INTERESTS, MACROS, MONTHS, PLACES, REGIONS, regionById } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { sess } from "@/lib/store";
import { PlaceCard, Empty } from "./ui";
import { RegionCard } from "./HomeClient";

/** Lưu vị trí cuộn trước khi rời danh sách; khôi phục khi quay lại đúng URL. */
export function useScrollRestore(key: string, ready: boolean) {
  useEffect(() => {
    if (!ready) return;
    const saved = sess.get<{ url: string; y: number; at: number } | null>("restore:" + key, null);
    if (saved && saved.url === window.location.pathname + window.location.search && Date.now() - saved.at < 30 * 60 * 1000) {
      requestAnimationFrame(() => window.scrollTo(0, saved.y));
      sess.set("restore:" + key, null);
    }
  }, [key, ready]);
  return () => sess.set("restore:" + key, { url: window.location.pathname + window.location.search, y: window.scrollY, at: Date.now() });
}

const csv = (s: string | null) => (s ? s.split(",").filter(Boolean) : []);
function Body() {
  const { t, rName } = useI18n();
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const macro = sp.get("macro") ?? "", regs = csv(sp.get("r")), ints = csv(sp.get("i")), dur = sp.get("d") ?? "", bud = sp.get("b") ?? "", mon = Number(sp.get("m") || 0), walk = sp.get("w") ?? "", comp = sp.get("c") ?? "";
  const shown = Number(sp.get("n") || 24);
  const set = (patch: Record<string, string | null>) => {
    const u = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) { if (v) u.set(k, v); else u.delete(k); }
    if (!("n" in patch)) u.delete("n");
    router.replace(`${path}${u.toString() ? "?" + u : ""}`, { scroll: false });
  };
  const toggle = (k: string, cur: string[], v: string) => set({ [k]: (cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]).join(",") || null });
  const list = useMemo(() => PLACES.filter((p) => {
    const r = regionById(p.r)!;
    if (macro && r.macro !== macro) return false;
    if (regs.length && !regs.includes(p.r)) return false;
    if (ints.length && !ints.every((i) => p.i.includes(i) || (i === "ve-dem" && p.t.includes("dem")))) return false;
    if (dur === "half" && p.d > 120) return false;
    if (dur === "day" && (p.d <= 120 || p.d > 360)) return false;
    if (dur === "multi" && p.d <= 360) return false;
    if (bud === "low" && r.day > 900000) return false;
    if (bud === "mid" && (r.day <= 900000 || r.day > 1200000)) return false;
    if (bud === "high" && r.day <= 1200000) return false;
    if (mon && !r.bestM.includes(mon)) return false;
    if (walk && p.w !== Number(walk)) return false;
    if (comp === "family" && (p.w === 3 || !(p.i.includes("gia-dinh") || p.i.includes("vui-choi") || p.i.includes("thien-nhien")))) return false;
    if (comp === "couple" && !p.i.includes("lang-man") && !p.i.includes("yen-tinh")) return false;
    if (comp === "friends" && !(p.i.includes("vui-choi") || p.i.includes("phieu-luu") || p.i.includes("ve-dem") || p.i.includes("chup-anh"))) return false;
    if (comp === "elderly" && p.w === 3) return false;
    return true;
  }), [macro, regs, ints, dur, bud, mon, walk, comp]);
  const save = useScrollRestore("explore", true);
  const active = !!(macro || regs.length || ints.length || dur || bud || mon || walk || comp);
  const Row = ({ label, children }: { label: string; children: React.ReactNode }) => <div style={{ marginBottom: 14 }}><div className="lbl">{label}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div></div>;
  const regionOptions = REGIONS.filter((r) => !macro || r.macro === macro);
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("explore.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 22px" }}>{t("explore.lead")}</p>
      <details className="card" open style={{ marginBottom: 20 }}>
        <summary style={{ fontWeight: 600 }}>{t("explore.filters")}{active ? ` · ${t("explore.active")}` : ""}</summary>
        <div style={{ marginTop: 14 }}>
          <Row label={t("explore.macro")}>{MACROS.map((m) => <button key={m.id} className="chip" aria-pressed={macro === m.id} onClick={() => set({ macro: macro === m.id ? null : m.id, r: null })}>{t(m.key)}</button>)}</Row>
          <Row label={t("explore.region")}>{regionOptions.map((r) => <button key={r.id} className="chip" aria-pressed={regs.includes(r.id)} onClick={() => toggle("r", regs, r.id)}>{rName(r)}</button>)}</Row>
          <Row label={t("explore.type")}>{INTERESTS.map((x) => <button key={x.id} className="chip" aria-pressed={ints.includes(x.id)} onClick={() => toggle("i", ints, x.id)}>{t(x.key)}</button>)}</Row>
          <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))" }}>
            <div><label className="lbl" htmlFor="fd">{t("explore.duration")}</label><select id="fd" className="field" value={dur} onChange={(e) => set({ d: e.target.value || null })}><option value="">{t("any")}</option><option value="half">{t("dur.half")}</option><option value="day">{t("dur.day")}</option><option value="multi">{t("dur.multi")}</option></select></div>
            <div><label className="lbl" htmlFor="fb">{t("explore.budget")}</label><select id="fb" className="field" value={bud} onChange={(e) => set({ b: e.target.value || null })}><option value="">{t("any")}</option><option value="low">{t("budget.low")}</option><option value="mid">{t("budget.mid")}</option><option value="high">{t("budget.high")}</option></select></div>
            <div><label className="lbl" htmlFor="fm">{t("explore.month")}</label><select id="fm" className="field" value={mon || ""} onChange={(e) => set({ m: e.target.value || null })}><option value="">{t("any")}</option>{MONTHS.map((m) => <option key={m} value={m}>{t("month")} {m}</option>)}</select></div>
            <div><label className="lbl" htmlFor="fw">{t("explore.walk")}</label><select id="fw" className="field" value={walk} onChange={(e) => set({ w: e.target.value || null })}><option value="">{t("any")}</option><option value="1">{t("walk.1")}</option><option value="2">{t("walk.2")}</option><option value="3">{t("walk.3")}</option></select></div>
            <div><label className="lbl" htmlFor="fc">{t("explore.with")}</label><select id="fc" className="field" value={comp} onChange={(e) => set({ c: e.target.value || null })}><option value="">{t("any")}</option>{["solo", "couple", "friends", "family", "elderly"].map((c) => <option key={c} value={c}>{t("who." + c)}</option>)}</select></div>
          </div>
          <div style={{ marginTop: 16 }}><button className="btn btn-ghost btn-sm" disabled={!active} onClick={() => router.replace(path, { scroll: false })}>{t("explore.reset")}</button></div>
        </div>
      </details>
      <p role="status" aria-live="polite" className="muted" style={{ marginBottom: 14 }}>{t("explore.count", { n: list.length })}</p>
      {list.length ? (
        <div onClickCapture={save}>
          <div className="grid-cards">{list.slice(0, shown).map((p) => <PlaceCard key={p.id} p={p} />)}</div>
          {shown < list.length ? <div style={{ textAlign: "center", marginTop: 24 }}><button className="btn btn-ghost" onClick={() => set({ n: String(shown + 24) })}>{t("explore.more", { n: list.length - shown })}</button></div> : null}
        </div>
      ) : <Empty title={t("explore.none")}><p>{t("explore.none.hint")}</p><button className="btn btn-sm" style={{ marginTop: 14 }} onClick={() => router.replace(path, { scroll: false })}>{t("explore.reset")}</button></Empty>}
    </div>
  );
}
export default function ExploreClient() { return <Suspense fallback={<div className="wrap section"><div className="skeleton" style={{ height: 320, borderRadius: 14 }} /></div>}><Body /></Suspense>; }

export function RegionsIndex() {
  const { t } = useI18n();
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("regions.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 26px" }}>{t("regions.lead")}</p>
      {MACROS.map((m) => (
        <section key={m.id} style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: "1.35rem", marginBottom: 14 }}>{t(m.key)}</h2>
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,300px),1fr))" }}>
            {REGIONS.filter((r) => r.macro === m.id).map((r) => <div key={r.id}><RegionCard r={r} big /><p className="small muted" style={{ marginTop: 6 }}>{t("regions.count", { n: PLACES.filter((p) => p.r === r.id).length })}</p></div>)}
          </div>
        </section>
      ))}
      <p><Link className="btn btn-ghost" href="/so-sanh">{t("nav.compare")}</Link></p>
    </div>
  );
}
