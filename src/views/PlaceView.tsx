"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { PLACES, placeById, regionById, groupName, interestName, walkLabel, monthsText, WHO, asset, placeImage } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { useStore, markSeen, setVisited } from "@/lib/store";
import { nearest, mapsRouteUrl, mapsPlaceUrl, fmtKm } from "@/lib/geo";
import { verdict } from "@/lib/recommend";
import { FavButton, TripButton, Pic, PlaceCard, Icon, toast } from "@/components/ui";
import { LazyMap } from "./MapView";

type Full = { intro?: string; distinct?: string; experiences?: string[]; prep?: string[]; facts?: string[]; sections?: { title: string; text: string }[]; durationText?: string; safety?: string[]; access?: string[]; coord?: { note: string } | null; coordSource?: string | null;
  images: { file: string; alt: string; caption?: string; author: string; workTitle: string; sourceUrl: string; sourceLabel: string; license: string; licenseUrl: string; modification: string }[]; sources: { label: string; publisher?: string; url: string }[]; kind: string };

export default function PlaceView({ id, full }: { id: string; full: Full }) {
  const p = placeById[id]; const r = regionById[p.r]; const { t, tx, rn, lang, untranslated } = useI18n(); const router = useRouter(); const sp = useSearchParams();
  const visited = useStore((s) => s.visited[id]);
  useEffect(() => { markSeen(id, p.r); }, [id, p.r]);
  const near = nearest(p, PLACES, 3, 40); const im = placeImage(p); const first = full.images[0];
  const share = async () => { const url = location.href; try { if (navigator.share) await navigator.share({ title: p.n, url }); else { await navigator.clipboard.writeText(url); toast(t("Đã sao chép liên kết")); } } catch { /* người dùng hủy */ } };
  const from = sp.get("from"); const costNote = t("Chưa có giá vé hoặc giờ mở cửa được xác minh cho địa danh này. Hãy kiểm tra tại nguồn chính thức hoặc đơn vị vận hành trước khi đi.");
  const dir = mapsRouteUrl([p]);
  const partly = lang !== "vi" && [full.intro, ...(full.experiences || [])].some((x) => x && untranslated(x));
  return (
    <article className="place">
      <div className="wrap pl-top">
        <button className="btn ghost sm" onClick={() => (window.history.length > 1 ? router.back() : router.push(`/vung-dat/${r.id}`))}><Icon n="left" size={16} />{from === "hanh-trinh" ? t("Quay lại hành trình") : t("Quay lại")}</button>
        <nav className="crumbs" aria-label="breadcrumb"><Link href="/vung-dat">{t("Vùng đất")}</Link> / <Link href={`/vung-dat/${r.id}`}>{rn(r)}</Link></nav>
      </div>
      <figure className="pl-hero">
        <Pic src={im.src} alt={tx(im.alt)} eager />
        <figcaption>{im.fallback ? t("Chưa có ảnh đã xác minh cho địa danh này; đang dùng ảnh đại diện vùng.") : <>{first?.caption ? tx(first.caption) + " · " : ""}{t("Ảnh")}: {first?.author} · <a href={first?.sourceUrl} target="_blank" rel="noopener noreferrer">{first?.sourceLabel}</a> · <a href={first?.licenseUrl} target="_blank" rel="noopener noreferrer">{first?.license}</a></>}</figcaption>
      </figure>
      <div className="wrap pl-grid">
        <div className="pl-main">
          <span className="kicker">{rn(r)} · {tx(groupName(p.r, p.g[0]))}</span>
          <h1>{p.n}</h1><p className="lede dark">{tx(p.t)}</p>
          {partly && <p className="note">{t("Một phần nội dung chưa có bản dịch và đang hiển thị bằng tiếng Việt.")}</p>}
          <div className="act-row"><FavButton id={id} variant="full" /><TripButton id={id} variant="full" />
            <Link className="btn ghost sm" href={`/ban-do?r=${p.r}&p=${id}`}>{t("Xem trên bản đồ")}</Link>
            {dir && <a className="btn ghost sm" href={dir} target="_blank" rel="noopener noreferrer">{t("Chỉ đường")}</a>}
            <button className="btn ghost sm" onClick={share}><Icon n="share" size={16} />{t("Chia sẻ liên kết")}</button></div>
          <section><h2>{t("Giới thiệu")}</h2><p>{tx(full.intro)}</p>{full.distinct && <><h3>{t("Điểm đặc biệt")}</h3><p>{tx(full.distinct)}</p></>}</section>
          {(full.experiences?.length ?? 0) > 0 && <section><h2>{t("Trải nghiệm nên thử")}</h2><ul className="bul">{full.experiences!.map((x) => <li key={x}>{tx(x)}</li>)}</ul></section>}
          {(full.sections?.length ?? 0) > 0 && <section><h2>{t("Câu chuyện và bối cảnh")}</h2>{full.sections!.map((s) => <div key={s.title}><h3>{tx(s.title)}</h3><p>{tx(s.text)}</p></div>)}</section>}
          {(full.facts?.length ?? 0) > 0 && <section><h2>{t("Dữ kiện đáng biết")}</h2><ul className="bul">{full.facts!.map((x) => <li key={x}>{tx(x)}</li>)}</ul></section>}
          <aside className="verdict"><h3>{t("Gợi ý của Dạo Việt")}</h3><p>{lang === "vi" ? verdict(p) : verdict(p)}</p><small className="muted">{t("Nhận xét biên tập, không phải dữ liệu đo đạc.")}</small></aside>
          {[...(full.prep || []), ...(full.safety || []), ...(full.access || [])].length > 0 && <section><h2>{t("Lưu ý thực tế")}</h2><ul className="bul">{[...(full.prep || []), ...(full.safety || []), ...(full.access || [])].map((x) => <li key={x}>{tx(x)}</li>)}</ul></section>}
        </div>
        <aside className="pl-side">
          <div className="infobox"><h3>{t("Thông tin nhanh")}</h3>
            <dl><dt>{t("Thời điểm phù hợp")}</dt><dd>{p.m ? t("Tháng {a}–{b}", { a: p.m[0], b: p.m[p.m.length - 1] }) : t("Quanh năm")} <small>({t("gợi ý biên tập")})</small></dd>
              <dt>{t("Thời lượng gợi ý")}</dt><dd>{full.durationText ? tx(full.durationText) : p.h >= 24 ? t("{n} ngày", { n: Math.round(p.h / 24) }) : t("Khoảng {n} giờ", { n: String(p.h).replace(".", ",") })}</dd>
              <dt>{t("Mức đi bộ / vận động")}</dt><dd>{t(walkLabel(p.w))}</dd>
              <dt>{t("Phù hợp với")}</dt><dd>{p.who.map((w) => t(WHO.find((x) => x.id === w)?.name || w)).join(" · ")}</dd>
              <dt>{t("Cách di chuyển")}</dt><dd>{r.tr}</dd>
              <dt>{t("Giá vé và giờ mở cửa")}</dt><dd className="muted">{costNote}</dd>
              <dt>{t("Nhóm trải nghiệm")}</dt><dd>{p.i.map((i) => t(interestName(i))).join(", ")}</dd></dl>
            <p><button className={"btn sm " + (visited ? "ghost" : "")} onClick={() => { if (visited) setVisited(id, null); else setVisited(id, { date: new Date().toISOString().slice(0, 10), note: "" }); toast(visited ? t("Đã bỏ đánh dấu") : t("Đã đánh dấu là đã đến — xem trong Nhật ký")); }}>{visited ? t("Đã đến · bỏ đánh dấu") : t("Đánh dấu đã đến")}</button></p>
          </div>
          <div className="infobox"><h3>{t("Vị trí")}</h3>
            {p.c ? <><LazyMap places={[p]} height={230} /><p className="muted small">{tx(full.coord?.note || "")} {full.coordSource && <a href={full.coordSource} target="_blank" rel="noopener noreferrer">{t("Nguồn tọa độ")}</a>}</p></> : <p className="muted">{t("Chưa có tọa độ đã xác minh nên Dạo Việt không đặt ghim. Bạn vẫn có thể tìm theo tên trên Google Maps.")}</p>}
            <a className="btn ghost sm" href={mapsPlaceUrl(p)} target="_blank" rel="noopener noreferrer">{t("Mở Google Maps")}</a></div>
        </aside>
      </div>
      {near.length > 0 && <section className="wrap sec"><h2>{t("Có thể kết hợp trong cùng buổi")}</h2><div className="cards">{near.map((x) => <PlaceCard key={x.p.id} p={x.p} note={<small className="grp">{fmtKm(x.km)} {t("đường chim bay")}</small>} />)}</div></section>}
      <section className="wrap sec credits">
        <h2>{t("Ảnh và nguồn tham khảo")}</h2>
        {full.images.length ? full.images.map((i) => <p key={i.file}><b>{tx(i.alt)}</b> — {i.author}. {t("Nguồn")}: <a href={i.sourceUrl} target="_blank" rel="noopener noreferrer">{i.sourceLabel}</a> · {t("Giấy phép")}: <a href={i.licenseUrl} target="_blank" rel="noopener noreferrer">{i.license}</a>. <span className="muted">{tx(i.modification)}</span></p>) : <p className="muted">{t("Địa danh này chưa có ảnh đã xác minh giấy phép. Ghi nhận trong báo cáo dữ liệu.")}</p>}
        {full.sources.length > 0 && <ul className="bul">{full.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{s.publisher ? ` — ${s.publisher}` : ""}</li>)}</ul>}
        <p className="muted small">{full.kind === "new" ? t("Nội dung do Dạo Việt biên tập; tọa độ và ảnh lấy từ nguồn mở có ghi công. Giá vé, giờ mở cửa chưa được xác minh.") : t("Nội dung đã được rà soát cùng nguồn tham khảo ở trên.")}</p>
        <Link className="btn ghost sm" href={`/lien-he?p=${id}`}>{t("Góp ý chỉnh sửa cho địa danh này")}</Link>
      </section>
    </article>
  );
}
export { asset };
