import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLang, useT } from "@/lib/i18n";
import { PLACES, haversineKm, hasCoords, norm, placeById, placeName, regionById, regionName, thumb, fmtMoney, type IPlace } from "@/lib/data";
import { basketStore, importToPlan, newDay, planStore, plannedIds, sortedByRegion, type Day } from "@/lib/store";
import { usePlaces } from "@/lib/hooks";
import { Icon, Img, Notice, PageTitle } from "@/components/ui";

function Tabs({ tab, set, counts }: { tab: string; set: (t: string) => void; counts: Record<string, number> }) {
  const t = useT();
  return (
    <div role="tablist" aria-label={t("nav.trip")} className="no-scrollbar -mx-5 flex gap-1 overflow-x-auto border-b border-line px-5 sm:mx-0 sm:px-0">
      {(["select", "plan", "budget"] as const).map((k) => (
        <button key={k} role="tab" type="button" aria-selected={tab === k} onClick={() => set(k)} className={`relative min-h-12 shrink-0 px-4 text-sm font-medium ${tab === k ? "text-ink after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:bg-seal" : "text-mute"}`}>
          {t("trip.tab." + k)}{counts[k] != null && <span className="ml-1.5 text-xs text-mute">({counts[k]})</span>}
        </button>
      ))}
    </div>
  );
}

