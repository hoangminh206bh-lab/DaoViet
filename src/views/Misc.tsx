"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PLACES, REGIONS, AREAS, placeById, regionById, regionCover, budgetLabel, INTERESTS, interestName, type Place, type Region } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore, setVisited } from "@/lib/store";
import { crowKm } from "@/lib/geo";
import { Chip, Empty, PlaceCard, RegionCard, SectionHead, toast } from "@/components/ui";

const inM = (r: Region, m: number) => (r.bm[0] <= r.bm[1] ? m >= r.bm[0] && m <= r.bm[1] : m >= r.bm[0] || m <= r.bm[1]);
export function Seasons() {
  const { t, rn } = useI18n(); const [m, setM] = useState(0); useEffect(() => setM(new Date().getMonth() + 1), []);
  const list = m ? REGIONS.filter((r) => inM(r, m)) : [];
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Việt Nam theo mùa")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Đi đâu vào tháng này?")}</h1><p>{t("Gợi ý theo khí hậu thường gặp của từng vùng, do Dạo Việt biên tập. Không khẳng định hoa đang nở hay lễ hội đang diễn ra; hãy kiểm tra dự báo và thông báo địa phương.")}</p></div></header>
      <div className="chips" style={{ marginBottom: 22 }}>{Array.from({ length: 12 }, (_, i) => i + 1).map((x) => <Chip key={x} on={m === x} onClick={() => setM(x)}>{t("Tháng {m}", { m: x })}</Chip>)}</div>
      {m > 0 && <><h2 style={{ fontSize: "1.3rem" }}>{t("{n} vùng thường dễ chịu vào tháng {m}", { n: list.length, m })}</h2><div className="seasons">{list.map((r) => <div key={r.id} className="sea"><RegionCard r={r} /><p className="muted small"><b>{rn(r)}</b>: {r.best}</p></div>)}</div></>}
    </div>
  );
}

