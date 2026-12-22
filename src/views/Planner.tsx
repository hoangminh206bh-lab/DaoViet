"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PLACES, REGIONS, placeById, regionById, INTERESTS } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore, createTrip, updateTrip, deleteTrip, duplicateTrip, setActiveTrip, update, uid, blankTrip, type Trip, type TripItem, type Slot } from "@/lib/store";
import { SLOTS, dayItems, schedule, generate, checkTrip, costs, tripToText, minsOf } from "@/lib/planner";
import { mapsRouteUrl, crowKm, fmtKm } from "@/lib/geo";
import { Chip, Empty, toast, Icon } from "@/components/ui";

const MINS = [30, 45, 60, 90, 120, 180, 240, 360, 480];
const vnd = (n: number) => new Intl.NumberFormat("vi-VN").format(Math.round(n)) + " ₫";

export default function Planner() {
  const { t, rn } = useI18n(); const trips = useStore((s) => s.trips); const aid = useStore((s) => s.activeTrip); const queue = useStore((s) => s.queue);
  const sp = useSearchParams(); const done = useRef(false); const [warn, setWarn] = useState<string[]>([]); const [newName, setNewName] = useState(""); const [addR, setAddR] = useState(""); const [custom, setCustom] = useState("");
  const trip = trips.find((x) => x.id === aid) || trips[0] || null;
  useEffect(() => { // từ trang vùng đất: tạo chuyến với các địa danh nổi bật
    const rid = sp.get("new"); if (!rid || done.current || !regionById[rid]) return; done.current = true;
    const ps = PLACES.filter((p) => p.r === rid).slice(0, 8); const base = blankTrip(t("Chuyến đi {r}", { r: rn(regionById[rid]) }), { regions: [rid], days: 2, items: ps.map((p) => ({ uid: uid(), placeId: p.id, day: null, slot: "sang" as Slot, pinned: false, mins: null, note: "", price: null })) });
    const g = generate(base); const id = createTrip(base.name, { ...base, items: g.items, warnings: g.warnings }); setActiveTrip(id); setWarn(g.warnings);
  }, [sp, t, rn]);
  const up = (fn: (x: Trip) => void) => trip && updateTrip(trip.id, fn);
  const mk = (placeId: string): TripItem => ({ uid: uid(), placeId, day: null, slot: "sang", pinned: false, mins: null, note: "", price: null });
  if (!trip) return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Lịch trình")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Bộ lập lịch trình")}</h1></div></header>
      <Empty title={t("Bạn chưa có chuyến đi nào")} text={t("Tạo chuyến mới, hoặc chọn vài địa danh rồi đưa vào lịch trình. Mọi dữ liệu được lưu trên thiết bị này.")} action={<div className="cta-row" style={{ justifyContent: "center" }}><button className="btn" onClick={() => createTrip(t("Chuyến đi của tôi"))}>{t("Tạo chuyến mới")}</button><Link className="btn ghost" href="/da-chon">{t("Xem danh sách đã chọn")}{queue.length ? ` (${queue.length})` : ""}</Link><label className="btn ghost">{t("Nhập tệp JSON")}<input type="file" accept="application/json" hidden onChange={(e) => importJson(e.target.files?.[0])} /></label></div>} /></div>
  );
  function importJson(file?: File) { if (!file) return; file.text().then((s) => { try { const o = JSON.parse(s); const arr: Trip[] = Array.isArray(o) ? o : [o]; let n = 0; update((st) => { for (const x of arr) { if (!x || !Array.isArray(x.items)) continue; st.trips = [...st.trips, { ...blankTrip(x.name || t("Chuyến nhập"), x), id: uid(), items: x.items.filter((i: TripItem) => !i.placeId || placeById[i.placeId]) }]; n++; } }); toast(n ? t("Đã nhập {n} chuyến đi", { n }) : t("Tệp không đúng định dạng"), n ? "ok" : "warn"); } catch { toast(t("Tệp không đúng định dạng"), "warn"); } }); }
  const wait = trip.items.filter((i) => i.day === null);
  const days = Array.from({ length: trip.days }, (_, k) => k + 1);
  const dateOf = (d: number) => { if (!trip.startDate) return ""; const x = new Date(trip.startDate); if (isNaN(+x)) return ""; x.setDate(x.getDate() + d - 1); return x.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit" }); };
  const setDays = (n: number) => up((x) => { x.days = n; x.items = x.items.map((i) => (i.day !== null && i.day > n ? { ...i, day: null } : i)); }); // không mất dữ liệu: điểm của ngày bị bỏ về khu vực chờ
  const move = (uidv: string, day: number | null, slot?: Slot) => up((x) => { const it = x.items.find((i) => i.uid === uidv); if (it) { it.day = day; if (slot) it.slot = slot; } });
  const shift = (uidv: string, d: -1 | 1) => up((x) => { const i = x.items.findIndex((v) => v.uid === uidv); const j = i + d; if (i < 0) return; const a = x.items[i]; const same = x.items.map((v, k) => ({ v, k })).filter((o) => o.v.day === a.day); const pos = same.findIndex((o) => o.v.uid === uidv); const nb = same[pos + d]; if (!nb) return; const k2 = nb.k; [x.items[i], x.items[k2]] = [x.items[k2], x.items[i]]; void j; });
  const regionsInTrip = [...new Set(trip.items.map((i) => (i.placeId ? placeById[i.placeId]?.r : null)).filter(Boolean) as string[])];
  const warnings = [...new Set([...checkTrip(trip), ...warn])]; const c = costs(trip);
  const regenerate = () => { const pinned = trip.items.filter((i) => i.pinned).length; if (!window.confirm(t("Tạo lại gợi ý sẽ sắp xếp lại các điểm chưa ghim ({n} điểm đã ghim được giữ nguyên). Tiếp tục?", { n: pinned }))) return; const g = generate(trip); up((x) => { x.items = g.items; }); setWarn(g.warnings); toast(t("Đã tạo gợi ý lịch trình")); };
  const exportJson = () => { const b = new Blob([JSON.stringify(trip, null, 2)], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${trip.name.replace(/[^\p{L}\p{N}]+/gu, "-")}.json`; a.click(); };
  const share = async () => { const s = tripToText(trip); try { if (navigator.share) await navigator.share({ title: trip.name, text: s }); else { await navigator.clipboard.writeText(s); toast(t("Đã sao chép lịch trình dạng văn bản")); } } catch { /* hủy */ } };
  const ItemRow = ({ it, day }: { it: TripItem; day: number | null }) => {
    const p = it.placeId ? placeById[it.placeId] : null; const sc = day ? schedule(dayItems(trip, day)).find((s) => s.it.uid === it.uid) : null;
    return (
      <li className={"pit" + (it.pinned ? " pinned" : "")} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", it.uid)}>
        <div className="pit-h">{sc && <time>{sc.start}</time>}<b>{p ? <Link href={`/dia-danh/${p.id}`}>{p.n}</Link> : it.title}</b>{p && <small>{rn(regionById[p.r])}</small>}</div>
        <div className="pit-c">
          <button className={"mini" + (it.pinned ? " on" : "")} aria-pressed={it.pinned} onClick={() => up((x) => { const i = x.items.find((v) => v.uid === it.uid)!; i.pinned = !i.pinned; })} title={t("Ghim điểm bắt buộc")}>📌 {it.pinned ? t("Đã ghim") : t("Ghim")}</button>
          <select aria-label={t("Chuyển đến")} value={it.day === null ? "w" : `${it.day}:${it.slot}`} onChange={(e) => { const v = e.target.value; if (v === "w") move(it.uid, null); else { const [d, s] = v.split(":"); move(it.uid, +d, s as Slot); } }}><option value="w">{t("Khu vực chờ")}</option>{days.map((d) => SLOTS.map((s) => <option key={d + s.id} value={`${d}:${s.id}`}>{t("Ngày {d}", { d })} · {t(s.name)}</option>))}</select>
          <select aria-label={t("Thời lượng")} value={it.mins ?? 0} onChange={(e) => up((x) => { x.items.find((v) => v.uid === it.uid)!.mins = +e.target.value || null; })}><option value={0}>{t("Mặc định")} ({minsOf(it)}′)</option>{MINS.map((m) => <option key={m} value={m}>{m}′</option>)}</select>
          {day !== null && <><button className="mini" onClick={() => shift(it.uid, -1)} aria-label={t("Lên")}>↑</button><button className="mini" onClick={() => shift(it.uid, 1)} aria-label={t("Xuống")}>↓</button></>}
          <button className="mini" onClick={() => up((x) => { x.items = x.items.filter((v) => v.uid !== it.uid); })} aria-label={t("Xóa")}>✕</button>
        </div>
        <input className="inp sm" placeholder={t("Ghi chú cho điểm này")} value={it.note} onChange={(e) => up((x) => { x.items.find((v) => v.uid === it.uid)!.note = e.target.value; })} />
        {p && <input className="inp sm price" inputMode="numeric" placeholder={t("Giá vé bạn nhập (₫)")} value={it.price ?? ""} onChange={(e) => up((x) => { const v = e.target.value.replace(/\D/g, ""); x.items.find((i) => i.uid === it.uid)!.price = v ? +v : null; })} />}
      </li>
    );
  };
  const drop = (e: React.DragEvent, day: number | null, slot?: Slot) => { e.preventDefault(); const u = e.dataTransfer.getData("text/plain"); if (u) move(u, day, slot); };
  return (
    <div className="wrap sec planner">
      <header className="sec-head"><div><span className="kicker">{t("Lịch trình")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Bộ lập lịch trình")}</h1><p>{t("Tự động lưu trên thiết bị này. Không có tài khoản, không gửi dữ liệu lên máy chủ.")}</p></div>
        <div className="cta-row"><button className="btn sm" onClick={() => { createTrip(newName.trim() || t("Chuyến đi mới")); setNewName(""); }}>{t("Tạo chuyến mới")}</button><label className="btn ghost sm">{t("Nhập JSON")}<input type="file" accept="application/json" hidden onChange={(e) => importJson(e.target.files?.[0])} /></label></div></header>
      <div className="panel tripbar">
        <div className="field"><label htmlFor="ts">{t("Chuyến đang mở")}</label><select id="ts" value={trip.id} onChange={(e) => setActiveTrip(e.target.value)}>{trips.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></div>
        <div className="field"><label htmlFor="tnm">{t("Tên chuyến đi")}</label><input id="tnm" value={trip.name} onChange={(e) => up((x) => { x.name = e.target.value; })} /></div>
        <div className="cta-row"><button className="btn ghost sm" onClick={() => { duplicateTrip(trip.id); toast(t("Đã sao chép chuyến đi")); }}>{t("Sao chép")}</button><button className="btn ghost sm" onClick={exportJson}>{t("Xuất JSON")}</button><button className="btn ghost sm" onClick={() => window.print()}>{t("In / PDF")}</button><button className="btn ghost sm" onClick={share}>{t("Chia sẻ dạng văn bản")}</button><button className="btn danger sm" onClick={() => { if (window.confirm(t("Xóa chuyến “{n}”? Thao tác này không hoàn tác được.", { n: trip.name }))) deleteTrip(trip.id); }}>{t("Xóa")}</button></div>
        <p className="muted small">✓ {t("Đã lưu trên thiết bị này")} · {t("Cập nhật")} {new Date(trip.updatedAt).toLocaleTimeString("vi-VN")}</p>
      </div>
      <details className="panel" open><summary>{t("Thông tin chuyến đi")}</summary>
        <div className="grid3">
          <div className="field"><label>{t("Điểm xuất phát")}</label><input value={trip.origin} onChange={(e) => up((x) => { x.origin = e.target.value; })} placeholder={t("ví dụ: Hà Nội")} /></div>
          <div className="field"><label>{t("Ngày bắt đầu")}</label><input type="date" value={trip.startDate} onChange={(e) => up((x) => { x.startDate = e.target.value; })} /></div>
          <div className="field"><label>{t("Số ngày")}</label><input type="number" min={1} max={30} value={trip.days} onChange={(e) => setDays(Math.max(1, Math.min(30, +e.target.value || 1)))} /></div>
          <div className="field"><label>{t("Số người")}</label><input type="number" min={1} max={50} value={trip.people} onChange={(e) => up((x) => { x.people = Math.max(1, +e.target.value || 1); })} /></div>
          <div className="field"><label>{t("Phương tiện")}</label><select value={trip.vehicle} onChange={(e) => up((x) => { x.vehicle = e.target.value; })}><option value="">{t("Chưa chọn")}</option><option value="oto">{t("Ô tô")}</option><option value="xemay">{t("Xe máy")}</option><option value="may-bay">{t("Máy bay")}</option><option value="tau-xe">{t("Tàu / xe khách")}</option></select></div>
          <div className="field"><label>{t("Nhịp độ")}</label><select value={trip.pace} onChange={(e) => up((x) => { x.pace = e.target.value as Trip["pace"]; })}><option value="relaxed">{t("Thong thả (≤3 điểm/ngày)")}</option><option value="balanced">{t("Vừa phải (≤4 điểm/ngày)")}</option><option value="packed">{t("Dày (≤5 điểm/ngày)")}</option></select></div>
          <div className="field"><label>{t("Mức chi")}</label><select value={trip.level} onChange={(e) => up((x) => { x.level = +e.target.value; })}><option value={1}>{t("Tiết kiệm")}</option><option value={2}>{t("Vừa phải")}</option><option value={3}>{t("Thoải mái")}</option><option value={4}>{t("Cao cấp")}</option></select></div>
          <div className="field"><label>{t("Ngân sách dự kiến (₫)")}</label><input inputMode="numeric" value={trip.budget ?? ""} onChange={(e) => up((x) => { const v = e.target.value.replace(/\D/g, ""); x.budget = v ? +v : null; })} /></div>
          <div className="field"><label>{t("Nơi lưu trú (nếu có)")}</label><input value={trip.lodging} onChange={(e) => up((x) => { x.lodging = e.target.value; })} /></div>
        </div>
        <div className="chips" aria-label={t("Sở thích")}>{INTERESTS.filter((i) => i.core).map((i) => <Chip key={i.id} on={trip.interests.includes(i.id)} onClick={() => up((x) => { x.interests = x.interests.includes(i.id) ? x.interests.filter((v) => v !== i.id) : [...x.interests, i.id]; })}>{t(i.name)}</Chip>)}</div>
      </details>
      <div className="cta-row" style={{ margin: "16px 0" }}><button className="btn" onClick={regenerate}>{t("Tạo gợi ý lịch trình")}</button>{queue.length > 0 && <Link href="/da-chon" className="btn ghost">{t("Đưa {n} điểm đã chọn vào chuyến", { n: queue.length })}</Link>}</div>
      {warnings.length > 0 && <div className="banner warn" role="status"><b>{t("Lưu ý")}</b><ul>{warnings.map((w) => <li key={w}>{w}</li>)}</ul></div>}
      {regionsInTrip.length > 1 && <p className="muted small">{t("Chuyến đi gồm {n} vùng.", { n: regionsInTrip.length })}</p>}
      <section className="panel" onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, null)}>
        <h3>{t("Khu vực chờ")} ({wait.length})</h3>
        <div className="cta-row" style={{ marginBottom: 10 }}>
          <select className="inp" style={{ width: "auto" }} value={addR} onChange={(e) => setAddR(e.target.value)} aria-label={t("Thêm địa danh")}><option value="">{t("Thêm địa danh…")}</option>{REGIONS.map((r) => <optgroup key={r.id} label={rn(r)}>{PLACES.filter((p) => p.r === r.id).map((p) => <option key={p.id} value={p.id} disabled={trip.items.some((i) => i.placeId === p.id)}>{p.n}</option>)}</optgroup>)}</select>
          <button className="btn ghost sm" disabled={!addR} onClick={() => { up((x) => { if (!x.items.some((i) => i.placeId === addR)) x.items.push(mk(addR)); }); setAddR(""); }}>{t("Thêm")}</button>
          <input className="inp" style={{ width: 210 }} value={custom} onChange={(e) => setCustom(e.target.value)} placeholder={t("Hoạt động tự thêm (ăn tối, nghỉ…)")} /><button className="btn ghost sm" disabled={!custom.trim()} onClick={() => { up((x) => { x.items.push({ ...mk(""), placeId: null, title: custom.trim(), day: 1 }); }); setCustom(""); }}>{t("Thêm vào Ngày 1")}</button></div>
        {wait.length ? <ul className="pits">{wait.map((i) => <ItemRow key={i.uid} it={i} day={null} />)}</ul> : <p className="muted">{t("Không có điểm nào đang chờ xếp.")}</p>}
      </section>
      <div className="daygrid">{days.map((d) => { const its = dayItems(trip, d); const ps = its.map((i) => (i.placeId ? placeById[i.placeId] : null)).filter(Boolean) as (typeof PLACES)[number][]; const route = mapsRouteUrl(ps, d === 1 ? trip.origin : ""); let km = 0; for (let i = 1; i < ps.length; i++) if (ps[i].c && ps[i - 1].c) km += crowKm(ps[i - 1].c!, ps[i].c!);
        return (
          <section key={d} className="dayc"><header><h3>{t("Ngày {d}", { d })} <small>{dateOf(d)}</small></h3>{ps.length > 0 && <small className="muted">{its.length} {t("điểm")}{km > 0 ? ` · ${fmtKm(km)} ${t("đường chim bay")}` : ""}</small>}</header>
            <input className="inp sm" placeholder={t("Ghi chú cho ngày này")} value={trip.dayNotes[d] || ""} onChange={(e) => up((x) => { x.dayNotes[d] = e.target.value; })} />
            {SLOTS.map((s) => { const arr = its.filter((i) => i.slot === s.id); return (
              <div key={s.id} className="slot" onDragOver={(e) => e.preventDefault()} onDrop={(e) => drop(e, d, s.id)}><h4>{t(s.name)}</h4>{arr.length ? <ul className="pits">{arr.map((i) => <ItemRow key={i.uid} it={i} day={d} />)}</ul> : <p className="muted small drop">{s.id === "trua" ? t("Nghỉ và ăn trưa") : t("Kéo thả hoặc dùng ô “Chuyển đến”")}</p>}</div>); })}
            {route ? <a className="btn ghost sm" href={route} target="_blank" rel="noopener noreferrer"><Icon n="route" size={16} />{t("Mở tuyến ngày này trên Google Maps")}</a> : <small className="muted">{t("Thêm địa danh để mở tuyến đường.")}</small>}
          </section>); })}</div>
      <section className="panel"><h3>{t("Dự toán chi phí")}</h3>
        <p className="muted small">{t("Ô bạn nhập là chi phí thực tế; ô có nhãn “ước tính” là số tham khảo theo mức chi đã chọn, không phải báo giá. Địa danh chưa có giá vé xác minh không được tính là miễn phí.")}</p>
        <table className="ctable"><tbody>{c.rows.map((r) => { const key = r.key as keyof Trip["costs"]; const std = ["transport", "lodging", "food", "tickets", "fun", "shopping", "misc"].includes(r.key);
          return <tr key={r.key}><td>{t(r.label)}{r.note && <small className="muted"> — {t(r.note)}</small>}</td><td className="num"><input className="inp sm" inputMode="numeric" disabled={!std} placeholder={r.kind === "estimate" ? vnd(r.value) : "0"} value={std ? (trip.costs[key] as number | null) ?? "" : r.value} onChange={(e) => up((x) => { const v = e.target.value.replace(/\D/g, ""); (x.costs as unknown as Record<string, number | null>)[r.key] = v ? +v : null; })} /> <em className={"kind " + r.kind}>{r.kind === "input" ? t("thực tế") : r.kind === "estimate" ? t("ước tính") : t("chưa có")}</em></td></tr>; })}
          {trip.costs.custom.map((x) => <tr key={x.id}><td>{x.label}</td><td className="num">{vnd(x.amount)} <button className="mini" onClick={() => up((y) => { y.costs.custom = y.costs.custom.filter((z) => z.id !== x.id); })}>✕</button></td></tr>)}</tbody></table>
        <CustomCost onAdd={(label, amount) => up((x) => { x.costs.custom.push({ id: uid(), label, amount }); })} />
        <div className="totals"><div><small>{t("Tổng")}{c.hasEstimate ? ` (${t("gồm số ước tính")})` : ""}</small><b>{vnd(c.total)}</b></div><div><small>{t("Trung bình mỗi người")}</small><b>{vnd(c.perPerson)}</b></div>{c.diff !== null && <div><small>{t("So với ngân sách")}</small><b className={c.diff < 0 ? "neg" : "pos"}>{c.diff >= 0 ? t("Còn dư") + " " + vnd(c.diff) : t("Vượt") + " " + vnd(-c.diff)}</b></div>}</div>
      </section>
    </div>
  );
}
function CustomCost({ onAdd }: { onAdd: (l: string, a: number) => void }) {
  const { t } = useI18n(); const [l, setL] = useState(""); const [a, setA] = useState("");
  return <div className="cta-row"><input className="inp" style={{ width: 200 }} placeholder={t("Khoản tùy chỉnh")} value={l} onChange={(e) => setL(e.target.value)} /><input className="inp" style={{ width: 140 }} inputMode="numeric" placeholder="₫" value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ""))} /><button className="btn ghost sm" disabled={!l.trim() || !a} onClick={() => { onAdd(l.trim(), +a); setL(""); setA(""); }}>{t("Thêm khoản")}</button></div>;
}
