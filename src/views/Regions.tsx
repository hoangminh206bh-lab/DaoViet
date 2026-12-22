"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { REGIONS, AREAS, placesOf, regionById, regionCover, groupName, budgetLabel, placeById, type Region } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore, markSeen } from "@/lib/store";
import { generate, schedule, dayItems } from "@/lib/planner";
import { blankTrip } from "@/lib/store";
import { Chip, Pic, PlaceCard, RegionCard, SectionHead } from "@/components/ui";
import { LazyMap } from "./MapView";

export function RegionsIndex() {
  const { t } = useI18n(); const [area, setArea] = useState(""); const [mood, setMood] = useState("");
  const MOODS = [["bien", "Biển và đảo"], ["nui", "Núi và cao nguyên"], ["pho", "Phố và di sản"], ["song", "Sông nước"]] as const;
  const test = (r: Region, m: string) => { const s = (r.tag + " " + r.intro).toLowerCase(); return m === "bien" ? /biển|đảo|vịnh/.test(s) : m === "nui" ? /núi|đèo|cao nguyên|đá|đồi/.test(s) : m === "pho" ? /phố|cố đô|di sản|kiến trúc|thành phố/.test(s) : /sông|chợ nổi|miền tây|cồn/.test(s); };
  const list = REGIONS.filter((r) => (!area || r.a === area) && (!mood || test(r, mood)));
  return (
    <div className="wrap sec">
      <header className="sec-head"><div><span className="kicker">{t("Vùng đất")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Việt Nam, từng vùng một")}</h1><p>{t("Vùng du lịch không trùng khít với đơn vị hành chính; mỗi trang vùng ghi rõ tỉnh/thành hiện hành.")}</p></div></header>
      <div className="chips" style={{ marginBottom: 10 }}><Chip on={!area} onClick={() => setArea("")}>{t("Cả nước")}</Chip>{AREAS.map((a) => <Chip key={a.id} on={area === a.id} onClick={() => setArea(a.id)} count={REGIONS.filter((r) => r.a === a.id).length}>{t(a.name)}</Chip>)}</div>
      <div className="chips" style={{ marginBottom: 22 }}>{MOODS.map(([id, n]) => <Chip key={id} on={mood === id} onClick={() => setMood(mood === id ? "" : id)}>{t(n)}</Chip>)}</div>
      {list.length ? <div className="rgrid">{list.map((r, k) => <RegionCard key={r.id} r={r} big={k % 5 === 0} />)}</div> : <p className="muted">{t("Không có vùng nào khớp. Hãy bỏ bớt bộ lọc.")}</p>}
    </div>
  );
}

function monthsOf(r: Region) { const o: number[] = []; for (let m = r.bm[0]; ; m = (m % 12) + 1) { o.push(m); if (m === r.bm[1]) break; } return o; }

export function RegionView({ id }: { id: string }) {
  const r = regionById[id]; const { t, tx, rn, rt, lang } = useI18n();
  const ps = useMemo(() => placesOf(id), [id]); const [grp, setGrp] = useState(""); const [sel, setSel] = useState<string | null>(null); const [more, setMore] = useState(12);
  const seenR = useStore((s) => s.seenRegions);
  useEffect(() => { const f = ps.find((p) => p.img) || ps[0]; if (f) markSeenRegion(f.id, id); }, [id, ps]);
  const cv = regionCover(r); const photos = ps.filter((p) => p.img);
  const featured = [...photos].slice(0, 5); const shown = ps.filter((p) => !grp || p.g.includes(grp));
  const near = REGIONS.filter((x) => x.id !== id && Math.hypot(x.c[0] - r.c[0], x.c[1] - r.c[1]) < 0.9);
  const trip = useMemo(() => { const base = blankTrip("", { days: 2, pace: "balanced", regions: [id], items: ps.slice(0, 9).map((p) => ({ uid: p.id, placeId: p.id, day: null, slot: "sang" as const, pinned: false, mins: null, note: "", price: null })) }); return { ...base, items: generate(base).items }; }, [id, ps]);
  const dstyle = { "--ra": r.pal[2], "--rink": r.pal[1], "--rbg": r.pal[0] } as React.CSSProperties;
  void seenR;
  return (
    <div className={"region st-" + r.style} style={dstyle}>
      <section className="rhero">
        {cv && <Pic src={cv.src} alt={cv.alt} eager className={"kb m-" + r.motion} />}<div className="rhero-shade" />
        <div className="wrap rhero-in">
          <span className="kicker lt">{t(AREAS.find((a) => a.id === r.a)!.name)} · {r.adm.split(" (")[0]}</span>
          <h1>{rn(r)}</h1><p className="lede">{lang === "vi" ? r.tag : r.tagEn}</p>
          <div className="cta-row"><Link href={`/hanh-trinh/${id}`} className="btn light">{t("Bắt đầu hành trình hình ảnh")}</Link><Link href={`/ban-do?r=${id}`} className="btn ghost-w">{t("Xem trên bản đồ")}</Link></div>
        </div>
      </section>
      <section className="wrap sec intro-grid">
        <div><span className="kicker">{t("Giới thiệu")}</span><p className="big">{lang === "vi" ? r.intro : rt(r) + " " + (lang === "en" ? "" : "")}</p>
          {lang !== "vi" && <p className="muted note">{t("Phần giới thiệu chi tiết của vùng đất hiện có bằng tiếng Việt.")}</p>}
          {lang !== "vi" && <p>{r.intro}</p>}</div>
        <div><h3>{t("Điều gì khiến nơi này đáng khám phá")}</h3><ul className="why">{r.why.map((w) => <li key={w}>{w}</li>)}</ul></div>
      </section>
      <section className="wrap facts-row">
        <div><h4>{t("Thời gian phù hợp")}</h4><p>{r.best}</p></div><div><h4>{t("Thời lượng gợi ý")}</h4><p>{r.dur}</p></div><div><h4>{t("Cách di chuyển")}</h4><p>{r.tr}</p></div>
        <div><h4>{t("Ẩm thực và đời sống")}</h4><p>{r.food}</p></div><div><h4>{t("Mức chi tham khảo")}</h4><p>{t(budgetLabel(r.bud))} · {t("ước tính biên tập")}</p></div><div><h4>{t("Lưu ý hữu ích")}</h4><ul>{r.tips.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </section>
      <section className="wrap sec">
        <SectionHead kicker={t("Địa danh nổi bật")} title={t("Bắt đầu từ những nơi này")} />
        <div className={"feat n" + featured.length}>{featured.map((p, k) => <PlaceCard key={p.id} p={p} tall={k === 0 && featured.length > 3} />)}</div>
      </section>
      <section className="wrap sec" id="danh-sach">
        <SectionHead kicker={t("Danh sách đầy đủ")} title={t("{n} địa danh ở {r}", { n: ps.length, r: rn(r) })} />
        <div className="chips" style={{ marginBottom: 16 }}><Chip on={!grp} onClick={() => setGrp("")}>{t("Tất cả")}</Chip>{r.groups.filter((g) => ps.some((p) => p.g.includes(g.id))).map((g) => <Chip key={g.id} on={grp === g.id} onClick={() => setGrp(g.id)} count={ps.filter((p) => p.g.includes(g.id)).length}>{tx(g.name)}</Chip>)}</div>
        <div className="cards">{shown.slice(0, more).map((p) => <PlaceCard key={p.id} p={p} note={<small className="grp">{tx(groupName(id, p.g[0]))}</small>} />)}</div>
        {shown.length > more && <p className="center"><button className="btn ghost" onClick={() => setMore(more + 12)}>{t("Xem thêm")}</button></p>}
      </section>
      <section className="wrap sec"><SectionHead kicker={t("Bản đồ")} title={t("Vị trí các địa danh")} sub={t("Chỉ hiển thị ghim cho địa danh đã có tọa độ đối chiếu nguồn.")} />
        <div className="mapgrid one"><LazyMap places={ps.filter((p) => p.c)} height={420} selected={sel} onSelect={setSel} /></div></section>
      <section className="wrap sec">
        <SectionHead kicker={t("Lịch trình gợi ý")} title={t("Hai ngày ở {r}", { r: rn(r) })} sub={t("Sắp xếp tự động theo khoảng cách đường chim bay và thời lượng tham quan; bạn có thể đưa cả lịch này vào bộ lập lịch rồi chỉnh sửa.")} />
        <div className="days">{[1, 2].map((d) => { const its = schedule(dayItems(trip, d)); return its.length ? <div key={d} className="day"><h3>{t("Ngày {d}", { d })}</h3><ol>{its.map((s) => <li key={s.it.uid}><time>{s.start}</time><Link href={`/dia-danh/${s.it.placeId}`}>{placeById[s.it.placeId!].n}</Link></li>)}</ol></div> : null; })}</div>
        <p><Link href={`/lich-trinh?new=${id}`} className="btn">{t("Đưa vào bộ lập lịch")}</Link></p>
      </section>
      {near.length > 0 && <section className="wrap sec"><SectionHead kicker={t("Đi kết hợp")} title={t("Vùng lân cận có thể nối chuyến")} /><div className="grid4">{near.slice(0, 4).map((x) => <RegionCard key={x.id} r={x} />)}</div></section>}
      <section className="wrap sec"><p className="muted" style={{ fontSize: ".85rem" }}>{t("Đơn vị hành chính cấp tỉnh hiện hành (từ 1/7/2025):")} {r.adm}. {t("Thời gian, chi phí là gợi ý biên tập; hãy kiểm tra lại trước chuyến đi.")}</p></section>
    </div>
  );
}
function markSeenRegion(placeId: string, regionId: string) { void import("@/lib/store").then((m) => m.update((s) => { s.seenRegions = [regionId, ...s.seenRegions.filter((x) => x !== regionId)].slice(0, 12); void placeId; })); }
export { monthsOf, markSeen };