type Col = { id: string; name: string; desc: string; f: (p: Place) => boolean };
const COLS: Col[] = [
  { id: "di-cham", name: "Những nơi để đi chậm", desc: "Yên tĩnh, ít phải vội, đi bộ nhẹ.", f: (p) => p.i.includes("yen-tinh") && p.w === 1 },
  { id: "khong-voi", name: "Một ngày không cần vội", desc: "Điểm nhỏ, đủ cho một buổi thong thả.", f: (p) => p.h <= 2.5 && p.w === 1 && (p.i.includes("yen-tinh") || p.i.includes("di-bo-nhe")) },
  { id: "cung-duong", name: "Những cung đường đáng nhớ", desc: "Đèo, mũi đất, đường ven biển.", f: (p) => p.tg.some((x) => /đèo|cung đường|mũi đất|vòng quanh đảo/.test(x)) },
  { id: "tren-cao", name: "Việt Nam nhìn từ trên cao", desc: "Đỉnh núi, đài quan sát, cáp treo, toàn cảnh.", f: (p) => p.tg.some((x) => /toàn cảnh|đỉnh núi|cáp treo|hải đăng/.test(x)) },
  { id: "sau-hoang-hon", name: "Thành phố sau khi mặt trời lặn", desc: "Chợ đêm, cầu, phố đi bộ và ánh đèn.", f: (p) => p.i.includes("ve-dem") },
  { id: "hai-nguoi", name: "Những nơi dành cho hai người", desc: "Lãng mạn, dễ đi, đẹp lúc chiều.", f: (p) => p.i.includes("lang-man") || (p.who.includes("couple") && p.i.includes("yen-tinh") && p.i.includes("chup-anh")) },
  { id: "ben-ho", name: "Những buổi sáng bên mặt hồ", desc: "Hồ, đầm và bến nước.", f: (p) => p.tg.some((x) => /hồ|đầm|sông/.test(x)) && p.w <= 2 },
  { id: "it-di-bo", name: "Một chuyến đi ít phải đi bộ", desc: "Phù hợp người lớn tuổi và trẻ nhỏ.", f: (p) => p.w === 1 && p.who.includes("elderly") },
  { id: "am-thuc", name: "Khám phá Việt Nam qua ẩm thực", desc: "Chợ, làng chài, phố ăn.", f: (p) => p.i.includes("am-thuc") },
];
function plan(rid: string, cap: number) {
  const ps = PLACES.filter((p) => p.r === rid && p.h <= cap); if (!ps.length) return [];
  const out = [ps.find((p) => p.img) || ps[0]]; let h = out[0].h;
  while (out.length < 4) { const last = out[out.length - 1]; const nx = ps.filter((p) => !out.includes(p) && h + p.h + 0.5 <= cap).sort((a, b) => (last.c && a.c ? crowKm(last.c, a.c) : 99) - (last.c && b.c ? crowKm(last.c, b.c) : 99))[0]; if (!nx) break; out.push(nx); h += nx.h + 0.5; }
  return out;
}
export function Collections() {
  const { t, rn } = useI18n(); const sp = useSearchParams(); const [tab, setTab] = useState(""); const [open, setOpen] = useState("");
  useEffect(() => setTab(sp.get("t") || ""), [sp]);
  const T = [["half", "Nửa ngày", 4], ["day", "Một ngày", 9], ["weekend", "Hai ngày một đêm", 16]] as const;
  const cur = T.find((x) => x[0] === tab);
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Bộ sưu tập")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Bộ sưu tập chủ đề và chuyến đi ngắn")}</h1></div></header>
      <SectionHead title={t("Chuyến đi ngắn")} sub={t("Chọn quỹ thời gian, Dạo Việt ghép các điểm gần nhau (đường chim bay) trong từng vùng.")} />
      <div className="chips" style={{ marginBottom: 16 }}>{T.map(([k, n]) => <Chip key={k} on={tab === k} onClick={() => setTab(tab === k ? "" : k)}>{t(n)}</Chip>)}</div>
      {cur && <div className="rgrid2">{REGIONS.map((r) => { const pl = cur[0] === "weekend" ? [...plan(r.id, 8), ...plan(r.id, 8).slice(0, 0)] : plan(r.id, cur[2]); const more = cur[0] === "weekend" ? PLACES.filter((p) => p.r === r.id && !pl.includes(p) && p.h <= 8).slice(0, 3) : []; const all = [...pl, ...more]; return all.length ? <div key={r.id} className="trio-card"><h3><Link href={`/vung-dat/${r.id}`}>{rn(r)}</Link></h3><ol>{all.map((p) => <li key={p.id}><Link href={`/dia-danh/${p.id}`}>{p.n}</Link></li>)}</ol><Link href={`/lich-trinh?new=${r.id}`} className="btn ghost sm">{t("Đưa vào lịch trình")}</Link></div> : null; })}</div>}
      <div style={{ marginTop: 36 }}><SectionHead title={t("Bộ sưu tập theo chủ đề")} /></div>
      {COLS.map((c) => { const list = PLACES.filter(c.f).sort((a, b) => Number(!!b.img) - Number(!!a.img)); return (
        <section key={c.id} id={c.id} className="col"><div className="sec-head"><div><h2 style={{ fontSize: "1.4rem" }}>{t(c.name)}</h2><p>{t(c.desc)} · {t("{n} địa danh", { n: list.length })}</p></div>{list.length > 4 && <button className="btn ghost sm" onClick={() => setOpen(open === c.id ? "" : c.id)}>{open === c.id ? t("Thu gọn") : t("Xem tất cả")}</button>}</div>
          {list.length ? <div className="cards">{list.slice(0, open === c.id ? 60 : 4).map((p) => <PlaceCard key={p.id} p={p} />)}</div> : <p className="muted">{t("Chưa có địa danh phù hợp.")}</p>}</section>); })}
    </div>
  );
}

