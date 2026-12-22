"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PLACES, PLACE_MAP, fold, placeHref } from "@/lib/data";
import { LANGS, useT } from "@/lib/i18n";
import { makeTrip, useTrips } from "@/lib/planner";
import { REGIONS, REGION_MAP } from "@/lib/regions";
import { useFavorites, useQueue } from "@/lib/store";
import type { RegionId } from "@/lib/types";
import { Icon, Photo, toast } from "./ui";

export const openQueue = () => window.dispatchEvent(new Event("dv:queue"));
export const openSearch = () => window.dispatchEvent(new Event("dv:search"));

function LangSelect({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useT();
  return (
    <label className={`relative inline-flex h-11 items-center gap-1.5 px-2 text-[14px] ${className}`}>
      <Icon n="globe" size={18} />
      <span className="sr-only">{t("Ngôn ngữ")}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)} className="cursor-pointer appearance-none bg-transparent pr-1 text-[14px] outline-offset-4">
        {LANGS.map((l) => (
          <option key={l.id} value={l.id}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 no-underline" aria-label="Dạo Việt">
      <span aria-hidden className="grid h-[26px] w-[26px] place-items-center rounded-[3px] bg-seal font-display text-[17px] leading-none text-white">
        D
      </span>
      <span className={`display text-[25px] leading-none ${light ? "text-white" : "text-ink"}`}>Dạo Việt</span>
    </Link>
  );
}

export function Nav() {
  const path = usePathname();
  const { t } = useT();
  const fav = useFavorites();
  const q = useQueue();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menu]);
  if (path.endsWith("/hanh-trinh")) return null;

  const link = (href: string, label: string) => {
    const on = href === "/" ? path === "/" : path.startsWith(href);
    return (
      <Link href={href} aria-current={on ? "page" : undefined} className={`px-2.5 py-2 text-[15px] no-underline underline-offset-[10px] ${on ? "underline decoration-seal decoration-2" : "hover:underline decoration-line decoration-2"}`}>
        {t(label)}
      </Link>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-[2px]">
        <div className="wrap flex h-[var(--nav-h)] items-center gap-2">
          <Brand />
          <nav aria-label={t("Điều hướng chính")} className="ml-6 hidden items-center gap-0.5 min-[1100px]:flex">
            {REGIONS.map((r) => link(`/vung/${r.id}`, r.name))}
            <span className="mx-2 h-5 w-px bg-line" aria-hidden />
            {link("/goi-y", "Gợi ý cho bạn")}
            {link("/lich-trinh", "Lịch trình")}
          </nav>
          <div className="ml-auto flex items-center gap-0.5">
            <button type="button" onClick={openSearch} className="iconbtn min-[1100px]:flex min-[1100px]:!w-auto min-[1100px]:items-center min-[1100px]:gap-2 min-[1100px]:px-3 min-[1100px]:!border-line" aria-label={t("Tìm địa danh")}>
              <Icon n="search" />
              <span className="hidden text-[14px] text-muted min-[1100px]:inline">{t("Tìm địa danh")}</span>
            </button>
            <Link href="/yeu-thich" className="iconbtn hidden md:grid" aria-label={t("Yêu thích")} title={t("Yêu thích")}>
              <Icon n="heart" />
              {fav.list.length > 0 && <span className="badge">{fav.list.length}</span>}
            </Link>
            <button type="button" onClick={openQueue} className="iconbtn hidden md:grid" aria-label={t("Địa danh đã chọn cho chuyến đi")} title={t("Địa danh đã chọn cho chuyến đi")}>
              <Icon n="list" />
              {q.list.length > 0 && <span className="badge">{q.list.length}</span>}
            </button>
            <LangSelect className="hidden sm:inline-flex" />
            <button type="button" className="iconbtn min-[1100px]:hidden" aria-expanded={menu} aria-label={t(menu ? "Đóng menu" : "Mở menu")} onClick={() => setMenu((v) => !v)}>
              <Icon n={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {menu && (
          <div className="absolute inset-x-0 top-full z-50 max-h-[calc(100svh-var(--nav-h))] overflow-y-auto border-b border-line bg-paper pb-8 shadow-[0_12px_24px_rgba(0,0,0,0.12)]">
            <div className="wrap pt-4">
              <p className="eyebrow mb-2">{t("Vùng đất")}</p>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {REGIONS.map((r) => (
                  <li key={r.id}>
                    <Link href={`/vung/${r.id}`} className="relative block overflow-hidden text-white no-underline">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.hero} alt="" loading="lazy" className="h-24 w-full object-cover" style={{ objectPosition: r.heroPosition }} />
                      <span className="absolute inset-x-0 bottom-0 bg-black/45 px-3 py-1.5 font-display text-[19px]">{r.name}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <ul className="mt-5 divide-y divide-line border-y border-line text-[17px]">
                {[
                  ["/goi-y", "Gợi ý cho bạn"],
                  ["/lich-trinh", "Lịch trình"],
                  ["/yeu-thich", "Yêu thích"],
                  ["/nguon-anh", "Nguồn và ghi công"],
                  ["/lien-he", "Liên hệ"],
                ].map(([h, l]) => (
                  <li key={h}>
                    <Link href={h} className="flex min-h-12 items-center justify-between no-underline">
                      {t(l)}
                      <Icon n="right" size={18} />
                    </Link>
                  </li>
                ))}
              </ul>
              <LangSelect className="mt-3 sm:hidden" />
            </div>
          </div>
        )}
      </header>

      {/* Thanh tab dưới cho điện thoại */}
      <nav aria-label={t("Điều hướng nhanh")} className="fixed inset-x-0 bottom-0 z-40 grid h-[60px] grid-cols-5 border-t border-line bg-paper md:hidden">
        {[
          { h: "/", l: "Khám phá", i: "home" },
          { h: "/goi-y", l: "Gợi ý", i: "grid" },
          { h: "#queue", l: "Đã chọn", i: "list", c: q.list.length },
          { h: "/lich-trinh", l: "Lịch trình", i: "route" },
          { h: "/yeu-thich", l: "Yêu thích", i: "heart", c: fav.list.length },
        ].map((x) => {
          const on = x.h === "/" ? path === "/" : x.h !== "#queue" && path.startsWith(x.h);
          const inner = (
            <>
              <span className="relative">
                <Icon n={x.i} size={22} fill={false} />
                {x.c ? <span className="badge !-right-3 !top-[-6px]">{x.c}</span> : null}
              </span>
              <span className="text-[11px] leading-none">{t(x.l)}</span>
            </>
          );
          const cls = `flex flex-col items-center justify-center gap-1 no-underline ${on ? "text-seal" : "text-ink"}`;
          return x.h === "#queue" ? (
            <button key={x.h} type="button" onClick={openQueue} className={cls}>
              {inner}
            </button>
          ) : (
            <Link key={x.h} href={x.h} className={cls} aria-current={on ? "page" : undefined}>
              {inner}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

export function Footer() {
  const { t } = useT();
  const path = usePathname();
  if (path.endsWith("/hanh-trinh")) return null;
  return (
    <footer className="mt-24 border-t border-line bg-paper2">
      <div className="wrap grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Brand />
          <p className="display mt-3 text-[22px]">{t("Đi chậm, nhìn kỹ.")}</p>
          <p className="mt-3 max-w-md text-[14px] text-muted">{t("Dạo Việt giới thiệu các vùng đất Việt Nam qua địa danh, ảnh và hành trình. Yêu thích, danh sách chọn và lịch trình được lưu ngay trên thiết bị của bạn.")}</p>
        </div>
        <div>
          <p className="eyebrow mb-2">{t("Vùng đất")}</p>
          <ul className="space-y-1">
            {REGIONS.map((r) => (
              <li key={r.id}>
                <Link href={`/vung/${r.id}`} className="inline-flex min-h-9 items-center link-u">
                  {r.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-2">{t("Công cụ")}</p>
          <ul className="space-y-1">
            {[
              ["/goi-y", "Gợi ý cho bạn"],
              ["/lich-trinh", "Lịch trình"],
              ["/yeu-thich", "Yêu thích"],
              ["/nguon-anh", "Nguồn và ghi công"],
              ["/lien-he", "Liên hệ"],
            ].map(([h, l]) => (
              <li key={h}>
                <Link href={h} className="inline-flex min-h-9 items-center link-u">
                  {t(l)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="wrap py-4 text-[13px] text-muted">{t("Thông tin giờ mở cửa, giá vé và đường đi có thể thay đổi. Hãy xác nhận với đơn vị quản lý trước khi đi.")}</p>
      </div>
    </footer>
  );
}

/* ---------- Tìm kiếm nhanh ---------- */
function SearchPalette() {
  const { t } = useT();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const o = () => {
      setText("");
      setSel(0);
      setOpen(true);
    };
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        o();
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("dv:search", o);
    window.addEventListener("keydown", k);
    return () => {
      window.removeEventListener("dv:search", o);
      window.removeEventListener("keydown", k);
    };
  }, []);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const results = useMemo(() => {
    const f = fold(text.trim());
    const regs = REGIONS.filter((r) => !f || fold(r.name).includes(f)).map((r) => ({ href: `/vung/${r.id}`, title: r.name, sub: t("Vùng đất"), img: null as null, key: r.id }));
    if (!f) return regs;
    const places = PLACES.map((p) => ({ p, s: fold(p.name) }))
      .filter((x) => x.s.includes(f))
      .sort((a, b) => (a.s.startsWith(f) ? 0 : 1) - (b.s.startsWith(f) ? 0 : 1) || a.s.indexOf(f) - b.s.indexOf(f))
      .slice(0, 8)
      .map(({ p }) => ({ href: placeHref(p.id), title: p.name, sub: REGION_MAP[p.region].name, img: p.img, key: p.id }));
    return [...regs, ...places];
  }, [text, t]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-ink/55 p-3 pt-[8svh]" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)} role="dialog" aria-modal aria-label={t("Tìm địa danh")}>
      <div className="w-full max-w-xl border border-ink bg-paper shadow-2xl">
        <div className="flex items-center gap-2 border-b border-line px-3">
          <Icon n="search" />
          <input
            ref={input}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(results.length - 1, s + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(0, s - 1));
              } else if (e.key === "Enter" && results[sel]) {
                router.push(results[sel].href);
                setOpen(false);
              }
            }}
            placeholder={t("Gõ tên địa danh hoặc vùng đất, ví dụ: hồ, đèo, hải đăng")}
            className="h-14 flex-1 bg-transparent text-[16px] outline-none"
            aria-label={t("Tìm địa danh")}
            autoComplete="off"
          />
          <button type="button" className="iconbtn" onClick={() => setOpen(false)} aria-label={t("Đóng")}>
            <Icon n="close" />
          </button>
        </div>
        <ul className="max-h-[60svh] overflow-y-auto py-1" role="listbox">
          {results.length === 0 && <li className="px-4 py-6 text-[15px] text-muted">{t("Không tìm thấy địa danh nào khớp.")}</li>}
          {results.map((r, i) => (
            <li key={r.key} role="option" aria-selected={i === sel}>
              <Link href={r.href} onMouseEnter={() => setSel(i)} className={`flex min-h-14 items-center gap-3 px-3 no-underline ${i === sel ? "bg-paper2" : ""}`}>
                <span className="h-10 w-14 shrink-0 overflow-hidden bg-paper3">{r.img ? <Photo img={r.img} className="h-full w-full" /> : <span className="grid h-full place-items-center text-muted"><Icon n="map" size={18} /></span>}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[16px]">{r.title}</span>
                  <span className="block text-[13px] text-muted">{r.sub}</span>
                </span>
                <Icon n="right" size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- Danh sách chọn cho chuyến đi ---------- */
function QueueDrawer() {
  const { t } = useT();
  const q = useQueue();
  const trips = useTrips();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState<string>("new");
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const o = () => setOpen(true);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("dv:queue", o);
    window.addEventListener("keydown", k);
    return () => {
      window.removeEventListener("dv:queue", o);
      window.removeEventListener("keydown", k);
    };
  }, []);
  useEffect(() => {
    if (open) setTarget(trips.active?.id ?? "new");
  }, [open, trips.active?.id]);

  const places = q.list.map((id) => PLACE_MAP[id]).filter(Boolean);
  const grouped = REGIONS.map((r) => ({ r, list: places.filter((p) => p.region === r.id) })).filter((g) => g.list.length);

  const send = useCallback(() => {
    if (!places.length) return;
    let id = target;
    let name = trips.trips.find((x) => x.id === target)?.name ?? "";
    if (target === "new" || !trips.trips.some((x) => x.id === target)) {
      const regions = [...new Set(places.map((p) => p.region))] as RegionId[];
      const base = makeTrip({ regions, days: Math.max(2, Math.ceil(places.length / 3)), name: t("Chuyến đi {r}", { r: regions.map((r) => REGION_MAP[r].name).join(" – ") }) });
      id = trips.create({ ...base, items: [] });
      name = base.name;
    }
    const n = trips.addPlaces(id, q.list);
    q.clear();
    setOpen(false);
    toast(t("Đã đưa {n} địa danh vào “{name}”. Bạn có thể xếp ngày sau.", { n, name }), "/lich-trinh", t("Mở lịch trình"));
  }, [places, target, trips, q, t]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[65] flex items-end justify-end bg-ink/45 md:items-stretch" onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}>
      <aside role="dialog" aria-modal aria-label={t("Địa danh đã chọn cho chuyến đi")} className="flex max-h-[88svh] w-full flex-col bg-paper shadow-2xl md:max-h-none md:w-[430px]">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div>
            <h2 className="display text-[24px]">{t("Đã chọn cho chuyến đi")}</h2>
            <p className="text-[13px] text-muted">{t("{n} địa danh", { n: places.length })}</p>
          </div>
          <button type="button" className="iconbtn" onClick={() => setOpen(false)} aria-label={t("Đóng")}>
            <Icon n="close" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-3">
          {places.length === 0 ? (
            <p className="py-8 text-[15px] text-muted">{t("Chưa chọn địa danh nào. Bấm dấu + trên bất kỳ địa danh nào ở mọi vùng đất để gom lại đây, rồi đưa tất cả vào lịch trình cùng lúc.")}</p>
          ) : (
            grouped.map(({ r, list }) => (
              <section key={r.id} className="mb-4">
                <h3 className="eyebrow mb-1" style={{ color: r.ink }}>
                  {r.name} · {list.length}
                </h3>
                <ul className="divide-y divide-line border-y border-line">
                  {list.map((p) => (
                    <li key={p.id} className="flex items-center gap-3 py-2">
                      <Link href={placeHref(p.id)} className="flex min-w-0 flex-1 items-center gap-3 no-underline">
                        <Photo img={p.img} className="h-12 w-16 shrink-0" emptyLabel="" />
                        <span className="truncate text-[15px]">{p.name}</span>
                      </Link>
                      <button type="button" className="iconbtn" onClick={() => q.remove(p.id)} aria-label={t("Bỏ chọn {name}", { name: p.name })}>
                        <Icon n="close" size={18} />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>
        {places.length > 0 && (
          <div className="space-y-3 border-t border-line bg-paper2 px-5 py-4">
            <label className="block text-[13px] text-muted">
              {t("Đưa vào")}
              <select value={target} onChange={(e) => setTarget(e.target.value)} className="field mt-1">
                {trips.trips.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
                <option value="new">{t("+ Chuyến đi mới")}</option>
              </select>
            </label>
            <div className="flex gap-2">
              <button type="button" className="btn flex-1" onClick={send}>
                {t("Đưa {n} địa danh vào lịch trình", { n: places.length })}
              </button>
              <button type="button" className="btn btn-ghost" onClick={q.clear}>
                {t("Xóa hết")}
              </button>
            </div>
            <p className="text-[12px] text-muted">{t("Chưa cần chọn ngày. Bạn sẽ xếp ngày trong bộ lập lịch trình.")}</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Toasts() {
  const [items, setItems] = useState<{ id: number; message: string; href?: string; label?: string }[]>([]);
  useEffect(() => {
    let n = 0;
    const h = (e: Event) => {
      const d = (e as CustomEvent).detail;
      const id = ++n;
      setItems((s) => [...s.slice(-1), { id, ...d }]);
      setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 5200);
    };
    window.addEventListener("dv:toast", h);
    return () => window.removeEventListener("dv:toast", h);
  }, []);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--tab-h)+12px)] z-[80] flex flex-col items-center gap-2 px-3">
      {items.map((i) => (
        <div key={i.id} className="pointer-events-auto flex max-w-md items-center gap-3 bg-ink px-4 py-3 text-[14px] text-paper shadow-xl page-enter">
          <span>{i.message}</span>
          {i.href && (
            <Link href={i.href} className="shrink-0 font-medium underline underline-offset-4">
              {i.label}
            </Link>
          )}
        </div>
      ))}
    </div>
  );
}

export function Overlays() {
  return (
    <>
      <SearchPalette />
      <QueueDrawer />
      <Toasts />
    </>
  );
}
