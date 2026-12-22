"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { asset, fullImg, placeById, placesOfRegion, regionById, regionHeroUrl, thumb, type IPlace } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { pushRecent } from "@/lib/store";
import { FavBtn, Icon, SelBtn } from "./ui";

export default function Journey({ id, start }: { id: string; start?: string }) {
  const r = regionById(id)!;
  const { t, pName, rName, gName } = useI18n();
  const router = useRouter();
  const all = placesOfRegion(id);
  const chapters = useMemo(() => r.groups.map((g) => ({ g, items: all.filter((p) => p.g === g.id) })).filter((c) => c.items.length), [r, all]);
  const seq = useMemo(() => chapters.flatMap((c, ci) => c.items.map((p) => ({ p, ci }))), [chapters]);
  const total = seq.length; // một nguồn duy nhất cho bộ đếm
  const heroUrl = regionHeroUrl(r);
  const initial = Math.max(-1, seq.findIndex((s) => s.p.id === start));
  const [cur, setCur] = useState(initial);
  const [shown, setShown] = useState<string | null>(null); // URL đang hiển thị (đã tải xong)
  const [prevUrl, setPrevUrl] = useState<string | null>(null);
  const [hide, setHide] = useState(false);
  const [panel, setPanel] = useState(false);
  const [list, setList] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tx = useRef(0);
  const urlOf = useCallback((p: IPlace | null) => (p && fullImg(p)) || heroUrl, [heroUrl]);
  const item = cur >= 0 ? seq[cur] : null;
  const wanted = urlOf(item ? item.p : null);
  const hasOwn = !!(item && fullImg(item.p));

  // Giữ ảnh cũ cho đến khi ảnh mới tải xong
  useEffect(() => {
    if (!wanted || wanted === shown) return;
    let dead = false;
    const im = new Image();
    im.onload = im.onerror = () => { if (dead) return; setPrevUrl(shown); setShown(wanted); setTimeout(() => !dead && setPrevUrl(null), 1000); };
    im.src = wanted;
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  // Tải trước điểm kế tiếp và điểm trước đó
  useEffect(() => {
    [cur + 1, cur - 1].forEach((k) => { const s = seq[k]; const u = s ? fullImg(s.p) : null; if (u) { const im = new Image(); im.src = u; } });
  }, [cur, seq]);
  useEffect(() => { if (item) { pushRecent("places", item.p.id); window.history.replaceState(null, "", `${window.location.pathname}?p=${item.p.id}`); } else if (cur === -1 && window.location.search) window.history.replaceState(null, "", window.location.pathname); }, [item, cur]);
  const go = useCallback((n: number) => { setCur((c) => Math.min(total - 1, Math.max(-1, c + n))); }, [total]);
  const jump = (i: number) => { setCur(i); setList(false); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Escape") { if (panel) setPanel(false); else if (hide) setHide(false); else if (cur >= 0) setCur(-1); else router.push(`/vung-dat/${id}/`); }
      else if (e.key === "h") setHide((h) => !h); else if (e.key === "i") setPanel((p) => !p);
    };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [go, panel, hide, cur, id, router]);
  const full = () => { const e = root.current; if (!e) return; if (document.fullscreenElement) void document.exitFullscreen(); else void e.requestFullscreen?.(); };
  const motion = r.motion === "rise" ? { ["--kx" as string]: "0%", ["--ky" as string]: "-2%" } : r.motion === "slide" ? { ["--kx" as string]: "-3%", ["--ky" as string]: "0%" } : r.motion === "zoom" ? { ["--kx" as string]: "0%", ["--ky" as string]: "0%" } : {};
  const style = { ["--r1" as string]: r.theme[0], ["--r2" as string]: r.theme[1], ["--r3" as string]: r.theme[2], ...motion } as React.CSSProperties;
  const chIdx = item ? item.ci : -1;
  return (
    <div className={`jr ${hide ? "hide" : ""}`} ref={root} style={style} role="region" aria-label={t("journey.label", { r: rName(r) })}
      onTouchStart={(e) => { tx.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - tx.current; if (Math.abs(d) > 60) go(d < 0 ? 1 : -1); }}
      onClick={(e) => { if (hide && (e.target as HTMLElement).closest(".ui") === null) setHide(false); }}>
      {prevUrl ? <div className="layer prev">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={prevUrl} alt="" /></div> : null}
      {shown ? <div className="layer cur" key={shown}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={shown} alt={item ? (item.p.n) : rName(r)} /></div> : <div className="layer" style={{ background: r.theme[0] }} />}
      <div className="shade-t" /><div className="shade-b" />

      <div className="topbtns ui">
        <div style={{ display: "flex", gap: 8, alignItems: "center", minWidth: 0 }}>
          <Link href={`/vung-dat/${id}/`} className="icon-btn dark" aria-label={t("journey.exit")}><Icon n="close" /></Link>
          <button className="btn btn-light btn-sm" onClick={() => setCur(-1)} aria-pressed={cur === -1}><Icon n="expand" s={16} />{t("journey.overview")}</button>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="icon-btn dark" aria-label={t("journey.hide")} aria-pressed={hide} onClick={() => setHide((h) => !h)}><Icon n="eye" /></button>
          <button className="icon-btn dark desk-only" aria-label={t("journey.full")} onClick={full}><Icon n="expand" /></button>
        </div>
      </div>

      {cur === -1 ? (
        <div className="ui" style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "0 16px calc(24px + var(--safe-b))", maxWidth: 1000 }}>
          <p className="eyebrow" style={{ color: "#f0cf8a" }}>{t("journey.eyebrow")}</p>
          <h1 className="title" style={{ fontSize: "clamp(2rem,7vw,3.6rem)" }}>{rName(r)}</h1>
          <p style={{ maxWidth: 560, margin: "8px 0 18px", textShadow: "0 1px 10px rgba(0,0,0,.6)" }}>{t("journey.intro", { n: total, c: chapters.length })}</p>
          <div className="strip" style={{ gap: 10 }}>
            {chapters.map((c, ci) => <button key={c.g.id} className="btn btn-light btn-sm" style={{ width: "auto", height: "auto", flex: "none", borderRadius: 999, padding: "8px 14px", border: "1px solid rgba(255,255,255,.4)" }} onClick={() => jump(seq.findIndex((s) => s.ci === ci))}>{ci + 1}. {gName(id, c.g.id)}</button>)}
          </div>
          <button className="btn btn-accent" style={{ marginTop: 14 }} onClick={() => setCur(0)}>{t("journey.start")}</button>
        </div>
      ) : item ? (
        <>
          <button className="icon-btn dark ui desk-only" style={{ position: "absolute", left: 14, top: "50%" }} aria-label={t("journey.prev")} onClick={() => go(-1)}><Icon n="left" /></button>
          <button className="icon-btn dark ui desk-only" style={{ position: "absolute", right: panel ? 414 : 14, top: "50%" }} aria-label={t("journey.next")} onClick={() => go(1)} disabled={cur >= total - 1}><Icon n="right" /></button>
          <div className="bottom ui">
            <div style={{ display: "flex", alignItems: "flex-end", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
              <div style={{ minWidth: 0, flex: "1 1 260px" }}>
                <p className="small" style={{ opacity: .9, textShadow: "0 1px 6px #000" }} aria-live="polite">{gName(id, chapters[chIdx].g.id)} · {t("journey.counter", { a: cur + 1, b: total })}</p>
                <h1 className="title">{pName(item.p)}</h1>
                {!hasOwn ? <p className="small" style={{ background: "rgba(0,0,0,.55)", display: "inline-block", padding: "2px 8px", borderRadius: 6, marginTop: 4 }}>{t("journey.regionphoto")}</p> : null}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <FavBtn id={item.p.id} dark /><SelBtn id={item.p.id} dark />
                <button className="icon-btn dark" aria-label={t("journey.info")} aria-pressed={panel} onClick={() => setPanel((p) => !p)}><Icon n="info" /></button>
                <button className="icon-btn dark mob-only" aria-label={t("journey.list")} aria-pressed={list} onClick={() => setList((l) => !l)}><Icon n="list" /></button>
              </div>
            </div>
            <div className="segs" role="tablist" aria-label={t("journey.chapters")}>
              {chapters.map((c, ci) => <button key={c.g.id} role="tab" aria-selected={ci === chIdx} className={ci < chIdx ? "done" : ci === chIdx ? "cur" : ""} aria-label={gName(id, c.g.id)} title={gName(id, c.g.id)} onClick={() => jump(seq.findIndex((s) => s.ci === ci))} />)}
            </div>
            <div className="strip desk-only" style={{ display: "flex" }}>
              {seq.map((s, k) => <button key={s.p.id} aria-current={k === cur} aria-label={pName(s.p)} title={pName(s.p)} onClick={() => setCur(k)}>{s.p.img ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={thumb(s.p.id)} alt="" loading="lazy" /> : <span style={{ fontSize: ".6rem", color: "#fff" }}>{k + 1}</span>}</button>)}
            </div>
            {list ? <div className="strip mob-only" style={{ display: "flex" }}>{seq.map((s, k) => <button key={s.p.id} aria-current={k === cur} aria-label={pName(s.p)} onClick={() => { setCur(k); setList(false); }}>{s.p.img ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={thumb(s.p.id)} alt="" /> : k + 1}</button>)}</div> : null}
          </div>
          {panel ? <JPanel p={item.p} onClose={() => setPanel(false)} rid={id} /> : null}
        </>
      ) : null}
    </div>
  );
}

function JPanel({ p, onClose, rid }: { p: IPlace; onClose: () => void; rid: string }) {
  const { t, pName, igKey, lang } = useI18n();
  const short = lang === "vi" ? p.s : p.nm[igKey] ? undefined : undefined;
  const sub = placeById(p.id)!;
  return (
    <div className="panel side ui sheetp-mobile" role="dialog" aria-label={pName(p)} style={{ zIndex: 5 }}>
      <button className="icon-btn" style={{ position: "absolute", top: 14, right: 14 }} aria-label={t("close")} onClick={onClose}><Icon n="close" /></button>
      <h2 style={{ fontSize: "1.35rem", marginBottom: 8, paddingRight: 50 }}>{pName(p)}</h2>
      <p>{short ?? sub.s}</p>
      <ul className="small muted" style={{ listStyle: "none", padding: 0, margin: "12px 0", display: "grid", gap: 4 }}>
        <li>{t("detail.duration")}: {Math.round(p.d / 15) * 15} {t("min")}{p.de ? ` (${t("estimate")})` : ""}</li>
        <li>{t("detail.walk")}: {t("walk." + p.w)}</li>
        <li>{p.lat !== null ? t("detail.coords.ok") : t("detail.coords.none")}</li>
      </ul>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <Link className="btn btn-sm" href={`/dia-danh/${p.id}/?from=journey&r=${rid}`}>{t("detail.view")}</Link>
        {p.lat !== null ? <Link className="btn btn-ghost btn-sm" href={`/ban-do/?p=${p.id}`}><Icon n="map" s={16} />{t("detail.onmap")}</Link> : null}
      </div>
      <span className="sr-only">{asset("")}</span>
    </div>
  );
}