export function Compare() {
  const { t, rn } = useI18n(); const [sel, setSel] = useState<string[]>(["da-lat", "phan-thiet"]);
  const rows = sel.map((id) => regionById[id]).filter(Boolean); const tog = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 3 ? [...s.slice(1), id] : [...s, id]));
  const top = (r: Region) => { const c: Record<string, number> = {}; PLACES.filter((p) => p.r === r.id).forEach((p) => p.i.forEach((i) => (c[i] = (c[i] || 0) + 1))); return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([i]) => t(interestName(i))).join(", "); };
  const hours = (r: Region) => { const ps = PLACES.filter((p) => p.r === r.id); return ps.length ? Math.round((ps.reduce((a, p) => a + p.w, 0) / ps.length) * 10) / 10 : 0; };
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("So sánh")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("So sánh 2–3 vùng đất")}</h1><p>{t("Chọn tối đa 3 vùng. Số liệu về chi phí và thời gian là gợi ý biên tập.")}</p></div></header>
      <div className="chips" style={{ marginBottom: 20 }}>{REGIONS.map((r) => <Chip key={r.id} on={sel.includes(r.id)} onClick={() => tog(r.id)}>{rn(r)}</Chip>)}</div>
      {rows.length < 2 ? <Empty title={t("Hãy chọn ít nhất 2 vùng")} /> : <div className="tscroll"><table className="cmp"><thead><tr><th />{rows.map((r) => <th key={r.id}><Link href={`/vung-dat/${r.id}`}>{rn(r)}</Link></th>)}</tr></thead><tbody>
        {([["Miền", (r: Region) => t(AREAS.find((a) => a.id === r.a)!.name)], ["Thời gian phù hợp", (r: Region) => r.best], ["Thời lượng gợi ý", (r: Region) => r.dur], ["Mức vận động", (r: Region) => [t("Nhẹ"), t("Vừa"), t("Nhiều")][r.act - 1] + ` (${t("trung bình đi bộ")} ${hours(r)}/3)`], ["Mức chi tham khảo", (r: Region) => t(budgetLabel(r.bud))], ["Trải nghiệm nổi bật", top], ["Số địa danh", (r: Region) => String(PLACES.filter((p) => p.r === r.id).length)], ["Cách di chuyển", (r: Region) => r.tr]] as [string, (r: Region) => string][]).map(([k, f]) => <tr key={k}><th scope="row">{t(k)}</th>{rows.map((r) => <td key={r.id}>{f(r)}</td>)}</tr>)}</tbody></table></div>}
    </div>
  );
}

export function Journal() {
  const { t, rn } = useI18n(); const vis = useStore((s) => s.visited); const ids = Object.keys(vis).filter((id) => placeById[id]);
  const stamps = REGIONS.map((r) => ({ r, n: ids.filter((id) => placeById[id].r === r.id).length, total: PLACES.filter((p) => p.r === r.id).length })).filter((x) => x.n > 0);
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Nhật ký")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Hộ chiếu Dạo Việt")}</h1><p>{t("Những nơi bạn đã đến, ghi chú riêng và dấu mốc từng vùng. Chỉ lưu trên thiết bị này.")}</p></div></header>
      {!ids.length ? <Empty title={t("Chưa có nơi nào được đánh dấu là đã đến")} text={t("Mở một trang địa danh và bấm “Đánh dấu đã đến”.")} action={<Link href="/kham-pha" className="btn">{t("Đi khám phá")}</Link>} /> : <>
        <div className="stamps">{stamps.map((s) => <Link key={s.r.id} href={`/vung-dat/${s.r.id}`} className="stamp" style={{ borderColor: s.r.pal[2], color: s.r.pal[1] }}><b>{rn(s.r)}</b><span>{s.n}/{s.total}</span></Link>)}</div>
        <ul className="jlist">{ids.map((id) => { const p = placeById[id]; return <li key={id}><div><Link href={`/dia-danh/${id}`}><b>{p.n}</b></Link> <small className="muted">{rn(regionById[p.r])}</small></div><div className="grid2"><input className="inp" type="date" aria-label={t("Ngày tham quan")} value={vis[id].date} onChange={(e) => setVisited(id, { ...vis[id], date: e.target.value })} /><input className="inp" placeholder={t("Ghi chú riêng của bạn")} value={vis[id].note} onChange={(e) => setVisited(id, { ...vis[id], note: e.target.value })} /></div><button className="mini" onClick={() => { setVisited(id, null); toast(t("Đã bỏ đánh dấu")); }}>{t("Bỏ đánh dấu")}</button></li>; })}</ul></>}
    </div>
  );
}

