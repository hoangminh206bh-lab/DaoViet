"use client";
import { useState } from "react";
import { useT } from "@/lib/i18n";
import { Icon } from "./ui";

const TOPICS: [string, string][] = [
  ["gop-y-noi-dung", "Góp ý nội dung"],
  ["bao-loi-thong-tin", "Báo thông tin chưa đúng"],
  ["gop-y-anh", "Ảnh và ghi công"],
  ["hop-tac", "Hợp tác"],
  ["khac", "Khác"],
];

export default function ContactForm() {
  const { t, lang } = useT();
  const [state, setState] = useState<"idle" | "sending" | "ok" | "fail">("idle");
  const [errs, setErrs] = useState<Record<string, string>>({});

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const data = Object.fromEntries(f.entries()) as Record<string, string>;
    const local: Record<string, string> = {};
    if ((data.name ?? "").trim().length < 2) local.name = "Vui lòng nhập tên (ít nhất 2 ký tự).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((data.email ?? "").trim())) local.email = "Email chưa đúng định dạng.";
    if ((data.message ?? "").trim().length < 10) local.message = "Nội dung cần ít nhất 10 ký tự.";
    setErrs(local);
    if (Object.keys(local).length) return;
    setState("sending");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, lang }) });
      if (r.ok) {
        setState("ok");
        (e.target as HTMLFormElement).reset();
      } else if (r.status === 422) {
        const j = await r.json();
        const m: Record<string, string> = {};
        for (const k of Object.keys(j.errors ?? {})) m[k] = "Thông tin chưa hợp lệ.";
        setErrs(m);
        setState("idle");
      } else setState("fail");
    } catch {
      setState("fail");
    }
  }

  const err = (k: string) => (errs[k] ? <span className="mt-1 block text-[13px] text-seal" role="alert">{t(errs[k])}</span> : null);

  return (
    <form onSubmit={submit} noValidate className="space-y-5" aria-describedby="contact-status">
      <label className="block text-[14px]">
        {t("Họ tên")}
        <input name="name" className="field mt-1" autoComplete="name" maxLength={80} aria-invalid={!!errs.name} />
        {err("name")}
      </label>
      <label className="block text-[14px]">
        Email
        <input name="email" type="email" className="field mt-1" autoComplete="email" maxLength={120} aria-invalid={!!errs.email} />
        {err("email")}
      </label>
      <label className="block text-[14px]">
        {t("Chủ đề")}
        <select name="topic" className="field mt-1" defaultValue="gop-y-noi-dung">
          {TOPICS.map(([v, l]) => (
            <option key={v} value={v}>
              {t(l)}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-[14px]">
        {t("Nội dung")}
        <textarea name="message" rows={6} className="field mt-1" maxLength={2000} aria-invalid={!!errs.message} />
        {err("message")}
      </label>
      <div className="hidden" aria-hidden>
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn" disabled={state === "sending"}>
          {state === "sending" ? t("Đang gửi…") : t("Gửi góp ý")} <Icon n="right" size={18} />
        </button>
      </div>
      <div id="contact-status" aria-live="polite">
        {state === "ok" && (
          <p className="border border-rg bg-rgt p-3 text-[14px]" style={{ ["--rg" as string]: "#2b5646" }}>
            {t("Góp ý của bạn đã được lưu vào hộp thư của Dạo Việt. Chúng tôi chưa gửi email xác nhận tự động.")}
          </p>
        )}
        {state === "fail" && <p className="border border-seal bg-[#f6e6d8] p-3 text-[14px]">{t("Chưa gửi được góp ý. Nội dung của bạn vẫn còn trong biểu mẫu, vui lòng thử lại sau.")}</p>}
      </div>
    </form>
  );
}
