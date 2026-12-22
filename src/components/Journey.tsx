"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PLACE_MAP, groupName, haversineKm, hasCoords, placeHref } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { INTEREST_MAP, REGION_MAP } from "@/lib/regions";
import { useFavorites, useQueue } from "@/lib/store";
import type { PlaceLite, RegionId } from "@/lib/types";
import Ambient from "./Ambient";
import { Brand, openQueue, openSearch } from "./Chrome";
import { FavButton, Icon, QueueButton } from "./ui";

type Layer = { key: number; idx: number; dir: number; loaded: boolean };

/* Hình dáng đường đi riêng cho từng vùng: sương lượn, sóng nhẹ, đèo ngoằn ngoèo, đồi cát. */
const CURVES: Record<RegionId, (x: number) => number> = {
  "da-lat": (x) => 0.5 + 0.3 * Math.sin(x * Math.PI * 4.4),
  "vung-tau": (x) => 0.55 + 0.14 * Math.sin(x * Math.PI * 10),
  "ha-giang": (x) => {
    const f = (x * 7) % 1;
    return 0.12 + 0.76 * Math.abs(2 * f - 1);
  },
  "phan-thiet": (x) => 0.9 - 0.7 * Math.pow(Math.abs(Math.sin(x * Math.PI * 3)), 1.3),
};

function center(box: HTMLElement | null, el: HTMLElement | null, axis: "x" | "y") {
  if (!box || !el || box.offsetParent === null) return;
  if (axis === "x") box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  else box.scrollTo({ top: el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2, behavior: "smooth" });
}

