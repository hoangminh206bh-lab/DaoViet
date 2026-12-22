"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { INTERESTS, WHO, MONTHS, REGIONS, PLACES, placeById, placeImage, regionById, AREAS } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore, update, emptyPrefs, type Prefs } from "@/lib/store";
import { recommend, recommendRegions, hasPrefs } from "@/lib/recommend";
import { Chip, FavButton, TripButton, PlaceCard, Pic, RegionCard, Empty } from "@/components/ui";

export default function Reco() {
  const { t, rn, tx } = useI18n(); const f = useStore((s) => s.prefs); const seen = useStore((s) => s.seenPlaces); const surprised = useStore((s) => s.surprised);
  const set = (p: Partial<Prefs>) => update((s) => { s.prefs = { ...s.prefs, ...p }; });
  const tog = (k: "interests" | "who", v: string) => set({ [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] } as Partial<Prefs>);
  const recs = useMemo(() => (hasPrefs(f) ? recommend(f, seen, { limit: 12 }) : []), [f, seen]);
  const regs = useMemo(() => (hasPrefs(f) ? recommendRegions(f, seen) : []), [f, seen]);
  // Hôm nay đi đâu
  const [td, setTd] = useState<{ time: string; who: string; weather: string; area: string }>({ time: "", who: "", weather: "", area: "" });
  const today = useMemo(() => {
    if (!td.time && !td.who && !td.weather && !td.area) return [];
    const p: Prefs = { ...emptyPrefs(), who: td.who ? [td.who] : [], interests: td.weather === "mua" ? ["trong-nha"] : [], month: new Date().getMonth() + 1 };
    let r = recommend(p, seen, { limit: 60 }).filter((x) => (!td.area || regionById[x.p.r].a === td.area) && (td.time === "half" ? x.p.h <= 3 : td.time === "day" ? x.p.h <= 8 : true));
    if (td.weather === "nang") r = r.filter((x) => x.p.i.includes("bien-dao") || x.p.i.includes("thien-nhien") || x.p.w <= 2); return r.slice(0, 4);
  }, [td, seen]);
  const [sur, setSur] = useState<string | null>(null);
  const surprise = () => {
    const pool = recommend(f, seen, { limit: 80 }).filter((x) => x.p.img && !surprised.includes(x.p.id)); const list = pool.length ? pool : recommend(f, seen, { limit: 80 }).filter((x) => x.p.img);
    const pick = list[Math.floor(Math.random() * list.length)]; if (!pick) return; setSur(pick.p.id); update((s) => { s.surprised = [pick.p.id, ...s.surprised].slice(0, 20); });
  };
  const sp = sur ? placeById[sur] : null; const spr = sp ? recommend(f, seen, { limit: 200 }).find((x) => x.p.id === sp.id) : null;
  return (
    <div className="wrap sec">
      <header className="sec-head"><div><span className="kicker">{t("Gợi ý")}</span><h1 style={{ fontSize: "2.2rem" }}>{t("Gợi ý cho riêng bạn")}</h1><p>{t("Chọn bao nhiêu tùy thích, bỏ qua lúc nào cũng được. Dạo Việt không tự đoán sở thích khi bạn chưa chọn.")}</p></div><button className="btn ghost sm" onClick={() => update((s) => { s.prefs = emptyPrefs(); })}>{t("Đặt lại hồ sơ sở thích")}</button></header>
      <div className="reco-grid">
        <div className="panel">
          <h3>{t("Bạn thích gì?")}</h3><div className="chips">{INTERESTS.map((i) => <Chip key={i.id} on={f.interests.includes(i.id)} onClick={() => tog("interests", i.id)}>{t(i.name)}</Chip>)}</div>
          <h3 style={{ marginTop: 18 }}>{t("Đi cùng ai?")}</h3><div className="chips">{WHO.map((w) => <Chip key={w.id} on={f.who.includes(w.id)} onClick={() => tog("who", w.id)}>{t(w.name)}</Chip>)}
            <Chip on={f.lowActivity} onClick={() => set({ lowActivity: !f.lowActivity, active: false })}>{t("Không muốn vận động nhiều")}</Chip><Chip on={f.active} onClick={() => set({ active: !f.active, lowActivity: false })}>{t("Thích trải nghiệm năng động")}</Chip></div>
          <div className="grid3" style={{ marginTop: 18 }}>
            <div className="field"><label htmlFor="rm">{t("Tháng dự kiến đi")}</label><select id="rm" value={f.month ?? 0} onChange={(e) => set({ month: +e.target.value || null })}><option value={0}>{t("Chưa chọn")}</option>{MONTHS.map((m) => <option key={m} value={m}>{t("Tháng {m}", { m })}</option>)}</select></div>
            <div className="field"><label htmlFor="rb">{t("Ngân sách")}</label><select id="rb" value={f.budget ?? 0} onChange={(e) => set({ budget: +e.target.value || null })}><option value={0}>{t("Chưa chọn")}</option><option value={1}>{t("Tiết kiệm")}</option><option value={2}>{t("Vừa phải")}</option><option value={3}>{t("Thoải mái")}</option><option value={4}>{t("Cao cấp")}</option></select></div>
            <div className="field"><label htmlFor="rp">{t("Nhịp độ")}</label><select id="rp" value={f.pace} onChange={(e) => set({ pace: e.target.value })}><option value="">{t("Chưa chọn")}</option><option value="relaxed">{t("Thong thả")}</option><option value="balanced">{t("Vừa phải")}</option><option value="packed">{t("Dày")}</option></select></div>
            <div className="field"><label htmlFor="rd">{t("Thời gian rảnh")}</label><select id="rd" value={f.days ?? 0} onChange={(e) => set({ days: +e.target.value || null })}><option value={0}>{t("Chưa chọn")}</option>{[1, 2, 3, 5, 7].map((d) => <option key={d} value={d}>{t("{n} ngày", { n: d })}</option>)}</select></div>
            <div className="field"><label htmlFor="rv">{t("Phương tiện")}</label><select id="rv" value={f.vehicle} onChange={(e) => set({ vehicle: e.target.value })}><option value="">{t("Chưa chọn")}</option><option value="oto">{t("Ô tô")}</option><option value="xemay">{t("Xe máy")}</option><option value="may-bay">{t("Máy bay")}</option><option value="tau-xe">{t("Tàu / xe khách")}</option></select></div>
            <div className="field"><label htmlFor="ro">{t("Khu vực xuất phát")}</label><select id="ro" value={f.origin} onChange={(e) => set({ origin: e.target.value })}><option value="">{t("Chưa chọn")}</option>{AREAS.map((a) => <option key={a.id} value={a.id}>{t(a.name)}</option>)}</select></div>
          </div>
          <div className="chips"><Chip on={f.preferUnseen} onClick={() => set({ preferUnseen: !f.preferUnseen })}>{t("Ưu tiên nơi tôi chưa xem")}</Chip></div>
        </div>
        <div>
          {!hasPrefs(f) ? <Empty title={t("Chọn vài điều bạn thích để bắt đầu")} text={t("Kết quả sẽ thay đổi ngay khi bạn thêm hoặc bỏ một lựa chọn. Bạn cũng có thể dùng “Hôm nay đi đâu?” bên dưới mà không cần chọn gì ở đây.")} /> : <>
            {regs.length > 0 && <><h3>{t("Vùng đất hợp với bạn")}</h3><div className="grid3 regmini">{regs.slice(0, 3).map((x) => <RegionCard key={x.r.id} r={x.r} />)}</div></>}
            <h3 style={{ marginTop: 18 }}>{t("Địa danh gợi ý")}</h3>
            <div className="cards">{recs.map((x) => <PlaceCard key={x.p.id} p={x.p} note={<div className="why"><span className={"tier " + x.tier}>{x.tier === "full" ? t("Khớp toàn bộ") : t("Khớp một phần")}</span><small>{x.reasons.map((r) => t(r)).join(" · ")}</small></div>} />)}</div>
            {!recs.length && <p className="muted">{t("Chưa có địa danh khớp. Thử bỏ bớt một điều kiện.")}</p>}</>}
        </div>
      </div>
      <section id="hom-nay" className="band2"><h2>{t("Hôm nay đi đâu?")}</h2><p className="muted">{t("Ba lựa chọn đơn giản, nhận ngay vài gợi ý. Không cần hồ sơ sở thích.")}</p>
        <div className="grid3"><div className="field"><label>{t("Bạn có bao lâu?")}</label><div className="chips">{[["half", "Nửa ngày"], ["day", "Một ngày"], ["multi", "Cuối tuần"]].map(([k, n]) => <Chip key={k} on={td.time === k} onClick={() => setTd({ ...td, time: td.time === k ? "" : k })}>{t(n)}</Chip>)}</div></div>
          <div className="field"><label>{t("Đi cùng ai?")}</label><div className="chips">{WHO.slice(0, 4).map((w) => <Chip key={w.id} on={td.who === w.id} onClick={() => setTd({ ...td, who: td.who === w.id ? "" : w.id })}>{t(w.name)}</Chip>)}</div></div>
          <div className="field"><label>{t("Thời tiết và khu vực")}</label><div className="chips"><Chip on={td.weather === "nang"} onClick={() => setTd({ ...td, weather: td.weather === "nang" ? "" : "nang" })}>{t("Trời nắng")}</Chip><Chip on={td.weather === "mua"} onClick={() => setTd({ ...td, weather: td.weather === "mua" ? "" : "mua" })}>{t("Trời mưa")}</Chip>{AREAS.map((a) => <Chip key={a.id} on={td.area === a.id} onClick={() => setTd({ ...td, area: td.area === a.id ? "" : a.id })}>{t(a.name)}</Chip>)}</div></div></div>
        {today.length > 0 && <div className="cards" style={{ marginTop: 14 }}>{today.map((x) => <PlaceCard key={x.p.id} p={x.p} />)}</div>}
        {(td.time || td.who || td.weather || td.area) && !today.length && <p className="muted">{t("Chưa có gợi ý khớp; thử đổi một điều kiện.")}</p>}
      </section>
      <section id="bat-ngo" className="band2"><h2>{t("Đưa tôi đến một nơi bất ngờ")}</h2><p className="muted">{hasPrefs(f) ? t("Chọn ngẫu nhiên trong những nơi hợp với hồ sơ của bạn, tránh lặp lại.") : t("Chưa chọn sở thích nên Dạo Việt sẽ chọn ngẫu nhiên trong toàn bộ địa danh có ảnh.")}</p>
        <button className="btn bronze" onClick={surprise}>{sp ? t("Một nơi khác") : t("Bất ngờ đi")}</button>
        {sp && <div className="surprise"><div className="s-img"><Pic src={placeImage(sp).src} alt={tx(placeImage(sp).alt)} /></div><div><span className="kicker">{rn(regionById[sp.r])}</span><h3>{sp.n}</h3><p>{tx(sp.t)}</p>{spr && spr.reasons.length > 0 && <p className="muted">{t("Vì sao:")} {spr.reasons.map((r) => t(r)).join(" · ")}</p>}<div className="cta-row"><Link href={`/dia-danh/${sp.id}`} className="btn sm">{t("Xem chi tiết")}</Link><FavButton id={sp.id} variant="full" /><TripButton id={sp.id} variant="full" /></div></div></div>}
      </section>
      {void REGIONS}{void PLACES}
    </div>
  );
}
