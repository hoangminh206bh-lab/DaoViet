"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PLACES, regionById, thumb, type IPlace } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { recommend, type Rec } from "@/lib/recommend";
import { EMPTY_PROFILE, setProfile, surpriseApi, useProfile, useRecent, type Profile } from "@/lib/store";
import { FavBtn, Img, Icon, SelBtn } from "./ui";

export function ReasonText({ r }: { r: Rec }) {
  const { t } = useI18n();
  const parts = r.reasons.map((x) => (x.key === "why.interests" ? t("why.interests", { list: (x.arg ?? "").split(",").map((i) => t("int." + i)).join(", ") }) : x.key === "why.season" ? t("why.season", { m: x.arg ?? "" }) : t(x.key)));
  return <span className="small muted">{parts.join(" · ")}</span>;
}
export function RecCard({ r }: { r: Rec }) {
  const { t, pName, rName } = useI18n();
  const reg = regionById(r.p.r)!;
  return (
    <article className="pcard">
      <Link href={`/dia-danh/${r.p.id}/`} style={{ display: "flex", flexDirection: "column", textDecoration: "none", color: "inherit", height: "100%" }}>
        <Img src={thumb(r.p.id)} alt={pName(r.p)} />
        <div className="body">
          <h3>{pName(r.p)}</h3>
          <p className="meta">{rName(reg)}</p>
          {r.total ? <span className="pill" style={{ alignSelf: "flex-start", background: r.full ? "var(--r2)" : "var(--mist)" }}>{r.full ? t("rec.full") : t("rec.partial", { a: r.matched.length, b: r.total })}</span> : null}
          <ReasonText r={r} />
        </div>
      </Link>
      <div className="acts"><FavBtn id={r.p.id} /><SelBtn id={r.p.id} /></div>
    </article>
  );
}

const WHO: [string, string][] = [["solo", "who.solo"], ["couple", "who.couple"], ["friends", "who.friends"], ["family", "who.family"]];
const MOOD = ["yen-tinh", "thien-nhien", "am-thuc", "vui-choi", "van-hoa", "bien-dao"];
export function TodayPicker({ limit = 3 }: { limit?: number }) {
  const { t } = useI18n();
  const [who, setWho] = useState<string | null>(null);
  const [mood, setMood] = useState<string[]>([]);
  const [len, setLen] = useState<"half" | "day" | null>(null);
  const seen = useRecent().places;
  const recs = useMemo(() => {
    if (!who && !mood.length && !len) return [];
    const pr: Profile = { ...EMPTY_PROFILE, interests: mood, companions: who ? [who] : [], unseen: true, activity: who === "family" ? "low" : null };
    const pool = PLACES.filter((p) => (len === "half" ? p.d <= 120 : len === "day" ? p.d <= 300 : true));
    return recommend(pr, { pool, seen, limit });
  }, [who, mood, len, seen, limit]);
  return (
    <div className="card" style={{ padding: 22 }}>
      <h3 style={{ fontSize: "1.3rem" }}>{t("today.title")}</h3>
      <p className="muted small" style={{ margin: "4px 0 14px" }}>{t("today.hint")}</p>
      <div style={{ display: "grid", gap: 12 }}>
        <div><div className="lbl">{t("today.who")}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{WHO.map(([id, k]) => <button key={id} className="chip" aria-pressed={who === id} onClick={() => setWho(who === id ? null : id)}>{t(k)}</button>)}</div></div>
        <div><div className="lbl">{t("today.mood")}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{MOOD.map((m) => <button key={m} className="chip" aria-pressed={mood.includes(m)} onClick={() => setMood((x) => (x.includes(m) ? x.filter((y) => y !== m) : [...x, m]))}>{t("int." + m)}</button>)}</div></div>
        <div><div className="lbl">{t("today.time")}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{(["half", "day"] as const).map((l) => <button key={l} className="chip" aria-pressed={len === l} onClick={() => setLen(len === l ? null : l)}>{t("today." + l)}</button>)}</div></div>
      </div>
      {recs.length ? (
        <div className="grid-cards" style={{ marginTop: 20 }}>{recs.map((r) => <RecCard key={r.p.id} r={r} />)}</div>
      ) : <p className="small muted" style={{ marginTop: 14 }}>{who || mood.length || len ? t("today.none") : t("today.empty")}</p>}
      {recs.length ? <div style={{ marginTop: 14 }}><button className="btn btn-ghost btn-sm" onClick={() => { setProfile(() => ({ ...EMPTY_PROFILE, interests: mood, companions: who ? [who] : [] })); }}><Icon n="user" />{t("today.save")}</button></div> : null}
    </div>
  );
}

export function Surprise() {
  const { t, pName, rName } = useI18n();
  const prof = useProfile();
  const [p, setP] = useState<IPlace | null>(null);
  const [n, setN] = useState(0);
  const pick = () => {
    const used = new Set(surpriseApi.get());
    const pool = (prof.interests.length || prof.companions.length ? recommend(prof, { limit: 40 }).map((r) => r.p) : PLACES.filter((x) => x.img)).filter((x) => !used.has(x.id));
    const list = pool.length ? pool : (surpriseApi.reset(), PLACES.filter((x) => x.img));
    const c = list[Math.floor(Math.random() * list.length)];
    surpriseApi.push(c.id);
    setP(c); setN((x) => x + 1);
  };
  return (
    <div className="card" style={{ padding: 22 }}>
      <h3 style={{ fontSize: "1.3rem" }}>{t("surprise.title")}</h3>
      <p className="muted small" style={{ margin: "4px 0 14px" }}>{prof.interests.length ? t("surprise.hint.profile") : t("surprise.hint")}</p>
      <button className="btn btn-accent" onClick={pick}><Icon n="compass" />{n ? t("surprise.again") : t("surprise.btn")}</button>
      {p ? (
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "minmax(0,160px) 1fr", marginTop: 18, alignItems: "start" }} aria-live="polite">
          <Img src={thumb(p.id)} alt={pName(p)} style={{ aspectRatio: "4/3", borderRadius: 10 }} />
          <div><h4 style={{ fontSize: "1.15rem" }}>{pName(p)}</h4><p className="small muted">{rName(regionById(p.r)!)}</p><p className="small" style={{ margin: "6px 0 10px" }}>{p.s}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><Link className="btn btn-sm" href={`/dia-danh/${p.id}/`}>{t("detail.view")}</Link><FavBtn id={p.id} label /><SelBtn id={p.id} label /></div></div>
        </div>
      ) : null}
    </div>
  );
}