function PlaceLine({ p, right }: { p: IPlace; right: React.ReactNode }) {
  const lang = useLang();
  return (
    <li className="flex items-center gap-3 border-b border-line py-2">
      <Link to={`/dia-danh/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Img src={p.img ? thumb(p.id) : null} alt="" className="h-12 w-16 shrink-0 rounded-sm" tint="#d8cfbd" />
        <span className="min-w-0"><span className="block truncate font-medium">{placeName(p, lang)}</span><span className="block truncate text-xs text-mute">{regionName(regionById(p.r)!, lang)}</span></span>
      </Link>
      {right}
    </li>
  );
}

function SelectTab() {
  const t = useT();
  const basket = basketStore.use();
  const plan = planStore.use();
  const [msg, setMsg] = useState("");
  const inPlan = plannedIds(plan);
  const ids = sortedByRegion(basket);
  if (!ids.length) return (
    <div className="py-16 text-center"><p className="font-display text-3xl">{t("sel.empty")}</p><p className="mx-auto mt-2 max-w-md text-ink-2">{t("sel.empty.d")}</p><Link to="/dia-danh" className="btn btn-solid mt-6">{t("nav.explore")}</Link></div>
  );
  const fresh = ids.filter((i) => !inPlan.has(i)).length;
  return (
    <div className="pt-6">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-solid" onClick={() => { const r = importToPlan(ids); setMsg(t("import.done", { a: r.added, s: r.skipped })); }}>{t("import.btn.n", { n: fresh })}</button>
        <Link to="/dia-danh" className="btn">{t("sel.more")}</Link>
        <button type="button" className="text-sm underline underline-offset-4" onClick={() => { basketStore.set([]); setMsg(""); }}>{t("sel.clear")}</button>
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-sm text-seal">{msg} {msg && <Link to="/chuyen-di?tab=plan" className="underline">{t("plan.open")}</Link>}</p>
      <p className="mb-2 text-sm text-mute">{t("sel.note")}</p>
      <ul>
        {ids.map((i) => { const p = placeById(i)!; return (
          <PlaceLine key={i} p={p} right={<>
            {inPlan.has(i) && <span className="hidden rounded-full border border-line px-2 py-0.5 text-xs text-mute sm:inline">{t("in.plan")}</span>}
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center" aria-label={t("sel.remove")} onClick={() => basketStore.set((b) => b.filter((x) => x !== i))}><Icon name="close" /></button>
          </>} />
        ); })}
      </ul>
    </div>
  );
}

function AddPlace({ day }: { day: string }) {
  const t = useT();
  const lang = useLang();
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");
  const have = plannedIds(planStore.use());
  const res = useMemo(() => {
    const n = norm(q);
    if (n.length < 2) return [];
    return PLACES.filter((p) => norm([p.n, ...p.aka, ...Object.values(p.nm)].join(" ")).includes(n)).slice(0, 6);
  }, [q]);
  const add = (p: IPlace) => {
    if (have.has(p.id)) { setMsg(t("plan.exists")); return; }
    planStore.set((pl) => ({ ...pl, days: pl.days.map((d) => (d.id === day ? { ...d, items: [...d.items, p.id] } : d)) }));
    setQ(""); setMsg("");
  };
  return (
    <div className="mt-3 no-print">
      <label className="sr-only" htmlFor={"add-" + day}>{t("plan.addplace")}</label>
      <input id={"add-" + day} value={q} onChange={(e) => { setQ(e.target.value); setMsg(""); }} placeholder={t("plan.addplace")} className="field" autoComplete="off" />
      {msg && <p role="status" className="mt-1 text-xs text-seal">{msg}</p>}
      {res.length > 0 && <ul className="mt-1 rounded border border-line bg-paper">{res.map((p) => (
        <li key={p.id}><button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 px-3 text-left text-sm hover:bg-paper-2" onClick={() => add(p)}><span className="truncate">{placeName(p, lang)}</span><span className="shrink-0 text-xs text-mute">{have.has(p.id) ? t("in.plan") : "+ " + regionName(regionById(p.r)!, lang)}</span></button></li>
      ))}</ul>}
    </div>
  );
}

function optimize(items: string[]): string[] {
  const pts = items.map((id) => ({ id, p: placeById(id)! }));
  const withC = pts.filter((x) => hasCoords(x.p)), without = pts.filter((x) => !hasCoords(x.p));
  if (withC.length < 3) return items;
  const out = [withC[0]]; const rest = withC.slice(1);
  while (rest.length) {
    const last = out[out.length - 1].p;
    let bi = 0, bd = Infinity;
    rest.forEach((c, i) => { const d = haversineKm([last.lat!, last.lng!], [c.p.lat!, c.p.lng!]); if (d < bd) { bd = d; bi = i; } });
    out.push(rest.splice(bi, 1)[0]);
  }
  return [...out, ...without].map((x) => x.id);
}

function PlanTab() {
  const t = useT();
  const lang = useLang();
  const plan = planStore.use();
  const [note, setNote] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const upd = (dayId: string, f: (d: Day) => Day) => planStore.set((p) => ({ ...p, days: p.days.map((d) => (d.id === dayId ? f(d) : d)) }));
  const move = (from: string, idx: number, to: string) => planStore.set((p) => {
    const id = placeById(p.days.find((d) => d.id === from)!.items[idx])!.id;
    return { ...p, days: p.days.map((d) => d.id === from ? { ...d, items: d.items.filter((_, i) => i !== idx) } : d.id === to ? { ...d, items: [...d.items, id] } : d) };
  });
  const dateOf = (i: number) => { if (!plan.start) return ""; const d = new Date(plan.start + "T00:00:00"); if (isNaN(+d)) return ""; d.setDate(d.getDate() + i); return d.toLocaleDateString({ vi: "vi-VN", en: "en-GB", zh: "zh-CN", ko: "ko-KR", ja: "ja-JP" }[lang], { weekday: "short", day: "numeric", month: "numeric" }); };
  const total = plannedIds(plan).size;
  const asText = () => plan.days.map((d, i) => `${t("day")} ${i + 1}${dateOf(i) ? " (" + dateOf(i) + ")" : ""}\n` + d.items.map((id, k) => `  ${k + 1}. ${placeName(placeById(id)!, lang)}${plan.placeNotes[id] ? " — " + plan.placeNotes[id] : ""}`).join("\n") + (d.note ? `\n  ${t("day.note")}: ${d.note}` : "")).join("\n\n");
  const copy = async () => { try { await navigator.clipboard.writeText(asText()); setMsg(t("plan.copied")); } catch { setMsg(t("plan.copy.fail")); } };
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ app: "daoviet", version: 2, exported: new Date().toISOString(), plan }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "daoviet-lich-trinh.json"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    setMsg(t("plan.exported"));
  };
  return (
    <div className="pt-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm">{t("plan.start")}<input type="date" className="field mt-1" value={plan.start} onChange={(e) => planStore.set((p) => ({ ...p, start: e.target.value }))} /></label>
        <label className="block text-sm">{t("plan.people")}<input type="number" min={1} max={50} inputMode="numeric" className="field mt-1" value={plan.people} onChange={(e) => planStore.set((p) => ({ ...p, people: Math.max(1, Math.min(50, Math.round(+e.target.value) || 1)) }))} /></label>
        <label className="block text-sm">{t("plan.pace")}<select className="field mt-1" value={plan.pace} onChange={(e) => planStore.set((p) => ({ ...p, pace: +e.target.value }))}>{[2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{t("plan.perday", { n })}</option>)}</select></label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 no-print">
        <button type="button" className="btn" onClick={() => planStore.set((p) => ({ ...p, days: [...p.days, newDay()] }))}><Icon name="plus" size={16} />{t("plan.addday")}</button>
        <button type="button" className="btn" onClick={copy}>{t("plan.copy")}</button>
        <button type="button" className="btn" onClick={exportJson}>{t("plan.export")}</button>
        <button type="button" className="btn" onClick={() => window.print()}>{t("plan.print")}</button>
        {confirmReset ? (
          <span className="ml-auto inline-flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-2">{t("plan.reset.confirm")}</span>
            <button type="button" className="btn btn-solid !min-h-9 !px-3 text-xs" onClick={() => { planStore.set({ days: [newDay()], people: plan.people, pace: plan.pace, start: "", placeNotes: {} }); setMsg(""); setConfirmReset(false); }}>{t("confirm.yes")}</button>
            <button type="button" className="btn !min-h-9 !px-3 text-xs" onClick={() => setConfirmReset(false)}>{t("cancel")}</button>
          </span>
        ) : (
          <button type="button" className="ml-auto text-sm underline underline-offset-4" onClick={() => setConfirmReset(true)}>{t("plan.reset")}</button>
        )}
      </div>
      <p role="status" aria-live="polite" className="mt-2 min-h-6 text-sm text-seal">{msg}</p>
      {total === 0 && <Notice>{t("plan.empty")}</Notice>}
      <div className="mt-6 space-y-10">
        {plan.days.map((d, di) => (
          <section key={d.id} aria-labelledby={"day-" + d.id} className="border-t-2 border-ink pt-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 id={"day-" + d.id} className="font-display text-3xl">{t("day")} {di + 1} <span className="font-sans text-sm font-normal text-mute">{dateOf(di)}</span></h2>
              <div className="flex gap-3 text-sm no-print">
                <button type="button" className="underline underline-offset-4 disabled:opacity-40 disabled:no-underline" disabled={d.items.length < 3} onClick={() => upd(d.id, (x) => ({ ...x, items: optimize(x.items) }))}>{t("plan.optimize")}</button>
                <button type="button" className="underline underline-offset-4 disabled:opacity-40 disabled:no-underline" disabled={plan.days.length < 2} onClick={() => planStore.set((p) => { const idx = p.days.findIndex((x) => x.id === d.id); const tgt = p.days[idx === 0 ? 1 : idx - 1]; return { ...p, days: p.days.filter((x) => x.id !== d.id).map((x) => (x.id === tgt.id ? { ...x, items: idx === 0 ? [...d.items, ...x.items] : [...x.items, ...d.items] } : x)) }; })}>{t("plan.delday")}</button>
              </div>
            </div>
            {d.items.length === 0 && <p className="py-3 text-sm text-mute">{t("plan.day.empty")}</p>}
            <ol>
              {d.items.map((id, k) => {
                const p = placeById(id)!;
                const nx = d.items[k + 1] ? placeById(d.items[k + 1])! : null;
                const dist = nx && hasCoords(p) && hasCoords(nx) ? haversineKm([p.lat!, p.lng!], [nx.lat!, nx.lng!]) : null;
                return (
                  <li key={id} className="border-b border-line py-2">
                    <div className="flex items-center gap-2">
                      <span className="font-display w-7 shrink-0 text-2xl text-seal">{k + 1}</span>
                      <Link to={`/dia-danh/${id}`} className="min-w-0 flex-1"><span className="block truncate font-medium">{placeName(p, lang)}</span><span className="block truncate text-xs text-mute">{regionName(regionById(p.r)!, lang)}</span></Link>
                      <div className="flex shrink-0 items-center no-print">
                        <button type="button" className="inline-flex h-11 w-9 items-center justify-center disabled:opacity-30" aria-label={t("up")} disabled={k === 0} onClick={() => upd(d.id, (x) => { const it = [...x.items]; [it[k - 1], it[k]] = [it[k], it[k - 1]]; return { ...x, items: it }; })}><Icon name="up" /></button>
                        <button type="button" className="inline-flex h-11 w-9 items-center justify-center disabled:opacity-30" aria-label={t("down")} disabled={k === d.items.length - 1} onClick={() => upd(d.id, (x) => { const it = [...x.items]; [it[k + 1], it[k]] = [it[k], it[k + 1]]; return { ...x, items: it }; })}><Icon name="down" /></button>
                        <button type="button" className="inline-flex h-11 w-9 items-center justify-center" aria-label={t("plan.note.edit")} aria-expanded={note === id} onClick={() => setNote(note === id ? null : id)}>✎</button>
                        <button type="button" className="inline-flex h-11 w-9 items-center justify-center" aria-label={t("plan.remove")} onClick={() => upd(d.id, (x) => ({ ...x, items: x.items.filter((_, i) => i !== k) }))}><Icon name="trash" size={16} /></button>
                      </div>
                    </div>
                    {plan.placeNotes[id] && note !== id && <p className="ml-9 mt-1 text-sm text-ink-2">✎ {plan.placeNotes[id]}</p>}
                    {note === id && (
                      <div className="ml-9 mt-2 flex flex-wrap items-center gap-2 no-print">
                        <label className="sr-only" htmlFor={"n-" + id}>{t("plan.note.edit")}</label>
                        <textarea id={"n-" + id} className="field min-h-20 flex-1" maxLength={400} value={plan.placeNotes[id] || ""} onChange={(e) => planStore.set((p) => ({ ...p, placeNotes: { ...p.placeNotes, [id]: e.target.value } }))} placeholder={t("plan.note.ph")} />
                        <label className="text-xs text-mute">{t("plan.moveto")}
                          <select className="field mt-1 !w-auto" value="" onChange={(e) => e.target.value && move(d.id, k, e.target.value)}>
                            <option value="">—</option>{plan.days.filter((x) => x.id !== d.id).map((x) => <option key={x.id} value={x.id}>{t("day")} {plan.days.indexOf(x) + 1}</option>)}
                          </select>
                        </label>
                      </div>
                    )}
                    {dist !== null && <p className="ml-9 mt-1 text-xs text-mute">↓ ≈{dist < 10 ? dist.toFixed(1) : Math.round(dist)} km · {t("plan.crow")}</p>}
                  </li>
                );
              })}
            </ol>
            <AddPlace day={d.id} />
            <label className="mt-4 block text-sm">{t("day.note")}
              <textarea className="field mt-1 min-h-16" maxLength={600} value={d.note} onChange={(e) => upd(d.id, (x) => ({ ...x, note: e.target.value }))} />
            </label>
          </section>
        ))}
      </div>
    </div>
  );
}

function BudgetTab() {
  const t = useT();
  const lang = useLang();
  const plan = planStore.use();
  const ids = [...plannedIds(plan)];
  const { map, failed, reload } = usePlaces(ids);
  const upd = (dayId: string, k: "lodging" | "food" | "transport" | "other", v: number) => planStore.set((p) => ({ ...p, days: p.days.map((d) => (d.id === dayId ? { ...d, [k]: Math.max(0, v || 0) } : d)) }));
  const ticketOf = (id: string) => { const tk = map[id]?.ticket; return tk && tk.amount && tk.amount > 0 && !tk.unverified ? tk.amount : 0; };
  const loaded = ids.every((i) => map[i]);
  const unknown = ids.filter((i) => map[i] && !ticketOf(i)).length;
  const rows = plan.days.map((d) => {
    const tickets = d.items.reduce((s, i) => s + ticketOf(i) * plan.people, 0);
    const own = d.lodging + d.food + d.transport + d.other;
    return { d, tickets, own, sum: tickets + own };
  });
  const grand = rows.reduce((s, r) => s + r.sum, 0);
  return (
    <div className="pt-6">
      <Notice>{t("budget.note")}</Notice>
      {failed.length > 0 && <div className="mt-3"><Notice tone="warn">{t("err.detail")} <button type="button" className="underline" onClick={reload}>{t("retry")}</button></Notice></div>}
      <div className="mt-6 space-y-6">
        {rows.map(({ d, tickets, own, sum }, i) => (
          <fieldset key={d.id} className="border-t border-ink pt-3">
            <legend className="font-display pr-3 text-2xl">{t("day")} {i + 1}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {(["lodging", "food", "transport", "other"] as const).map((k) => (
                <label key={k} className="block text-xs text-mute">{t("cost." + k)}
                  <input type="number" min={0} step={10000} inputMode="numeric" className="field mt-1 text-ink" value={d[k] || ""} placeholder="0" onChange={(e) => upd(d.id, k, +e.target.value)} />
                </label>
              ))}
            </div>
            <p className="mt-2 text-sm">{t("cost.tickets")}: <b>{loaded ? fmtMoney(tickets, lang) : "…"}</b> · {t("cost.own")}: <b>{fmtMoney(own, lang)}</b> · {t("cost.day")}: <b>{loaded ? fmtMoney(sum, lang) : "…"}</b></p>
          </fieldset>
        ))}
      </div>
      <div className="mt-8 rounded-md bg-ink p-5 text-paper">
        <p className="eyebrow text-paper/70">{t("cost.total")}</p>
        <p className="font-display text-4xl sm:text-5xl">{loaded ? fmtMoney(grand, lang) : "…"}</p>
        <p className="mt-1 text-sm text-paper/80">{t("cost.pp")}: {loaded ? fmtMoney(grand / plan.people, lang) : "…"} · {plan.people} {t("people")}</p>
        {loaded && unknown > 0 && <p className="mt-3 text-sm text-paper/70">{t("cost.unknown", { n: unknown })}</p>}
      </div>
    </div>
  );
}

export default function Trip() {
  const t = useT();
  const [sp, setSp] = useSearchParams();
  const tab = ["select", "plan", "budget"].includes(sp.get("tab") || "") ? sp.get("tab")! : "select";
  const basket = basketStore.use();
  const plan = planStore.use();
  useEffect(() => { document.title = t("nav.trip") + " — Dạo Việt"; }, [t]);
  return (
    <>
      <PageTitle eyebrow={t("trip.k")} title={t("trip.title")} sub={t("trip.sub")} />
      <div className="mx-auto max-w-4xl px-5 pb-10 sm:px-8">
        <Tabs tab={tab} set={(k) => setSp({ tab: k }, { replace: true })} counts={{ select: basket.length, plan: plannedIds(plan).size }} />
        <div role="tabpanel">{tab === "select" ? <SelectTab /> : tab === "plan" ? <PlanTab /> : <BudgetTab />}</div>
      </div>
    </>
  );
}