export default function Journey({ regionId, initialId }: { regionId: RegionId; initialId?: string }) {
  const region = REGION_MAP[regionId];
  const { t } = useT();
  const fav = useFavorites();
  const queue = useQueue();

  const stops = useMemo(
    () =>
      region.chapters.flatMap((c, ci) =>
        c.ids
          .map((id) => PLACE_MAP[id])
          .filter(Boolean)
          .map((p) => ({ p, ci })),
      ),
    [region],
  );
  const N = stops.length;
  const startIdx = Math.max(0, stops.findIndex((s) => s.p.id === initialId));
  const [i, setI] = useState(startIdx);
  const dirRef = useRef(0);
  const [more, setMore] = useState(false);
  const [layers, setLayers] = useState<Layer[]>([{ key: 0, idx: startIdx, dir: 0, loaded: true }]);
  const keyRef = useRef(0);
  const railRef = useRef<HTMLUListElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);

  const go = useCallback(
    (n: number) => {
      const next = Math.max(0, Math.min(N - 1, n));
      setI((cur) => {
        if (cur !== next) dirRef.current = next > cur ? 1 : -1;
        return next;
      });
    },
    [N],
  );

  // nhớ vị trí trong URL để quay lại từ trang chi tiết vẫn đúng chỗ
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("d", stops[i].p.id);
    window.history.replaceState(window.history.state, "", url);
  }, [i, stops]);

  // lớp ảnh: ảnh mới tải xong mới hiện (mờ dần đè lên ảnh cũ), không bao giờ có khung trống
  useEffect(() => {
    setLayers((ls) => (ls[ls.length - 1].idx === i ? ls : [...ls, { key: ++keyRef.current, idx: i, dir: dirRef.current, loaded: false }]));
  }, [i]);
  useEffect(() => {
    const top = layers[layers.length - 1];
    if (layers.length > 1 && top.loaded) {
      const id = setTimeout(() => setLayers((ls) => ls.slice(-1)), 900);
      return () => clearTimeout(id);
    }
  }, [layers]);
  const markLoaded = useCallback((key: number) => setLayers((ls) => (ls.some((l) => l.key === key && !l.loaded) ? ls.map((l) => (l.key === key ? { ...l, loaded: true } : l)) : ls)), []);

  // tải trước ảnh hai bên
  useEffect(() => {
    for (const k of [i + 1, i - 1, i + 2]) {
      const s = stops[k]?.p.img?.src;
      if (s) new window.Image().src = `/${s}`;
    }
  }, [i, stops]);

  useEffect(() => {
    document.body.dataset.immersive = "1";
    return () => {
      delete document.body.dataset.immersive;
    };
  }, []);
  useEffect(() => {
    center(railRef.current, itemRefs.current[i] ?? null, "x");
    center(listRef.current, itemRefs.current[i] ?? null, "y");
  }, [i]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [go, i]);

  const touch = useRef<{ x: number; y: number } | null>(null);

  const cur = stops[i].p;
  const chapter = region.chapters[stops[i].ci];
  const prevStop = stops[i - 1]?.p;
  const nextStop = stops[i + 1]?.p;
  const km = (a?: PlaceLite, b?: PlaceLite) => (a && b && hasCoords(a) && hasCoords(b) ? Math.round(haversineKm(a as { lat: number; lng: number }, b as { lat: number; lng: number })) : null);
  const kmNext = km(cur, nextStop);

  const curve = CURVES[regionId];
  const xs = useMemo(() => stops.map((_, k) => 3 + (N > 1 ? (k / (N - 1)) * 94 : 47)), [stops, N]);
  const path = useMemo(() => {
    let d = "";
    for (let k = 0; k <= 120; k++) {
      const x = k / 120;
      d += `${k ? "L" : "M"}${(3 + x * 94) * 10} ${(curve(x) * 80 + 10).toFixed(1)} `;
    }
    return d;
  }, [curve]);
  const yAt = (pct: number) => curve((pct - 3) / 94) * 80 + 10;
  const progress = N > 1 ? (xs[i] ?? 3) : 50;

  const src = (idx: number) => (stops[idx].p.img ? `/${stops[idx].p.img!.src}` : region.hero);
  const credit = cur.img
    ? { text: `${t("Ảnh")}: ${cur.img.author ?? "?"}${cur.img.license ? " · " + cur.img.license : ""}`, url: cur.img.url }
    : { text: `${t("Ảnh đại diện vùng")}: ${region.credit.author} · ${region.credit.license}`, url: region.credit.url };

  return (
    <div className="bg-ink text-paper lg:grid lg:h-[100svh] lg:grid-cols-[minmax(0,1fr)_400px]" style={{ ["--rg" as string]: region.ink }}>
      {/* ---------- Sân khấu ảnh ---------- */}
      <section
        aria-roledescription="carousel"
        aria-label={t("Hành trình {r}", { r: region.name })}
        className="relative h-[54svh] min-h-[340px] overflow-hidden bg-[#222] lg:h-auto"
        onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
        onTouchEnd={(e) => {
          const s = touch.current;
          touch.current = null;
          if (!s) return;
          const dx = e.changedTouches[0].clientX - s.x;
          const dy = e.changedTouches[0].clientY - s.y;
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(i + (dx < 0 ? 1 : -1));
        }}
      >
        {layers.map((l, k) => {
          const isTop = k === layers.length - 1;
          const first = l.key === 0;
          return (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={l.key}
              ref={(el) => {
                if (el && el.complete && el.naturalWidth > 0 && !l.loaded) markLoaded(l.key);
              }}
              src={src(l.idx)}
              alt={isTop ? (stops[l.idx].p.img?.alt ?? t("Ảnh đại diện vùng {r}", { r: region.name })) : ""}
              onLoad={() => markLoaded(l.key)}
              fetchPriority={first ? "high" : "auto"}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover ${isTop ? "ken" : ""} ${!first && isTop ? (l.loaded ? (l.dir < 0 ? "layer-in-l" : "layer-in-r") : "opacity-0") : ""}`}
              style={{ objectPosition: stops[l.idx].p.img ? "50% 50%" : region.heroPosition }}
            />
          );
        })}
        <Ambient kind={region.ambient} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />

        {/* thanh trên */}
        <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-1 px-3 py-2 text-white sm:px-5">
          <Link href={`/vung/${region.id}`} className="inline-flex min-h-11 items-center gap-1.5 pr-3 text-[15px] no-underline" aria-label={t("Thoát hành trình, về trang {r}", { r: region.name })}>
            <Icon n="left" />
            <span>{t("Thoát")}</span>
          </Link>
          <span className="hidden text-[14px] text-white/80 sm:inline">{region.name} · {t(region.journeyTitle)}</span>
          <div className="ml-auto flex items-center">
            <button type="button" className="iconbtn" onClick={openSearch} aria-label={t("Tìm địa danh")}>
              <Icon n="search" />
            </button>
            <button type="button" className="iconbtn" onClick={openQueue} aria-label={t("Địa danh đã chọn cho chuyến đi")}>
              <Icon n="list" />
              {queue.list.length > 0 && <span className="badge">{queue.list.length}</span>}
            </button>
          </div>
        </div>

        {/* chú thích điểm hiện tại */}
        <div className="absolute inset-x-0 bottom-[58px] z-10 px-4 text-white sm:px-8 lg:bottom-[74px]">
          <p className="text-[13px] text-white/85">
            {t(chapter.title)} · {i + 1}/{N}
          </p>
          <h1 className="display mt-1 max-w-[18ch] text-[34px] drop-shadow-[0_1px_8px_rgba(0,0,0,0.5)] sm:max-w-[24ch] sm:text-[48px] lg:text-[56px]" aria-live="polite">
            {cur.name}
          </h1>
          {!cur.img && <p className="mt-1 max-w-md text-[12px] text-white/85">{t("Chưa có ảnh đã xác minh của địa danh này. Đang hiển thị ảnh đại diện của vùng, không phải ảnh của địa danh.")}</p>}
        </div>

        {/* mũi tên */}
        <button type="button" onClick={() => go(i - 1)} disabled={i === 0} aria-label={t("Địa danh trước")} className="absolute left-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-[2px] bg-black/35 text-white transition hover:bg-black/60 disabled:opacity-30 sm:left-4">
          <Icon n="left" />
        </button>
        <button type="button" onClick={() => go(i + 1)} disabled={i === N - 1} aria-label={t("Địa danh sau")} className="absolute right-2 top-1/2 z-10 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-[2px] bg-black/35 text-white transition hover:bg-black/60 disabled:opacity-30 sm:right-4">
          <Icon n="right" />
        </button>

        {/* đường hành trình */}
        <div className="absolute inset-x-0 bottom-3 z-10 h-10 px-0 lg:bottom-4 lg:h-[50px]">
          <div className="relative h-full">
            <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
              <path d={path} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="2" strokeDasharray="2 6" vectorEffect="non-scaling-stroke" />
              <clipPath id="walked">
                <rect x="0" y="0" width={progress * 10} height="100" style={{ transition: "width .6s cubic-bezier(.2,.7,.2,1)" }} />
              </clipPath>
              <path d={path} fill="none" stroke="#fff" strokeWidth="2.5" clipPath="url(#walked)" vectorEffect="non-scaling-stroke" />
            </svg>
            {stops.map((s, k) => (
              <button
                key={s.p.id}
                type="button"
                onClick={() => go(k)}
                title={s.p.name}
                aria-label={`${k + 1}. ${s.p.name}`}
                aria-current={k === i ? "true" : undefined}
                className="group absolute hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center sm:grid"
                style={{ left: `${xs[k]}%`, top: `${yAt(xs[k])}%` }}
              >
                <span className={`block rounded-full transition-all ${k === i ? "h-0 w-0" : k < i ? "h-2 w-2 bg-white" : "h-2 w-2 border border-white bg-black/40"} group-hover:scale-150`} />
              </button>
            ))}
            <span aria-hidden className="pointer-events-none absolute grid h-[22px] w-[22px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-seal shadow-lg" style={{ left: `${xs[i]}%`, top: `${yAt(xs[i])}%`, transition: "left .6s cubic-bezier(.2,.7,.2,1), top .6s cubic-bezier(.2,.7,.2,1)" }} />
          </div>
        </div>
        <a href={credit.url ?? "#"} target="_blank" rel="noreferrer" className="absolute bottom-0.5 right-2 z-10 max-w-[60%] truncate text-[10.5px] text-white/70 hover:text-white lg:bottom-1">
          {credit.text}
        </a>
      </section>

      {/* ---------- Bảng thông tin ---------- */}
      <aside className="flex min-h-0 flex-col bg-paper text-ink lg:border-l lg:border-ink">
        <div className="hidden items-center justify-between border-b border-line px-5 py-3 lg:flex">
          <Brand />
          <span className="text-[13px] text-muted">{t("Dạo Việt — Đi chậm, nhìn kỹ")}</span>
        </div>

        <div className="border-b border-line px-5 py-4">
          <p className="eyebrow" style={{ color: region.ink }}>
            {region.name} · {t(chapter.title)}
          </p>
          <h2 className="display mt-1 text-[27px]">{cur.name}</h2>
          <p className="mt-2 text-[15px] text-ink/85">{cur.reason ? t(cur.reason) : cur.tagline ? t(cur.tagline) : ""}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={placeHref(cur.id, "hanh-trinh")} className="btn flex-1 sm:flex-none">
              {t("Xem chi tiết")} <Icon n="right" size={18} />
            </Link>
            <FavButton id={cur.id} className="!h-11 !w-11 shrink-0" />
            <QueueButton id={cur.id} className="!h-11 !w-11 shrink-0" />
          </div>
          <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} className="mt-3 inline-flex min-h-9 items-center gap-1 text-[14px] link-u">
            {more ? t("Thu gọn") : t("Thông tin nhanh")} <Icon n={more ? "up" : "down"} size={16} />
          </button>
          {more && (
            <div className="mt-2 space-y-2 border-t border-line pt-3 text-[14px]">
              <p className="text-muted">{cur.groups.map((g) => t(groupName(cur.region, g))).join(" · ")}</p>
              <ul className="flex flex-wrap gap-1.5">
                {cur.interests.map((x) => (
                  <li key={x} className="border border-line px-2 py-0.5 text-[13px]">
                    {t(INTEREST_MAP[x].name)}
                  </li>
                ))}
              </ul>
              {kmNext !== null && nextStop && (
                <p className="text-muted">
                  {t("Điểm kế tiếp: {name}, cách khoảng {km} km đường chim bay (đường đi thực tế sẽ dài hơn).", { name: nextStop.name, km: kmNext })}
                </p>
              )}
              {prevStop && null}
            </div>
          )}
        </div>

        {/* dải chọn nhanh trên điện thoại */}
        <ul ref={railRef} className="scroll-x flex gap-2 border-b border-line px-4 py-3 lg:hidden" aria-label={t("Chọn địa danh")}>
          {stops.map((s, k) => (
            <li key={s.p.id} className="shrink-0">
              <button
                ref={(el) => {
                  if (window.innerWidth < 1024) itemRefs.current[k] = el;
                }}
                type="button"
                onClick={() => go(k)}
                aria-current={k === i ? "true" : undefined}
                className={`block w-[104px] text-left ${k === i ? "" : "opacity-80"}`}
              >
                <span className={`block h-[68px] overflow-hidden border-2 ${k === i ? "border-seal" : "border-transparent"}`}>
                  {s.p.img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`/${s.p.img.src}`} alt="" loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <span className="photo-empty h-full w-full" />
                  )}
                </span>
                <span className="mt-1 line-clamp-2 text-[12px] leading-tight">{s.p.name}</span>
              </button>
            </li>
          ))}
        </ul>

        {/* danh sách theo chương trên máy tính */}
        <div ref={listRef} className="relative hidden min-h-0 flex-1 overflow-y-auto lg:block">
          {region.chapters.map((c, ci) => (
            <section key={c.title}>
              <div className="sticky top-0 z-10 border-b border-line bg-paper2 px-5 py-2">
                <h3 className="font-sans text-[13px] font-semibold">{t(c.title)}</h3>
                <p className="text-[12px] text-muted">{t(c.line)}</p>
              </div>
              <ol>
                {stops.map((s, k) =>
                  s.ci !== ci ? null : (
                    <li key={s.p.id}>
                      <button
                        ref={(el) => {
                          if (window.innerWidth >= 1024) itemRefs.current[k] = el;
                        }}
                        type="button"
                        onClick={() => go(k)}
                        aria-current={k === i ? "true" : undefined}
                        className={`flex w-full items-center gap-3 border-b border-line px-5 py-2 text-left transition-colors ${k === i ? "bg-rgt/60" : "hover:bg-paper2"}`}
                        style={k === i ? { boxShadow: `inset 3px 0 0 ${region.ink}`, background: region.tint } : undefined}
                      >
                        <span className="w-5 text-[12px] text-muted">{k + 1}</span>
                        <span className="h-10 w-14 shrink-0 overflow-hidden bg-paper3">
                          {s.p.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={`/${s.p.img.src}`} alt="" loading="lazy" className="h-full w-full object-cover" />
                          ) : null}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[15px]">{s.p.name}</span>
                        {fav.has(s.p.id) && <Icon n="heart" size={15} fill className="text-seal" />}
                        {queue.has(s.p.id) && <Icon n="check" size={16} className="text-rg" />}
                      </button>
                    </li>
                  ),
                )}
              </ol>
            </section>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 px-5 py-3 text-[13px] lg:border-t lg:border-line">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(i - 1)} disabled={i === 0}>
            <Icon n="left" size={16} /> {t("Trước")}
          </button>
          <span className="text-muted">{i + 1}/{N}</span>
          <button type="button" className="btn btn-sm" onClick={() => go(i + 1)} disabled={i === N - 1}>
            {t("Sau")} <Icon n="right" size={16} />
          </button>
        </div>
      </aside>
    </div>
  );
}
