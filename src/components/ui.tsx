import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useT } from "@/lib/i18n";
import { favStore, basketStore, toggleIn } from "@/lib/store";

export const EASE = [0.2, 0.7, 0.2, 1] as const;

type IconName = "heart" | "plus" | "check" | "arrow" | "left" | "right" | "close" | "menu" | "info" | "pin" | "up" | "down" | "trash" | "expand";
const PATHS: Record<IconName, ReactNode> = {
  heart: <path d="M12 20.5s-7.5-4.6-9.3-9.3C1.5 8 3.4 4.8 6.6 4.8c2 0 3.5 1.1 5.4 3.2 1.9-2.1 3.4-3.2 5.4-3.2 3.2 0 5.1 3.2 3.9 6.4-1.8 4.7-9.3 9.3-9.3 9.3z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  arrow: <path d="M4 12h16M14 6l6 6-6 6" />,
  left: <path d="M15 5l-7 7 7 7" />,
  right: <path d="M9 5l7 7-7 7" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  menu: <path d="M4 8h16M4 16h16" />,
  info: <path d="M12 11v6M12 7.5v.01M12 3a9 9 0 100 18 9 9 0 000-18z" />,
  pin: <path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 1113 0c0 4.8-6.5 11-6.5 11zM12 12a2.2 2.2 0 100-4.4 2.2 2.2 0 000 4.4z" />,
  up: <path d="M6 14l6-6 6 6" />,
  down: <path d="M6 10l6 6 6-6" />,
  trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />,
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
};
export function Icon({ name, size = 18, fill = false, className }: { name: IconName; size?: number; fill?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {PATHS[name]}
    </svg>
  );
}

