"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { REGIONS, AREAS, PLACES, INTERESTS, placeById, regionById, regionCover, type Region } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { Icon, Pic, PlaceCard, RegionCard, SectionHead, Chip } from "@/components/ui";
import { SearchBox } from "@/components/Shell";

const HERO = ["ha-giang", "da-lat", "hoi-an", "vung-tau", "ninh-binh", "phu-quoc", "hue", "phan-thiet"];
const ICONIC = ["xuanhuong", "deo-ma-pi-leng", "pho-co-hoi-an", "trang-an", "bai-truoc", "vinh-ha-long"];
const HIDDEN = ["khu-bao-ton-van-long", "thung-lung-pa-vi", "ghenh-rang-tien-sa", "hon-kho", "bai-xep", "thac-dray-nur", "ho-lak", "lang-chai-cua-van"];

function Hero() {
  const { t, rn, rt } = useI18n();
  const list = HERO.map((id) => regionById[id]).filter((r) => r && regionCover(r));
  const [i, setI] = useState(0); const [play, setPlay] = useState(true); const startX = useRef(0);
  useEffect(() => { if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlay(false); }, []);
  useEffect(() => { if (!play) return; const id = setInterval(() => setI((x) => (x + 1) % list.length), 7500); return () => clearInterval(id); }, [play, list.length]);
  const go = (d: number) => setI((x) => (x + d + list.length) % list.length);
  const cur = list[i];
  return (
    <section className="hero" aria-roledescription="carousel" aria-label={t("Các vùng đất nổi bật")} tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); }}
      onTouchStart={(e) => { startX.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - startX.current; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }}>
      {list.map((r, k) => { const c = regionCover(r)!; return <div key={r.id} className={"hero-slide" + (k === i ? " on" : "")} aria-hidden={k !== i}><Pic src={c.src} alt={c.alt} eager={k === 0} className={"kb m-" + r.motion} /></div>; })}
      <div className="hero-shade" />
      <div className="hero-in wrap">
        <p className="hero-brand">Dạo Việt</p>
        <h1>{t("Đi chậm, nhìn kỹ.")}</h1>
        <p className="lede">{t("Một cẩm nang Việt Nam bằng ảnh thật: chọn một vùng đất, đi từng chặng trên màn hình, rồi chuẩn bị chuyến đi của riêng bạn.")}</p>
        <SearchBox variant="hero" />
        <div className="hero-cta"><Link href="/vung-dat" className="btn light">{t("Khám phá vùng đất")}</Link><Link href="/goi-y" className="btn ghost-w">{t("Hôm nay đi đâu?")}</Link></div>
      </div>
      <div className="hero-foot wrap">
        <Link href={`/vung-dat/${cur.id}`} className="hero-now"><span>{t("Đang xem")}</span><b>{rn(cur)}</b><em>{rt(cur)}</em></Link>
        <div className="hero-ctl">
          <button onClick={() => go(-1)} aria-label={t("Vùng trước")}><Icon n="left" /></button>
          <div className="dots">{list.map((r, k) => <button key={r.id} className={k === i ? "on" : ""} aria-label={rn(r)} aria-current={k === i} onClick={() => setI(k)} />)}</div>
          <button onClick={() => go(1)} aria-label={t("Vùng sau")}><Icon n="right" /></button>
          <button onClick={() => setPlay(!play)} aria-label={play ? t("Tạm dừng chuyển cảnh") : t("Tự động chuyển cảnh")} aria-pressed={!play}>{play ? "❚❚" : "▶"}</button>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n(); const [area, setArea] = useState<string>("bac");
  const seenP = useStore((s) => s.seenPlaces); const [month, setMonth] = useState(0);
  useEffect(() => setMonth(new Date().getMonth() + 1), []);
  const inM = (r: Region) => (r.bm[0] <= r.bm[1] ? month >= r.bm[0] && month <= r.bm[1] : month >= r.bm[0] || month <= r.bm[1]);
  const seasonal = month ? REGIONS.filter((r) => regionCover(r) && inM(r)).sort((a, b) => a.bud - b.bud).slice(0, 4) : [];
  const iconic = ICONIC.map((id) => placeById[id]).filter((p) => p && p.img);
  const hidden = HIDDEN.map((id) => placeById[id]).filter((p) => p && p.img).slice(0, 4);
  const seen = seenP.map((id) => placeById[id]).filter(Boolean).slice(0, 4);
  return (
    <>
      <Hero />
      <section className="wrap sec">
        <SectionHead kicker={t("Việt Nam theo từng miền")} title={t("Chọn một vùng đất để bắt đầu")} action={<Link href="/vung-dat" className="btn ghost sm">{t("Xem tất cả vùng đất")}</Link>} />
        <div className="chips" role="tablist">{AREAS.map((a) => <Chip key={a.id} on={area === a.id} onClick={() => setArea(a.id)}>{t(a.name)}</Chip>)}</div>
        <div className="hscroll">{REGIONS.filter((r) => r.a === area && regionCover(r)).map((r) => <RegionCard key={r.id} r={r} />)}</div>
      </section>
      <section className="wrap sec">
        <SectionHead kicker={t("Địa danh tiêu biểu")} title={t("Sáu nơi để bắt đầu làm quen")} sub={t("Chọn lọc từ hàng trăm địa danh; mỗi trang chi tiết có ảnh, thông tin thực tế và ghi công đầy đủ.")} />
        <div className="cards">{iconic.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
      </section>
      <section className="band">
        <div className="wrap sec">
          <SectionHead kicker={t("Đi đâu theo sở thích")} title={t("Bạn muốn một chuyến đi như thế nào?")} />
          <div className="chips">{INTERESTS.map((x) => <Link key={x.id} className="chip" href={`/kham-pha?i=${x.id}`}>{t(x.name)}</Link>)}</div>
          <div className="cta-row"><Link href="/goi-y" className="btn">{t("Nhận gợi ý cá nhân hóa")}</Link><Link href="/goi-y#bat-ngo" className="btn ghost">{t("Đưa tôi đến một nơi bất ngờ")}</Link></div>
        </div>
      </section>
      {seasonal.length > 0 && <section className="wrap sec">
        <SectionHead kicker={t("Gợi ý theo mùa")} title={t("Tháng {m}: nên nghĩ đến đâu?", { m: month })} sub={t("Theo khí hậu thường gặp của từng vùng; luôn kiểm tra dự báo thời tiết trước khi đi.")} action={<Link href="/mua" className="btn ghost sm">{t("Xem cả năm")}</Link>} />
        <div className="grid4">{seasonal.map((r) => <RegionCard key={r.id} r={r} />)}</div>
      </section>}
      <section className="wrap sec">
        <SectionHead kicker={t("Những chuyến đi ngắn")} title={t("Cuối tuần này, đi một nơi gần")} action={<Link href="/bo-suu-tap" className="btn ghost sm">{t("Xem các chuyến đi ngắn")}</Link>} />
        <div className="trio">{[["Nửa ngày", "Một vòng quanh hồ, một bữa ăn chậm", "half"], ["Một ngày", "Một vùng, ba bốn điểm gần nhau", "day"], ["Hai ngày một đêm", "Đủ để ngủ lại và dậy sớm", "weekend"]].map(([a, b, c]) => <Link key={c} href={`/bo-suu-tap?t=${c}`} className="trio-card"><h3>{t(a)}</h3><p>{t(b)}</p><span>{t("Xem gợi ý")} →</span></Link>)}</div>
      </section>
      <section className="wrap sec">
        <SectionHead kicker={t("Những góc ít người biết")} title={t("Đi xa khỏi tuyến quen")} />
        <div className="cards">{hidden.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
      </section>
      {seen.length > 0 && <section className="wrap sec"><SectionHead kicker={t("Tiếp tục khám phá")} title={t("Nơi bạn vừa xem")} /><div className="cards">{seen.map((p) => <PlaceCard key={p.id} p={p} />)}</div></section>}
      <section className="wrap sec"><div className="cta-big"><h2>{t("Có vài nơi đã thích? Hãy biến chúng thành chuyến đi.")}</h2><p>{t("Chọn địa danh từ nhiều vùng, rồi đưa vào bộ lập lịch trình để chia ngày, ước tính chi phí và mở đường đi trên Google Maps.")}</p><div className="cta-row"><Link href="/lich-trinh" className="btn light">{t("Bắt đầu lập kế hoạch")}</Link><Link href="/da-chon" className="btn ghost-w">{t("Xem danh sách đã chọn")}</Link></div></div></section>
    </>
  );
}
export { PLACES };
