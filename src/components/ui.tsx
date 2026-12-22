"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { GROUPS, groupName, placeHref } from "@/lib/data";
import { REGION_MAP } from "@/lib/regions";
import { useT } from "@/lib/i18n";
import { useFavorites, useQueue } from "@/lib/store";
import type { PlaceLite } from "@/lib/types";

const P: Record<string, ReactNode> = {
  heart: <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.7 7.700 3.900 4.500 7.100 4.500c2 0 3.600 1.100 4.900 2.900 1.300-1.800 2.900-2.900 4.900-2.900 3.200 0 5.400 3.200 4.300 6.600-1.700 4.800-9.200 9.400-9.200 9.400Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  search: <><circle cx="11" cy="11" r="6.500" /><path d="m16 16 4.500 4.500" /></>,
  map: <><path d="M12 21s-6.500-6-6.500-11a6.500 6.500 0 0 1 13 0c0 5-6.500 11-6.500 11Z" /><circle cx="12" cy="10" r="2.300" /></>,
  right: <path d="M5 12h14m-5-5.500L19.500 12 14 17.500" />,
  left: <path d="M19 12H5m5-5.500L4.500 12 10 17.500" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  list: <path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01" />,
  route: <><circle cx="6" cy="18" r="2.200" /><circle cx="18" cy="6" r="2.200" /><path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" /></>,
  globe: <><circle cx="12" cy="12" r="8.500" /><path d="M3.500 12h17M12 3.500c2.500 2.500 3.500 5.300 3.500 8.500s-1 6-3.500 8.500C9.500 18 8.500 15.200 8.500 12s1-6 3.500-8.500Z" /></>,
  home: <path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z" />,
  ext: <path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5" />,
  down: <path d="m6 9 6 6 6-6" />,
  up: <path d="m6 15 6-6 6 6" />,
  pin: <><path d="M9 4h6l-1 6 3 3H7l3-3Z" /><path d="M12 13v7" /></>,
  grid: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  trash: <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />,
  info: <><circle cx="12" cy="12" r="8.500" /><path d="M12 11v5.500M12 7.700v.01" /></>,
};
export function Icon({ n, size = 20, fill = false, className = "" }: { n: keyof typeof P | string; size?: number; fill?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      {P[n]}
    </svg>
  );
}

/* Thông báo ngắn */
export function toast(message: string, href?: string, label?: string) {
  window.dispatchEvent(new CustomEvent("dv:toast", { detail: { message, href, label } }));
}

export function Photo({ img, eager = false, className = "", sizes, ratio, emptyLabel }: { img: PlaceLite["img"]; eager?: boolean; className?: string; sizes?: string; ratio?: string; emptyLabel?: string }) {
  const { t } = useT();
  const [ok, setOk] = useState(true);
  return (
    <div className={`photo ${className}`} style={ratio ? { aspectRatio: ratio } : undefined}>
      {img && ok ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`/${img.src}`} alt={img.alt} width={img.w ?? 1200} height={img.h ?? 800} loading={eager ? "eager" : "lazy"} decoding="async" sizes={sizes} onError={() => setOk(false)} />
      ) : (
        <div className="photo-empty absolute inset-0">{t(emptyLabel ?? "Chưa có ảnh đã xác minh cho địa danh này")}</div>
      )}
    </div>
  );
}

export function FavButton({ id, full = false, className = "" }: { id: string; full?: boolean; className?: string }) {
  const { t } = useT();
  const fav = useFavorites();
  const on = fav.has(id);
  const label = on ? t("Bỏ khỏi yêu thích") : t("Lưu vào yêu thích");
  if (full)
    return (
      <button type="button" aria-pressed={on} onClick={() => fav.toggle(id)} className={`btn btn-ghost ${on ? "!bg-ink !text-paper" : ""} ${className}`}>
        <Icon n="heart" fill={on} className={on ? "text-[#ff8a73]" : ""} />
        {on ? t("Đã yêu thích") : t("Yêu thích")}
      </button>
    );
  return (
    <button type="button" aria-pressed={on} aria-label={label} title={label} onClick={() => fav.toggle(id)} className={`iconbtn !border-line bg-paper/90 ${on ? "!text-seal" : ""} ${className}`}>
      <Icon n="heart" fill={on} />
    </button>
  );
}

export function QueueButton({ id, full = false, className = "" }: { id: string; full?: boolean; className?: string }) {
  const { t } = useT();
  const q = useQueue();
  const on = q.has(id);
  const label = on ? t("Bỏ khỏi danh sách chọn") : t("Thêm vào chuyến đi");
  if (full)
    return (
      <button type="button" aria-pressed={on} onClick={() => q.toggle(id)} className={`btn ${on ? "btn-on" : ""} ${className}`}>
        <Icon n={on ? "check" : "plus"} />
        {on ? t("Đã chọn cho chuyến đi") : t("Thêm vào chuyến đi")}
      </button>
    );
  return (
    <button type="button" aria-pressed={on} aria-label={label} title={label} onClick={() => q.toggle(id)} className={`iconbtn !border-line bg-paper/90 ${on ? "!bg-rg !text-white !border-rg" : ""} ${className}`}>
      <Icon n={on ? "check" : "plus"} />
    </button>
  );
}

export function PlaceCard({ p, from, note, className = "", eager = false }: { p: PlaceLite; from?: string; note?: ReactNode; className?: string; eager?: boolean }) {
  const { t } = useT();
  const r = REGION_MAP[p.region];
  const g = p.groups[0] ? groupName(p.region, p.groups[0]) : "";
  return (
    <article className={`group relative flex flex-col bg-paper ${className}`} style={{ ["--rg" as string]: r.ink }}>
      <Link href={placeHref(p.id, from)} className="hover-zoom block" aria-label={p.name}>
        <Photo img={p.img} ratio="4 / 3" eager={eager} sizes="(min-width:1024px) 380px, (min-width:640px) 45vw, 92vw" />
      </Link>
      <div className="absolute right-2 top-2 flex gap-1.5">
        <FavButton id={p.id} />
        <QueueButton id={p.id} />
      </div>
      <div className="flex flex-1 flex-col pt-3">
        <p className="eyebrow mb-1" style={{ color: r.ink }}>
          {r.name}
          {g ? <span className="text-muted"> · {t(g)}</span> : null}
        </p>
        <h3 className="display text-[22px]">
          <Link href={placeHref(p.id, from)} className="hover:underline decoration-1 underline-offset-4">
            {p.name}
          </Link>
        </h3>
        {note ? <div className="mt-2 text-[14px] text-ink/90">{note}</div> : p.reason ? <p className="mt-1.5 line-clamp-3 text-[14px] text-muted">{t(p.reason)}</p> : null}
      </div>
    </article>
  );
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      el.classList.add("in");
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          el.classList.add("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`reveal ${className}`} style={delay ? { transitionDelay: `${delay}ms` } : undefined}>
      {children}
    </div>
  );
}

export function groupsOf(region: PlaceLite["region"]) {
  return GROUPS[region];
}
