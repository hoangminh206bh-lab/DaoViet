"use client";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { asset, regionById, placeById, placeImage, interestName, walkLabel, monthsText, type Place, type Region, regionCover } from "@/lib/data";
import { useStore, toggleFav, addQueue, removeQueue } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

// ---- Thông báo nhỏ ----
type Toast = { id: number; msg: string; tone?: "ok" | "warn" };
let toasts: Toast[] = []; const tsubs = new Set<() => void>(); let tid = 1;
export function toast(msg: string, tone: "ok" | "warn" = "ok") { const t = { id: tid++, msg, tone }; toasts = [...toasts, t]; tsubs.forEach((f) => f()); setTimeout(() => { toasts = toasts.filter((x) => x.id !== t.id); tsubs.forEach((f) => f()); }, 2800); }
export function ToastHost() {
  const list = useSyncExternalStore((f) => { tsubs.add(f); return () => { tsubs.delete(f); }; }, () => toasts, () => [] as Toast[]);
  return <div className="toasts" role="status" aria-live="polite">{list.map((t) => <div key={t.id} className={"toast " + (t.tone || "")}>{t.msg}</div>)}</div>;
}

const P: Record<string, string> = {
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z", plus: "M12 5v14M5 12h14", check: "M5 12.5l4.5 4.5L19 7.5", search: "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zm9 3-4.2-4.2", menu: "M4 7h16M4 12h16M4 17h16",
  map: "M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 7zM9 4v13m6-10v12.5", globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm0 0c2.5-2.4 3.8-5.4 3.8-9S14.500 5.400 12 3m0 18c-2.500-2.400-3.800-5.400-3.800-9S9.500 5.400 12 3M3 12h18", left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", x: "M6 6l12 12M18 6 6 18",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zm3-12-2 5-5 2 2-5z", spark: "M12 3l1.8 5.2L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z", cal: "M5 6h14v14H5zM5 10h14M9 3v4m6-4v4", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", route: "M6 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm12-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 16h5a3 3 0 0 0 0-6h-2a3 3 0 0 1 0-6h5", share: "M12 15V4m0 0L8 8m4-4 4 4M5 13v6h14v-6", list: "M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01", pin: "M12 21s-6-5.500-6-10a6 6 0 0 1 12 0c0 4.500-6 10-6 10zm0-7.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z", sound: "M5 10v4h3l5 4V6L8 10zM16 9a4 4 0 0 1 0 6",
};
export function Icon({ n, size = 18, fill = false }: { n: string; size?: number; fill?: boolean }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] || ""} /></svg>;
}

/** Ảnh có xử lý lỗi: không bao giờ hiện ảnh hỏng. */
export function Pic({ src, alt, className, eager, style }: { src: string; alt: string; className?: string; eager?: boolean; style?: React.CSSProperties }) {
  const [bad, setBad] = useState(!src);
  useEffect(() => setBad(!src), [src]);
  if (bad) return <div className={"pic-fallback " + (className || "")} role="img" aria-label={alt} style={style}><span>{alt}</span></div>;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setBad(true)} style={style} />;
}

export function FavButton({ id, variant = "icon" }: { id: string; variant?: "icon" | "full" }) {
  const { t } = useI18n(); const on = useStore((s) => s.fav.includes(id));
  const click = (e: React.MouseEvent) => { e.preventDefault(); e.stopPropagation(); toggleFav(id); toast(on ? t("Đã bỏ khỏi yêu thích") : t("Đã lưu vào yêu thích")); };
  return <button type="button" className={"btn-fav " + (on ? "on " : "") + variant} aria-pressed={on} aria-label={on ? t("Bỏ yêu thích") : t("Yêu thích")} onClick={click}><Icon n="heart" fill={on} />{variant === "full" && <span>{on ? t("Đã yêu thích") : t("Yêu thích")}</span>}</button>;
}
export function TripButton({ id, variant = "icon" }: { id: string; variant?: "icon" | "full" }) {
  const { t } = useI18n(); const on = useStore((s) => s.queue.includes(id));
  const click = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (on) { removeQueue([id]); toast(t("Đã bỏ khỏi danh sách chọn")); } else { addQueue(id); toast(t("Đã thêm vào chuyến đi — bạn có thể chọn thêm")); }
  };
  return <button type="button" className={"btn-trip " + (on ? "on " : "") + variant} aria-pressed={on} aria-label={on ? t("Bỏ chọn") : t("Thêm vào chuyến đi")} onClick={click}><Icon n={on ? "check" : "plus"} />{variant === "full" && <span>{on ? t("Đã chọn cho chuyến đi") : t("Thêm vào chuyến đi")}</span>}</button>;
}

export function PlaceCard({ p, tall, note, onOpen }: { p: Place; tall?: boolean; note?: ReactNode; onOpen?: () => void }) {
  const { t, tx, rn } = useI18n(); const im = placeImage(p); const r = regionById[p.r];
  return (
    <article className={"pcard" + (tall ? " tall" : "")}>
      <Link href={`/dia-danh/${p.id}`} className="pcard-link" onClick={onOpen}>
        <div className="pcard-img"><Pic src={im.src} alt={tx(im.alt)} />{im.fallback && <span className="tag-fallback">{t("Ảnh đại diện vùng")}</span>}</div>
        <div className="pcard-body"><span className="pcard-region">{rn(r)}</span><h3>{p.n}</h3><p>{tx(p.t)}</p>{note}</div>
      </Link>
      <div className="pcard-actions"><FavButton id={p.id} /><TripButton id={p.id} /></div>
    </article>
  );
}
export function RegionCard({ r, big }: { r: Region; big?: boolean }) {
  const { rn, rt } = useI18n(); const cv = regionCover(r);
  return (
    <Link href={`/vung-dat/${r.id}`} className={"rcard" + (big ? " big" : "")} style={{ "--ra": r.pal[2], "--rink": r.pal[1] } as React.CSSProperties}>
      {cv ? <Pic src={cv.src} alt={cv.alt} /> : <div className="pic-fallback" />}
      <div className="rcard-shade" /><div className="rcard-txt"><h3>{rn(r)}</h3><p>{rt(r)}</p></div>
    </Link>
  );
}
export function Chip({ on, children, onClick, count }: { on?: boolean; children: ReactNode; onClick?: () => void; count?: number }) {
  return <button type="button" className={"chip" + (on ? " on" : "")} aria-pressed={on} onClick={onClick}>{children}{count !== undefined && <i>{count}</i>}</button>;
}
export function SectionHead({ kicker, title, sub, action }: { kicker?: string; title: string; sub?: string; action?: ReactNode }) {
  return <header className="sec-head"><div>{kicker && <span className="kicker">{kicker}</span>}<h2>{title}</h2>{sub && <p>{sub}</p>}</div>{action}</header>;
}
export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return <div className="empty"><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>;
}
export { asset, placeById, interestName, walkLabel, monthsText };
