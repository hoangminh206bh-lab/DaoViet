"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { REGIONS, PLACES, placeById } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { toast } from "@/lib/store";
const MAIL = "hoangminh206bh@gmail.com";
function Form() {
  const { t, rName } = useI18n();
  const sp = useSearchParams();
  const [f, setF] = useState({ name: "", email: "", type: sp.get("type") || "suggest", region: sp.get("region") || placeById(sp.get("place") || "")?.r || "", place: sp.get("place") || "", page: sp.get("page") || "", msg: "" });
  const [done, setDone] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));
  const body = () => [`${t("contact.name")}: ${f.name}`, `${t("contact.email")}: ${f.email}`, `${t("contact.type")}: ${t("contact.type." + f.type)}`, `${t("contact.region")}: ${f.region}`, `${t("contact.place")}: ${f.place ? placeById(f.place)?.n : ""}`, `${t("contact.page")}: ${f.page || (typeof window !== "undefined" ? document.referrer : "")}`, "", f.msg].join("\n");
  const valid = f.msg.trim().length >= 5;
  return (
    <div className="wrap-narrow section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">{t("contact.title")}</h1>
      <p className="lead" style={{ margin: "8px 0 18px" }}>{t("contact.lead")}</p>
      <p className="warn" style={{ marginBottom: 18 }}>{t("contact.status")}</p>
      <form onSubmit={(e) => { e.preventDefault(); if (!valid) return; window.location.href = `mailto:${MAIL}?subject=${encodeURIComponent("[Dạo Việt] " + t("contact.type." + f.type))}&body=${encodeURIComponent(body())}`; setDone(true); }} style={{ display: "grid", gap: 14 }}>
        <div style={{ display: "grid", gap: 14, gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))" }}>
          <div><label className="lbl" htmlFor="cn">{t("contact.name")}</label><input id="cn" className="field" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
          <div><label className="lbl" htmlFor="ce">{t("contact.email")}</label><input id="ce" className="field" type="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
          <div><label className="lbl" htmlFor="ct">{t("contact.type")}</label><select id="ct" className="field" value={f.type} onChange={(e) => set("type", e.target.value)}>{["suggest", "bug", "fix", "data", "other"].map((k) => <option key={k} value={k}>{t("contact.type." + k)}</option>)}</select></div>
          <div><label className="lbl" htmlFor="cr">{t("contact.region")}</label><select id="cr" className="field" value={f.region} onChange={(e) => set("region", e.target.value)}><option value="">—</option>{REGIONS.map((r) => <option key={r.id} value={r.id}>{rName(r)}</option>)}</select></div>
          <div><label className="lbl" htmlFor="cp">{t("contact.place")}</label><select id="cp" className="field" value={f.place} onChange={(e) => set("place", e.target.value)}><option value="">—</option>{PLACES.filter((p) => !f.region || p.r === f.region).map((p) => <option key={p.id} value={p.id}>{p.n}</option>)}</select></div>
          <div><label className="lbl" htmlFor="cg">{t("contact.page")}</label><input id="cg" className="field" value={f.page} placeholder="/dia-danh/..." onChange={(e) => set("page", e.target.value)} /></div>
        </div>
        <div><label className="lbl" htmlFor="cm">{t("contact.msg")}</label><textarea id="cm" className="field" style={{ minHeight: 160 }} required minLength={5} maxLength={4000} value={f.msg} onChange={(e) => set("msg", e.target.value)} /></div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button className="btn" type="submit" disabled={!valid}>{t("contact.mailto")}</button>
          <button type="button" className="btn btn-ghost" disabled={!valid} onClick={async () => { try { await navigator.clipboard.writeText(`${MAIL}\n\n${body()}`); toast(t("toast.copied")); } catch { toast(MAIL); } }}>{t("contact.copy")}</button>
        </div>
        {done ? <p className="okmsg" role="status">{t("contact.opened", { m: MAIL })}</p> : null}
      </form>
    </div>
  );
}
export default function ContactClient() { return <Suspense fallback={<div className="wrap section skeleton" style={{ height: 360 }} />}><Form /></Suspense>; }
