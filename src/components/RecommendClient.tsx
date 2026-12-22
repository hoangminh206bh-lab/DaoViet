"use client";
import Link from "next/link";
import { useMemo } from "react";
import { INTERESTS, MACROS, MONTHS } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { profileActive, recommend } from "@/lib/recommend";
import { resetProfile, setProfile, useProfile, useRecent, type Profile } from "@/lib/store";
import { RecCard, Surprise, TodayPicker } from "./Today";
import { Empty } from "./ui";

const COMP = ["solo", "couple", "friends", "family", "kids", "elderly"];
const VEH = ["xe-may", "o-to", "xe-khach", "may-bay"];
export default function RecommendClient() {
  const { t } = useI18n();
  const pr = useProfile();
  const seen = useRecent().places;
  const recs = useMemo(() => (profileActive(pr) ? recommend(pr, { seen, limit: 12 }) : []), [pr, seen]);
  const tog = (k: "interests" | "companions", v: string) => setProfile((p) => ({ ...p, [k]: p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v] }));
  const one = <K extends keyof Profile>(k: K, v: Profile[K]) => setProfile((p) => ({ ...p, [k]: p[k] === v ? (null as Profile[K]) : v }));
  const G = ({ label, children }: { label: string; children: React.ReactNode }) => <div style={{ marginBottom: 16 }}><div className="lbl">{label}</div><div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{children}</div></div>;
  return (
    <div className="wrap section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("rec.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 22px" }}>{t("rec.lead")}</p>
      <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", alignItems: "start" }}>
        <section className="card">
          <h2 style={{ fontSize: "1.15rem", marginBottom: 14 }}>{t("rec.profile")}</h2>
          <G label={t("rec.interests")}>{INTERESTS.map((x) => <button key={x.id} className="chip" aria-pressed={pr.interests.includes(x.id)} onClick={() => tog("interests", x.id)}>{t(x.key)}</button>)}</G>
          <G label={t("rec.with")}>{COMP.map((c) => <button key={c} className="chip" aria-pressed={pr.companions.includes(c)} onClick={() => tog("companions", c)}>{t("who." + c)}</button>)}</G>
          <G label={t("rec.activity")}>{(["low", "high"] as const).map((a) => <button key={a} className="chip" aria-pressed={pr.activity === a} onClick={() => one("activity", a)}>{t("activity." + a)}</button>)}</G>
          <G label={t("rec.budget")}>{(["low", "mid", "high"] as const).map((a) => <button key={a} className="chip" aria-pressed={pr.budget === a} onClick={() => one("budget", a)}>{t("budget." + a)}</button>)}</G>
          <G label={t("rec.pace")}>{(["cham", "vua", "nhanh"] as const).map((a) => <button key={a} className="chip" aria-pressed={pr.pace === a} onClick={() => one("pace", a)}>{t("pace." + a)}</button>)}</G>
          <G label={t("rec.vehicle")}>{VEH.map((a) => <button key={a} className="chip" aria-pressed={pr.vehicle === a} onClick={() => one("vehicle", a)}>{t("tr." + a)}</button>)}</G>
          <G label={t("rec.origin")}>{MACROS.map((m) => <button key={m.id} className="chip" aria-pressed={pr.origin === m.id} onClick={() => one("origin", m.id)}>{t(m.key)}</button>)}</G>
          <div style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr", marginBottom: 12 }}>
            <div><label className="lbl" htmlFor="rm">{t("rec.month")}</label><select id="rm" className="field" value={pr.month ?? ""} onChange={(e) => setProfile((p) => ({ ...p, month: e.target.value ? Number(e.target.value) : null }))}><option value="">{t("any")}</option>{MONTHS.map((m) => <option key={m} value={m}>{t("month")} {m}</option>)}</select></div>
            <div><label className="lbl" htmlFor="rd">{t("rec.days")}</label><select id="rd" className="field" value={pr.days ?? ""} onChange={(e) => setProfile((p) => ({ ...p, days: e.target.value ? Number(e.target.value) : null }))}><option value="">{t("any")}</option>{[1, 2, 3, 4, 5, 7].map((d) => <option key={d} value={d}>{d}</option>)}</select></div>
          </div>
          <label style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}><input type="checkbox" checked={pr.unseen} onChange={(e) => setProfile((p) => ({ ...p, unseen: e.target.checked }))} style={{ width: 20, height: 20 }} />{t("rec.unseen")}</label>
          <button className="btn btn-ghost btn-sm" style={{ marginTop: 10 }} onClick={resetProfile}>{t("rec.reset")}</button>
          <p className="small muted" style={{ marginTop: 10 }}>{t("rec.privacy")}</p>
        </section>
        <section>
          <h2 style={{ fontSize: "1.15rem", marginBottom: 14 }}>{t("rec.results")}</h2>
          {recs.length ? (
            <div className="grid-cards" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(min(100%,230px),1fr))" }}>{recs.map((r) => <RecCard key={r.p.id} r={r} />)}</div>
          ) : <Empty title={profileActive(pr) ? t("rec.none") : t("rec.start")}><p>{profileActive(pr) ? t("rec.none.hint") : t("rec.start.hint")}</p><Link className="btn btn-ghost btn-sm" href="/kham-pha" style={{ marginTop: 12 }}>{t("rec.skip")}</Link></Empty>}
        </section>
      </div>
      <div style={{ display: "grid", gap: 18, gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,420px),1fr))", marginTop: 36 }}><TodayPicker /><Surprise /></div>
    </div>
  );
}
