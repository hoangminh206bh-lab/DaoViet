"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PLACES, REGIONS, AREAS, INTERESTS, WHO, MONTHS, regionById, budgetLabel, type Place } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { search } from "@/lib/search";
import { Chip, Empty, PlaceCard } from "@/components/ui";
import { MapCanvas } from "./MapView";

type F = { q: string; reg: string[]; area: string; int: string[]; who: string; month: number; dur: string; bud: number; walk: number; photo: boolean; night: boolean; view: "list" | "map" };
const E: F = { q: "", reg: [], area: "", int: [], who: "", month: 0, dur: "", bud: 0, walk: 0, photo: false, night: false, view: "list" };
const KEY = "daoviet:explore";

export function applyFilters(f: F, qIds: Set<string> | null): Place[] {
  return PLACES.filter((p) => {
    const r = regionById[p.r];
    if (qIds && !qIds.has(p.id)) return false; if (f.reg.length && !f.reg.includes(p.r)) return false; if (f.area && r.a !== f.area) return false;
    if (f.int.length && !f.int.every((i) => p.i.includes(i))) return false; if (f.who && !p.who.includes(f.who)) return false;
    if (f.month && p.m && !p.m.includes(f.month)) return false;
    if (f.dur === "half" && p.h > 3) return false; if (f.dur === "day" && p.h > 8) return false; if (f.dur === "multi" && p.h <= 8) return false;
    if (f.bud && r.bud > f.bud) return false; if (f.walk && p.w > f.walk) return false; if (f.photo && !p.img) return false; if (f.night && !p.i.includes("ve-dem")) return false;
    return true;
  });
}
export default function Explore() {
  const { t, rn, tx } = useI18n(); const sp = useSearchParams(); const seen = useStore((s) => s.seenPlaces);
  const [f, setF] = useState<F>(E); const [ready, setReady] = useState(false); const [more, setMore] = useState(24); const [sel, setSel] = useState<string | null>(null);
  useEffect(() => {
    let init: F = { ...E };
    try { const s = sessionStorage.getItem(KEY); if (s) init = { ...E, ...JSON.parse(s) }; } catch { /* bỏ qua */ }
    if (sp.get("q") || sp.get("i") || sp.get("r") || sp.get("a")) init = { ...E, q: sp.get("q") || "", int: sp.get("i") ? [sp.get("i")!] : [], reg: sp.get("r") ? [sp.get("r")!] : [], area: sp.get("a") || "" };
    setF(init); setReady(true);
  }, [sp]);
  useEffect(() => { if (!ready) return; try { sessionStorage.setItem(KEY, JSON.stringify(f)); } catch { /* bỏ qua */ } }, [f, ready]);
  const sc = useRef(false);
  useEffect(() => { if (!ready || sc.current) return; sc.current = true; const y = Number(sessionStorage.getItem(KEY + ":y") || 0); if (y) requestAnimationFrame(() => window.scrollTo(0, y)); const h = () => sessionStorage.setItem(KEY + ":y", String(window.scrollY)); window.addEventListener("scroll", h, { passive: true }); return () => window.removeEventListener("scroll", h); }, [ready]);
  const qres = useMemo(() => (f.q.trim() ? search(f.q, 400) : null), [f.q]);
  const qIds = useMemo(() => (qres ? new Set([...qres.places.map((p) => p.id), ...PLACES.filter((p) => qres.regions.some((r) => r.id === p.r)).map((p) => p.id)]) : null), [qres]);
  const list = useMemo(() => { const l = applyFilters(f, qIds); return qres ? l.sort((a, b) => qres.places.findIndex((x) => x.id === a.id) - qres.places.findIndex((x) => x.id === b.id)) : l; }, [f, qIds, qres]);
  const set = (p: Partial<F>) => { setF((x) => ({ ...x, ...p })); setMore(24); };
  const tog = (k: "reg" | "int", v: string) => set({ [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] } as Partial<F>);
  const active = JSON.stringify({ ...f, view: 0 }) !== JSON.stringify({ ...E, view: 0 });
  const regs = REGIONS.filter((r) => !f.area || r.a === f.area);
  return (
    <div className="wrap sec">
      <header className="sec-head"><div><span className="kicker">{t("Khám phá")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Tìm nơi phù hợp với bạn")}</h1></div></header>
      <div className="explore">
        <aside className="filters" aria-label={t("Bộ lọc")}>
          <div className="field"><label htmlFor="eq">{t("Từ khóa")}</label><input id="eq" value={f.q} onChange={(e) => set({ q: e.target.value })} placeholder={t("ví dụ: biển, chụp ảnh, Da Lat")} /></div>
          <h4>{t("Miền")}</h4><div className="chips">{AREAS.map((a) => <Chip key={a.id} on={f.area === a.id} onClick={() => set({ area: f.area === a.id ? "" : a.id, reg: [] })}>{t(a.name)}</Chip>)}</div>
          <h4>{t("Vùng đất")}</h4><div className="chips scrollchips">{regs.map((r) => <Chip key={r.id} on={f.reg.includes(r.id)} onClick={() => tog("reg", r.id)}>{rn(r)}</Chip>)}</div>
          <h4>{t("Loại trải nghiệm")}</h4><div className="chips">{INTERESTS.map((i) => <Chip key={i.id} on={f.int.includes(i.id)} onClick={() => tog("int", i.id)}>{t(i.name)}</Chip>)}</div>
          <div className="grid2" style={{ marginTop: 14 }}>
            <div className="field"><label htmlFor="ew">{t("Đi cùng")}</label><select id="ew" value={f.who} onChange={(e) => set({ who: e.target.value })}><option value="">{t("Bất kỳ")}</option>{WHO.map((w) => <option key={w.id} value={w.id}>{t(w.name)}</option>)}</select></div>
            <div className="field"><label htmlFor="em">{t("Tháng đi")}</label><select id="em" value={f.month} onChange={(e) => set({ month: +e.target.value })}><option value={0}>{t("Bất kỳ")}</option>{MONTHS.map((m) => <option key={m} value={m}>{t("Tháng {m}", { m })}</option>)}</select></div>
            <div className="field"><label htmlFor="ed">{t("Thời lượng tại điểm")}</label><select id="ed" value={f.dur} onChange={(e) => set({ dur: e.target.value })}><option value="">{t("Bất kỳ")}</option><option value="half">{t("Nửa ngày trở xuống")}</option><option value="day">{t("Trong một ngày")}</option><option value="multi">{t("Nhiều ngày")}</option></select></div>
            <div className="field"><label htmlFor="eb">{t("Ngân sách vùng")}</label><select id="eb" value={f.bud} onChange={(e) => set({ bud: +e.target.value })}><option value={0}>{t("Bất kỳ")}</option>{[1, 2, 3, 4].map((b) => <option key={b} value={b}>{t("Tối đa")}: {t(budgetLabel(b))}</option>)}</select></div>
          </div>
          <div className="field"><label htmlFor="ek">{t("Mức đi bộ")}</label><select id="ek" value={f.walk} onChange={(e) => set({ walk: +e.target.value })}><option value={0}>{t("Bất kỳ")}</option><option value={1}>{t("Chỉ đi bộ nhẹ")}</option><option value={2}>{t("Tối đa vừa phải")}</option></select></div>
          <div className="chips"><Chip on={f.photo} onClick={() => set({ photo: !f.photo })}>{t("Có ảnh thật")}</Chip><Chip on={f.night} onClick={() => set({ night: !f.night })}>{t("Về đêm")}</Chip></div>
          <p><button className="btn ghost sm" disabled={!active} onClick={() => { setF({ ...E, view: f.view }); setMore(24); }}>{t("Đặt lại bộ lọc")}</button></p>
        </aside>
        <section>
          <div className="exp-bar"><b aria-live="polite">{t("{n} địa danh", { n: list.length })}</b><div className="chips"><Chip on={f.view === "list"} onClick={() => set({ view: "list" })}>{t("Danh sách")}</Chip><Chip on={f.view === "map"} onClick={() => set({ view: "map" })}>{t("Bản đồ")}</Chip></div></div>
          {qres && qres.regions.length > 0 && <p className="muted">{t("Vùng đất khớp:")} {qres.regions.map((r) => <a key={r.id} href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/vung-dat/${r.id}/`} className="inl">{rn(r)}</a>)}</p>}
          {f.view === "map" ? <div className="mapgrid one"><MapCanvas places={list.filter((p) => p.c)} height="62vh" selected={sel} onSelect={setSel} /></div>
            : list.length ? <><div className="cards">{list.slice(0, more).map((p) => <PlaceCard key={p.id} p={p} note={seen.includes(p.id) ? <small className="grp">{t("Bạn đã xem")}</small> : undefined} />)}</div>{list.length > more && <p className="center" style={{ marginTop: 20 }}><button className="btn ghost" onClick={() => setMore(more + 24)}>{t("Xem thêm")}</button></p>}</>
              : <Empty title={t("Chưa có địa danh khớp tất cả điều kiện")} text={t("Thử bỏ bớt một vài bộ lọc, hoặc đặt lại để xem toàn bộ.")} action={<button className="btn" onClick={() => setF({ ...E })}>{t("Đặt lại bộ lọc")}</button>} />}
          {void tx}
        </section>
      </div>
    </div>
  );
}
