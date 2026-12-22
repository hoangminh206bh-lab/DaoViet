"use client";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { placesOf, regionById, regionCover, groupName, placeImage, type Place } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { markSeen } from "@/lib/store";
import { Icon, Pic, FavButton, TripButton } from "@/components/ui";

export default function Journey({ id }: { id: string }) {
  const r = regionById[id]; const { t, tx, rn, rt } = useI18n(); const router = useRouter(); const sp = useSearchParams();
  const items = useMemo(() => { const ps = placesOf(id); const out: Place[] = []; for (const g of r.groups) out.push(...ps.filter((p) => p.g[0] === g.id)); return out.length === ps.length ? out : ps; }, [id, r]);
  const chapters = useMemo(() => r.groups.map((g) => ({ ...g, from: items.findIndex((p) => p.g[0] === g.id), n: items.filter((p) => p.g[0] === g.id).length })).filter((c) => c.n > 0), [r, items]);
  const [idx, setIdx] = useState(-1); const [shown, setShown] = useState<number>(-1); const [ui, setUi] = useState(true); const [info, setInfo] = useState(false); const [strip, setStrip] = useState(true); const [dir, setDir] = useState(1);
  const touch = useRef<[number, number]>([0, 0]); const stripRef = useRef<HTMLDivElement>(null);
  const srcOf = useCallback((i: number) => { if (i < 0) return regionCover(r)?.src || ""; return placeImage(items[i]).src; }, [items, r]);
  useEffect(() => { const q = sp.get("p"); const k = items.findIndex((p) => p.id === q); if (k >= 0) { setIdx(k); setShown(k); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // giữ ảnh hiện tại cho đến khi ảnh kế tiếp tải xong
  useEffect(() => {
    const s = srcOf(idx); if (!s) { setShown(idx); return; } let live = true; const im = new window.Image(); im.onload = im.onerror = () => { if (live) setShown(idx); }; im.src = s;
    for (const k of [idx + 1, idx - 1]) if (k >= 0 && k < items.length) { const pi = new window.Image(); pi.src = srcOf(k); }
    return () => { live = false; };
  }, [idx, srcOf, items.length]);
  useEffect(() => { if (idx >= 0) { markSeen(items[idx].id, id); const u = new URL(location.href); u.searchParams.set("p", items[idx].id); history.replaceState(history.state, "", u); stripRef.current?.querySelector<HTMLElement>(".on")?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } else { const u = new URL(location.href); u.searchParams.delete("p"); history.replaceState(history.state, "", u); } }, [idx, items, id]);
  const go = useCallback((k: number) => { setDir(k >= idx ? 1 : -1); setIdx(Math.max(-1, Math.min(items.length - 1, k))); setInfo(false); }, [idx, items.length]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(idx + 1); else if (e.key === "ArrowLeft") go(idx - 1); else if (e.key === "Escape") { if (info) setInfo(false); else if (!ui) setUi(true); else if (idx >= 0) go(-1); else router.push(`/vung-dat/${id}`); }
      else if (e.key === "h") setUi((v) => !v); else if (e.key === "i" && idx >= 0) setInfo((v) => !v);
      else if (e.key === "f") { if (document.fullscreenElement) void document.exitFullscreen(); else void document.documentElement.requestFullscreen?.(); }
    };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [go, idx, info, ui, router, id]);
  const p = idx >= 0 ? items[idx] : null; const sh = shown >= 0 || idx < 0 ? shown : idx; const src = srcOf(sh); const fb = sh >= 0 && placeImage(items[sh]).fallback;
  const chap = p ? chapters.find((c) => c.id === p.g[0]) : null;
  return (
    <div className={"jr m-" + r.motion + (ui ? "" : " noui")} style={{ "--ra": r.pal[2], "--rink": r.pal[1] } as React.CSSProperties}
      onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(idx + (dx < 0 ? 1 : -1)); else if (dy < -70 && idx >= 0 && Math.abs(dy) > Math.abs(dx)) setInfo(true); else if (dy > 70 && info) setInfo(false); }}>
      <div className="jr-stage" key={sh} data-dir={dir}><Pic src={src} alt={sh >= 0 ? tx(placeImage(items[sh]).alt) : tx(regionCover(r)?.alt)} className="jr-img" eager /></div>
      <div className="jr-shade" />
      <button className="jr-hit l" aria-label={t("Điểm trước")} onClick={() => go(idx - 1)} disabled={idx < 0} tabIndex={-1} /><button className="jr-hit r" aria-label={t("Điểm sau")} onClick={() => go(idx + 1)} disabled={idx >= items.length - 1} tabIndex={-1} />
      {!ui && <button className="jr-show" onClick={() => setUi(true)} aria-label={t("Hiện giao diện")}><Icon n="eye" /></button>}
      {ui && <>
        <div className="jr-top">
          <Link href={`/vung-dat/${id}`} className="jr-btn" aria-label={t("Thoát hành trình")}><Icon n="x" /></Link>
          <div className="jr-title"><b>{rn(r)}</b>{chap && <span>{tx(chap.name)}</span>}</div>
          <div className="jr-tools"><button className="jr-btn" onClick={() => go(-1)} aria-label={t("Về toàn cảnh")} title={t("Toàn cảnh")}><Icon n="compass" /></button>
            <Link href={p ? `/ban-do?r=${id}&p=${p.id}` : `/ban-do?r=${id}`} className="jr-btn" aria-label={t("Xem trên bản đồ")}><Icon n="map" /></Link>
            <button className="jr-btn" onClick={() => setUi(false)} aria-label={t("Ẩn giao diện để ngắm cảnh")} title="H"><Icon n="eye" /></button></div>
        </div>
        {idx < 0 ? (
          <div className="jr-over"><span className="kicker lt">{t("Hành trình")}</span><h1>{rn(r)}</h1><p>{rt(r)}</p>
            <div className="jr-chaps">{chapters.map((c, k) => <button key={c.id} onClick={() => go(c.from)}><small>{t("Chương {n}", { n: k + 1 })}</small><b>{tx(c.name)}</b><em>{t("{n} điểm", { n: c.n })}</em></button>)}</div>
            <button className="btn light" onClick={() => go(0)}>{t("Bắt đầu hành trình")}</button><p className="hint">{t("Vuốt, dùng phím ← → hoặc bấm hai mép ảnh. Nhấn H để ẩn giao diện.")}</p></div>
        ) : p && (
          <div className="jr-bottom">
            {fb && <small className="jr-fb">{t("Chưa có ảnh đã xác minh cho địa danh này — đang hiện ảnh đại diện vùng.")}</small>}
            <div className="jr-main">
              <div className="jr-name"><span>{idx + 1} / {items.length}</span><h2>{p.n}</h2></div>
              <div className="jr-actions"><FavButton id={p.id} /><TripButton id={p.id} /><button className="jr-btn txt" onClick={() => setInfo(!info)} aria-expanded={info}>{t("Thông tin")}</button><Link className="jr-btn txt" href={`/dia-danh/${p.id}?from=hanh-trinh`}>{t("Chi tiết")}</Link>
                <button className="jr-btn" onClick={() => go(idx - 1)} aria-label={t("Điểm trước")}><Icon n="left" /></button><button className="jr-btn" onClick={() => go(idx + 1)} aria-label={t("Điểm sau")} disabled={idx >= items.length - 1}><Icon n="right" /></button></div>
            </div>
            <div className="jr-chapbar">{chapters.map((c) => <button key={c.id} className={chap?.id === c.id ? "on" : ""} onClick={() => go(c.from)}>{tx(c.name)}</button>)}<button className="tgl" onClick={() => setStrip(!strip)}>{strip ? t("Thu gọn") : t("Dải ảnh")}</button></div>
            {strip && <div className="jr-strip" ref={stripRef}>{items.map((x, k) => <button key={x.id} className={k === idx ? "on" : ""} onClick={() => go(k)} aria-label={x.n} aria-current={k === idx}><Pic src={placeImage(x).src} alt="" /></button>)}</div>}
          </div>
        )}
        {info && p && <div className="jr-sheet" role="dialog" aria-label={p.n}><button className="jr-btn close" onClick={() => setInfo(false)} aria-label={t("Đóng")}><Icon n="x" /></button><span className="kicker">{tx(groupName(id, p.g[0]))}</span><h3>{p.n}</h3><p>{tx(p.t)}</p><p className="muted">{t("Thời lượng gợi ý")}: {p.h >= 24 ? t("{n} ngày", { n: Math.round(p.h / 24) }) : t("Khoảng {n} giờ", { n: String(p.h).replace(".", ",") })}</p><Link href={`/dia-danh/${p.id}?from=hanh-trinh`} className="btn sm">{t("Xem trang chi tiết")}</Link></div>}
      </>}
    </div>
  );
}
