"use client";
import Link from "next/link";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { thumb, regionById, type IPlace } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { toggleFav, toggleSel, toast, useFav, useSel, useToast } from "@/lib/store";

const P: Record<string, string> = {
  heart: "M12 21s-7.5-4.6-9.6-9.3C.9 8.3 2.7 5 6 5c2 0 3.4 1.1 4.2 2.4h3.6C14.6 6.1 16 5 18 5c3.3 0 5.1 3.3 3.6 6.7C19.5 16.4 12 21 12 21z",
  plus: "M12 5v14M5 12h14", check: "M5 12.5l4.5 4.5L19 7.5", search: "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4", menu: "M4 7h16M4 12h16M4 17h16", close: "M6 6l12 12M18 6L6 18",
  left: "M15 5l-7 7 7 7", right: "M9 5l7 7-7 7", map: "M9 4l-6 2v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14", pin: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z", info: "M12 8h.01M11 12h1v5h1M12 3a9 9 0 100 18 9 9 0 000-18z",
  share: "M8 12l8-5M8 12l8 5M6 15a3 3 0 100-6 3 3 0 000 6zM18 9a3 3 0 100-6 3 3 0 000 6zM18 21a3 3 0 100-6 3 3 0 000 6z", pause: "M8 5v14M16 5v14", play: "M7 5l12 7-12 7z",
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01", cal: "M4 7h16v13H4zM4 11h16M8 3v4M16 3v4", compass: "M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5z", expand: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
  down: "M6 9l6 6 6-6", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.6-7 8-7s8 3 8 7", book: "M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h10", dots: "M5 12h.01M12 12h.01M19 12h.01",
  trash: "M5 7h14M10 11v6M14 11v6M7 7l1 13h8l1-13M9 7V4h6v3", up: "M6 15l6-6 6 6", sun: "M12 17a5 5 0 100-10 5 5 0 000 10zM12 2v2M12 20v2M2 12h2M20 12h2", pinned: "M9 4h6l-1 6 3 3H7l3-3zM12 13v8",
};
export function Icon({ n, s = 20 }: { n: string; s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n] ?? P.dots} /></svg>;
}

export function Img({ src, alt, className = "", eager, style, note }: { src: string | null; alt: string; className?: string; eager?: boolean; style?: React.CSSProperties; note?: string }) {
  const [bad, setBad] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={`ph ${className}`} style={style}>
      {src && !bad ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setBad(true)} onLoad={() => setLoaded(true)} style={{ opacity: loaded || eager ? 1 : 0 }} />
      ) : <div className="noimg" role="img" aria-label={alt}>{note ?? alt}</div>}
    </div>
  );
}

export function FavBtn({ id, dark, label }: { id: string; dark?: boolean; label?: boolean }) {
  const { t } = useI18n();
  const on = useFav().ids.includes(id);
  return (
    <button type="button" className={label ? `btn btn-ghost btn-sm` : `icon-btn ${dark ? "dark" : ""}`} aria-pressed={on} aria-label={on ? t("fav.remove") : t("fav.add")} title={on ? t("fav.remove") : t("fav.add")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); const now = toggleFav(id); toast(now ? t("toast.fav.add") : t("toast.fav.remove")); }}>
      <Icon n="heart" />{label ? <span>{on ? t("fav.saved") : t("fav.add")}</span> : null}
    </button>
  );
}
export function SelBtn({ id, dark, label }: { id: string; dark?: boolean; label?: boolean }) {
  const { t } = useI18n();
  const sel = useSel();
  const on = sel.ids.includes(id);
  return (
    <button type="button" className={label ? `btn ${on ? "btn-accent" : "btn-ghost"} btn-sm` : `icon-btn ${dark ? "dark" : ""}`} aria-pressed={on} aria-label={on ? t("sel.remove") : t("sel.add")} title={on ? t("sel.remove") : t("sel.add")}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); const now = toggleSel(id); toast(now ? t("toast.sel.add", { n: sel.ids.length + 1 }) : t("toast.sel.remove", { n: Math.max(0, sel.ids.length - 1) })); }}>
      <Icon n={on ? "check" : "plus"} />{label ? <span>{on ? t("sel.added") : t("sel.add")}</span> : null}
    </button>
  );
}

export function PlaceCard({ p, hrefQuery = "", sub, compact }: { p: IPlace; hrefQuery?: string; sub?: ReactNode; compact?: boolean }) {
  const { pName, rName } = useI18n();
  const r = regionById(p.r);
  return (
    <article className="pcard">
      <Link href={`/dia-danh/${p.id}/${hrefQuery}`} style={{ display: "flex", flexDirection: "column", textDecoration: "none", color: "inherit", height: "100%" }}>
        <Img src={p.img ? thumb(p.id) : null} alt={pName(p)} note={pName(p)} style={{ aspectRatio: compact ? "16/10" : "4/3" }} />
        <div className="body">
          <h3>{pName(p)}</h3>
          <p className="meta">{r ? rName(r) : ""}</p>
          {sub}
        </div>
      </Link>
      <div className="acts"><FavBtn id={p.id} /><SelBtn id={p.id} /></div>
    </article>
  );
}

export function Toaster() {
  const m = useToast();
  return <div aria-live="polite" role="status">{m ? <div className="toast" key={m.id}>{m.text}</div> : null}</div>;
}
export function useMounted() { return useSyncExternalStore(() => () => {}, () => true, () => false); }
export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="card" style={{ textAlign: "center", padding: "36px 18px" }}><h2 className="h-section" style={{ fontSize: "1.3rem" }}>{title}</h2><div className="muted" style={{ marginTop: 10 }}>{children}</div></div>;
}
export function Sheet({ onClose, children, mode = "bottom", label }: { onClose: () => void; children: ReactNode; mode?: "bottom" | "center"; label: string }) {
  return (
    <>
      <div className="sheet-back" onClick={onClose} />
      <div className={`sheet ${mode}`} role="dialog" aria-modal="true" aria-label={label}>{children}</div>
    </>
  );
}