export function Contact() {
  const { t, rn } = useI18n(); const sp = useSearchParams(); const [f, setF] = useState({ name: "", email: "", type: "loi", region: "", place: "", page: "", msg: "" }); const [st, setSt] = useState("");
  useEffect(() => { const pid = sp.get("p"); if (pid && placeById[pid]) setF((x) => ({ ...x, region: placeById[pid].r, place: placeById[pid].n, page: `${location.origin}${process.env.NEXT_PUBLIC_BASE_PATH || ""}/dia-danh/${pid}/`, type: "chinh-sua" })); }, [sp]);
  const TYPES: Record<string, string> = { loi: "Báo lỗi", "chinh-sua": "Đề xuất chỉnh sửa thông tin", anh: "Ảnh hoặc ghi công ảnh", "goi-y": "Góp ý chung", "hop-tac": "Hợp tác" };
  const body = `${t("Loại góp ý")}: ${t(TYPES[f.type])}\n${t("Họ tên")}: ${f.name}\n${t("Email phản hồi")}: ${f.email}\n${t("Vùng đất")}: ${f.region ? regionById[f.region]?.n : ""}\n${t("Địa danh")}: ${f.place}\n${t("Trang")}: ${f.page}\n\n${f.msg}`;
  const to = "hoangminh206bh@gmail.com";
  const mailto = `mailto:${to}?subject=${encodeURIComponent("[Dạo Việt] " + t(TYPES[f.type]) + (f.place ? " — " + f.place : ""))}&body=${encodeURIComponent(body)}`;
  const valid = f.msg.trim().length >= 5;
  return (
    <div className="narrow sec"><header className="sec-head"><div><span className="kicker">{t("Liên hệ")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Liên hệ và góp ý")}</h1><p>{t("Trang web tĩnh, chưa có dịch vụ gửi biểu mẫu nên Dạo Việt không giả lập việc gửi. Bạn có thể mở ứng dụng email với nội dung đã điền sẵn hoặc sao chép nội dung.")}</p></div></header>
      <form className="panel" onSubmit={(e) => { e.preventDefault(); if (valid) { setSt(t("Đã mở ứng dụng email của bạn. Thư chỉ được gửi khi bạn bấm Gửi trong ứng dụng đó.")); window.location.href = mailto; } }}>
        <div className="grid2"><div className="field"><label htmlFor="cn">{t("Họ tên")}</label><input id="cn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></div><div className="field"><label htmlFor="ce">{t("Email phản hồi")}</label><input id="ce" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
          <div className="field"><label htmlFor="ct">{t("Loại góp ý")}</label><select id="ct" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{t(v)}</option>)}</select></div>
          <div className="field"><label htmlFor="cr">{t("Vùng đất liên quan")}</label><select id="cr" value={f.region} onChange={(e) => setF({ ...f, region: e.target.value, place: "" })}><option value="">—</option>{REGIONS.map((r) => <option key={r.id} value={r.id}>{rn(r)}</option>)}</select></div>
          <div className="field"><label htmlFor="cp">{t("Địa danh liên quan")}</label><input id="cp" value={f.place} onChange={(e) => setF({ ...f, place: e.target.value })} list="pl-list" /><datalist id="pl-list">{PLACES.filter((p) => !f.region || p.r === f.region).map((p) => <option key={p.id} value={p.n} />)}</datalist></div>
          <div className="field"><label htmlFor="cg">{t("Trang xảy ra lỗi (URL)")}</label><input id="cg" value={f.page} onChange={(e) => setF({ ...f, page: e.target.value })} /></div></div>
        <div className="field"><label htmlFor="cm">{t("Nội dung mô tả / đề xuất chỉnh sửa")}</label><textarea id="cm" value={f.msg} onChange={(e) => setF({ ...f, msg: e.target.value })} required minLength={5} /><small>{t("Không nhập thông tin nhạy cảm.")}</small></div>
        <div className="cta-row"><button className="btn" type="submit" disabled={!valid}>{t("Mở ứng dụng email")}</button><button type="button" className="btn ghost" disabled={!valid} onClick={() => { void navigator.clipboard.writeText(`${to}\n\n${body}`).then(() => setSt(t("Đã sao chép nội dung. Hãy dán vào email gửi tới {e}.", { e: to }))); }}>{t("Sao chép nội dung")}</button></div>
        {st && <p role="status" className="banner ok">{st}</p>}<p className="muted small">{t("Email tiếp nhận")}: <a href={`mailto:${to}`}>{to}</a></p>
      </form>
    </div>
  );
}