/** Ảnh có khung chờ, hiệu ứng hiện dần, và trạng thái lỗi có nút thử lại (không để màn hình đen/trống). */
export function Img({ src, alt, className = "", imgClassName = "", eager = false, style, imgStyle, tint = "#d8cfbd", onReady, fit = "cover", pos }: {
  src: string | null; alt: string; className?: string; imgClassName?: string; eager?: boolean; style?: CSSProperties; imgStyle?: CSSProperties;
  tint?: string; onReady?: () => void; fit?: "cover" | "contain"; pos?: string;
}) {
  const t = useT();
  const [state, setState] = useState<"load" | "ok" | "err">(src ? "load" : "err");
  const [n, setN] = useState(0);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => { setState(src ? "load" : "err"); }, [src]);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth > 0) { setState("ok"); onReady?.(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, n]);
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: tint, ...style }}>
      {state === "load" && <div className="skeleton absolute inset-0" style={{ background: "linear-gradient(110deg,transparent 30%,rgba(255,255,255,.28) 50%,transparent 70%)" }} />}
      {src && state !== "err" && (
        <img
          key={n} ref={ref} src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async"
          onLoad={() => { setState("ok"); onReady?.(); }} onError={() => setState("err")}
          className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${state === "ok" ? "opacity-100" : "opacity-0"} ${imgClassName}`}
          style={{ objectFit: fit, objectPosition: pos, ...imgStyle }}
        />
      )}
      {state === "err" && (
        <div role="img" aria-label={alt} className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-3 text-center text-xs text-black/60">
          <span>{src ? t("img.fail") : t("img.none")}</span>
          {src && <button type="button" onClick={() => { setState("load"); setN((x) => x + 1); }} className="underline underline-offset-2">{t("img.retry")}</button>}
        </div>
      )}
    </div>
  );
}

export function Reveal({ children, delay = 0, y = 28, className = "", as = "div" }: { children: ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "p" }) {
  const reduce = useReducedMotion();
  const M = motion[as] as typeof motion.div;
  return (
    <M className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ duration: 0.9, ease: EASE, delay }}>
      {children}
    </M>
  );
}

/** Reveal bằng mặt nạ (clip-path) + ảnh bên trong co dần về đúng tỷ lệ. */
export function MaskReveal({ children, className = "", from = "bottom" }: { children: ReactNode; className?: string; from?: "bottom" | "left" | "right" | "center" }) {
  const reduce = useReducedMotion();
  const start = { bottom: "inset(100% 0 0 0)", left: "inset(0 100% 0 0)", right: "inset(0 0 0 100%)", center: "inset(18% 18% 18% 18%)" }[from];
  return (
    <motion.div className={className} initial={reduce ? false : { clipPath: start }} whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }} viewport={{ once: true, margin: "0px 0px -10% 0px" }} transition={{ duration: 1.3, ease: [0.77, 0, 0.18, 1] }}>
      {children}
    </motion.div>
  );
}

/** Chữ trượt lên từng từ trong khung che. */
export function SplitWords({ text, className = "", delay = 0, as = "h1", once = true, animateOnMount = false }: { text: string; className?: string; delay?: number; as?: "h1" | "h2" | "h3" | "p"; once?: boolean; animateOnMount?: boolean }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  const Tag = as;
  const anim = animateOnMount ? { animate: { y: "0%" } } : { whileInView: { y: "0%" }, viewport: { once, margin: "0px 0px -10% 0px" } };
  return (
    <Tag className={className} aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[.12em] -mb-[.12em]">
          <motion.span className="inline-block" initial={reduce ? false : { y: "115%" }} {...anim} transition={{ duration: 1, ease: EASE, delay: delay + i * 0.07 }}>
            {w}{i < words.length - 1 ? "\u00a0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function FavButton({ id, className = "", light = false, label = false }: { id: string; className?: string; light?: boolean; label?: boolean }) {
  const t = useT();
  const on = favStore.use().includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? t("fav.remove") : t("fav.add")} title={on ? t("fav.remove") : t("fav.add")} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleIn(favStore, id); }}
      className={`inline-flex min-h-11 items-center gap-2 ${label ? "px-3" : "min-w-11 justify-center"} rounded-full transition-colors ${light ? "text-white hover:bg-white/20" : "text-ink hover:bg-black/5"} ${on ? (light ? "!text-[#ff9d86]" : "!text-seal") : ""} ${className}`}>
      <Icon name="heart" fill={on} />{label && <span className="text-sm">{on ? t("fav.saved") : t("fav.save")}</span>}
    </button>
  );
}

export function SelectButton({ id, className = "", light = false, label = false }: { id: string; className?: string; light?: boolean; label?: boolean }) {
  const t = useT();
  const on = basketStore.use().includes(id);
  return (
    <button type="button" aria-pressed={on} aria-label={on ? t("sel.remove") : t("sel.add")} title={on ? t("sel.remove") : t("sel.add")} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleIn(basketStore, id); }}
      className={`inline-flex min-h-11 items-center gap-2 ${label ? "px-3" : "min-w-11 justify-center"} rounded-full transition-colors ${light ? "text-white hover:bg-white/20" : "text-ink hover:bg-black/5"} ${on ? (light ? "!bg-white !text-ink" : "!bg-ink !text-paper") : ""} ${className}`}>
      <Icon name={on ? "check" : "plus"} />{label && <span className="text-sm">{on ? t("sel.selected") : t("sel.select")}</span>}
    </button>
  );
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return <p role="note" className={`rounded-md border px-3 py-2 text-sm ${tone === "warn" ? "border-amber-700/30 bg-amber-100/60 text-amber-950" : "border-line bg-paper-2/60 text-ink-2"}`}>{children}</p>;
}

export function PageTitle({ eyebrow, title, sub }: { eyebrow?: string; title: string; sub?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-8 pt-28 sm:px-8 sm:pt-36">
      {eyebrow && <p className="eyebrow text-seal">{eyebrow}</p>}
      <SplitWords text={title} as="h1" animateOnMount className="font-display mt-3 text-[clamp(2.2rem,6vw,4.6rem)] leading-[1.02] tracking-tight balance" />
      {sub && <p className="mt-4 max-w-2xl text-lg text-ink-2 pretty">{sub}</p>}
    </header>
  );
}
