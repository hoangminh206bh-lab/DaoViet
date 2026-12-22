"use client";
import Link from "next/link";
import { useState } from "react";
import { placeById, regionById, PLACES } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore, update, removeQueue, importToTrip, createTrip, setActiveTrip, addQueue } from "@/lib/store";
import { Empty, PlaceCard, FavButton, TripButton, toast } from "@/components/ui";

export function Favorites() {
  const { t, rn } = useI18n(); const fav = useStore((s) => s.fav); const q = useStore((s) => s.queue);
  const ps = fav.map((id) => placeById[id]).filter(Boolean);
  const toQueue = () => { let n = 0; for (const p of ps) if (addQueue(p.id)) n++; toast(n ? t("Đã thêm {n} địa danh vào danh sách chọn", { n }) : t("Tất cả đã có trong danh sách chọn")); };
  const groups = [...new Set(ps.map((p) => p.r))];
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Yêu thích")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Những nơi bạn quan tâm")}</h1><p>{t("Yêu thích chỉ là nơi lưu lại. Muốn đưa vào chuyến đi, hãy thêm vào danh sách chọn.")}</p></div>{ps.length > 0 && <button className="btn" onClick={toQueue}>{t("Thêm tất cả vào danh sách chọn")}</button>}</header>
      {!ps.length ? <Empty title={t("Chưa có địa danh yêu thích")} text={t("Bấm biểu tượng trái tim trên bất kỳ địa danh nào để lưu lại. Dữ liệu được lưu trên thiết bị này.")} action={<Link href="/kham-pha" className="btn">{t("Đi khám phá")}</Link>} /> :
        groups.map((g) => <section key={g} style={{ marginBottom: 28 }}><h2 style={{ fontSize: "1.3rem" }}>{rn(regionById[g])}</h2><div className="cards">{ps.filter((p) => p.r === g).map((p) => <PlaceCard key={p.id} p={p} note={q.includes(p.id) ? <small className="grp">{t("Đã trong danh sách chọn")}</small> : undefined} />)}</div></section>)}
    </div>
  );
}

export function Queue() {
  const { t, rn } = useI18n(); const queue = useStore((s) => s.queue); const fav = useStore((s) => s.fav); const trips = useStore((s) => s.trips);
  const [target, setTarget] = useState("new"); const [msg, setMsg] = useState<{ ok: string; warn: string } | null>(null); const [name, setName] = useState("");
  const ps = queue.map((id) => placeById[id]).filter(Boolean); const regs = [...new Set(ps.map((p) => p.r))];
  const favNot = fav.filter((id) => !queue.includes(id));
  const doImport = () => {
    if (!ps.length) return; let tid = target;
    if (target === "new") { tid = createTrip(name.trim() || (regs.length === 1 ? t("Chuyến đi {r}", { r: rn(regionById[regs[0]]) }) : t("Chuyến đi nhiều vùng")), { regions: regs, days: Math.max(2, Math.min(7, Math.ceil(ps.length / 3))) }); }
    const before = queue.slice(); const res = importToTrip(tid, before, true); setActiveTrip(tid);
    const rest = before.filter((id) => !res.added.includes(id) && !res.existing.includes(id));
    setMsg({ ok: t("Đã đưa {a} địa danh vào lịch trình.", { a: res.added.length }) + (res.existing.length ? " " + t("{n} địa danh đã có sẵn trong chuyến nên không thêm lại.", { n: res.existing.length }) : ""), warn: rest.length ? t("Còn {n} địa danh chưa nhập được và vẫn nằm trong danh sách chọn.", { n: rest.length }) : "" });
  };
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Danh sách đã chọn")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Những nơi chuẩn bị đưa vào chuyến đi")}</h1><p>{t("Chọn từ nhiều vùng, rồi đưa vào lịch trình trong một lần. Danh sách này độc lập với Yêu thích.")}</p></div></header>
      {msg && <div className="banner ok" role="status"><p>{msg.ok}</p>{msg.warn && <p>{msg.warn}</p>}<Link href="/lich-trinh" className="btn sm">{t("Mở lịch trình")}</Link></div>}
      {!ps.length ? <Empty title={t("Danh sách chọn đang trống")} text={t("Bấm dấu + trên địa danh để thêm. Trang bạn đang xem sẽ được giữ nguyên.")} action={<div className="cta-row" style={{ justifyContent: "center" }}><Link href="/kham-pha" className="btn">{t("Khám phá")}</Link>{favNot.length > 0 && <button className="btn ghost" onClick={() => favNot.forEach((id) => addQueue(id))}>{t("Chuyển {n} địa danh yêu thích sang đây", { n: favNot.length })}</button>}</div>} /> : <>
        <div className="panel"><div className="grid3"><div className="field"><label htmlFor="tt">{t("Đưa vào")}</label><select id="tt" value={target} onChange={(e) => setTarget(e.target.value)}><option value="new">{t("Tạo chuyến mới")}</option>{trips.map((x) => <option key={x.id} value={x.id}>{t("Bổ sung vào")}: {x.name}</option>)}</select></div>
          {target === "new" && <div className="field"><label htmlFor="tn">{t("Tên chuyến đi")}</label><input id="tn" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Tự đặt tên")} /></div>}
          <div className="field"><label>&nbsp;</label><button className="btn" onClick={doImport}>{t("Đưa {n} điểm vào lịch trình", { n: ps.length })}</button></div></div>
          {regs.length > 1 && <p className="muted small">{t("Bạn đã chọn {n} vùng khác nhau; bộ lập lịch sẽ tách chúng ra các ngày và cảnh báo khi hai vùng cách xa.", { n: regs.length })}</p>}
          <div className="cta-row"><button className="btn ghost sm" onClick={() => { removeQueue(queue); toast(t("Đã bỏ chọn tất cả")); }}>{t("Bỏ chọn tất cả")}</button>{favNot.length > 0 && <button className="btn ghost sm" onClick={() => { favNot.forEach((id) => addQueue(id)); toast(t("Đã chuyển {n} địa danh yêu thích", { n: favNot.length })); }}>{t("Chuyển {n} địa danh yêu thích sang đây", { n: favNot.length })}</button>}</div></div>
        {regs.map((g) => <section key={g} style={{ marginBottom: 24 }}><h2 style={{ fontSize: "1.25rem" }}>{rn(regionById[g])} <small className="muted">({ps.filter((p) => p.r === g).length})</small></h2>
          <ul className="qlist">{ps.filter((p) => p.r === g).map((p) => <li key={p.id}><Link href={`/dia-danh/${p.id}`}>{p.n}</Link><div><FavButton id={p.id} /><TripButton id={p.id} /></div></li>)}</ul></section>)}</>}
      {void update}{void PLACES}
    </div>
  );
}