export type CreditRow = { id: string; n: string; r: string; author: string; license: string; src: string; lic: string; sourceLabel: string };
export function SourcesView({ rows, stats }: { rows: CreditRow[]; stats: { places: number; regions: number; withImage: number; withCoord: number; legacy: number; added: number } }) {
  const { t, rn } = useI18n(); const [q, setQ] = useState(""); const l = useMemo(() => rows.filter((x) => !q || (x.n + x.author).toLowerCase().includes(q.toLowerCase())), [rows, q]);
  return (
    <div className="wrap sec"><header className="sec-head"><div><span className="kicker">{t("Nguồn dữ liệu")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Nguồn dữ liệu và ghi công ảnh")}</h1></div></header>
      <div className="panel"><h3>{t("Trạng thái dữ liệu hiện tại")}</h3><ul className="bul"><li>{t("{n} vùng đất và {p} địa danh; trong đó {l} địa danh kế thừa từ phiên bản trước (đã có nội dung và bản dịch 4 ngôn ngữ) và {a} địa danh mới do Dạo Việt biên tập.", { n: stats.regions, p: stats.places, l: stats.legacy, a: stats.added })}</li><li>{t("{n} địa danh có ảnh thật kèm tác giả và giấy phép; {m} địa danh chưa có ảnh đã xác minh (hiển thị ảnh đại diện vùng có ghi chú).", { n: stats.withImage, m: stats.places - stats.withImage })}</li><li>{t("{n} địa danh có tọa độ đối chiếu nguồn (Wikipedia hoặc OpenStreetMap); các địa danh còn lại không được đặt ghim.", { n: stats.withCoord })}</li><li>{t("Giá vé, giờ mở cửa chưa được xác minh cho phần lớn địa danh; trang chi tiết ghi rõ điều này.")}</li><li>{t("Nội dung địa danh mới chưa được dịch sang 4 ngôn ngữ ngoài tiếng Việt; giao diện thì đã có đủ 5 ngôn ngữ.")}</li></ul>
        <h4>{t("Nguồn")}</h4><ul className="bul"><li>{t("Dữ liệu và nội dung 77 địa danh ban đầu: kho mã nguồn Dạo Việt (nhánh main), kèm nguồn tham khảo ghi ở từng trang.")}</li><li>Wikipedia, Wikimedia Commons — {t("ảnh và tọa độ; mỗi ảnh ghi tác giả, giấy phép, liên kết gốc.")}</li><li>OpenStreetMap contributors (ODbL) — {t("bản đồ nền và một số tọa độ.")}</li><li>{t("Danh sách đơn vị hành chính: Nghị quyết 202/2025/QH15 (hiệu lực 12/6/2025).")}</li></ul></div>
      <h2 style={{ marginTop: 28 }}>{t("Ghi công từng ảnh")}</h2><div className="field"><label htmlFor="sq">{t("Lọc theo tên địa danh hoặc tác giả")}</label><input id="sq" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="tscroll"><table className="cmp"><thead><tr><th>{t("Địa danh")}</th><th>{t("Tác giả")}</th><th>{t("Giấy phép")}</th><th>{t("Nguồn")}</th></tr></thead><tbody>{l.map((x) => <tr key={x.id + x.src}><td><Link href={`/dia-danh/${x.id}`}>{x.n}</Link><small className="muted"> {rn(regionById[x.r])}</small></td><td>{x.author}</td><td><a href={x.lic} target="_blank" rel="noopener noreferrer">{x.license}</a></td><td><a href={x.src} target="_blank" rel="noopener noreferrer">{x.sourceLabel}</a></td></tr>)}</tbody></table></div>
      {void regionCover}{void INTERESTS}
    </div>
  );
}
