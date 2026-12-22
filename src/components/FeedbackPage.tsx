import { useState, type FormEvent } from "react";
import type { Locale } from "../lib/data";
import { t } from "../lib/i18n";
import type { FeedbackDraft } from "../lib/feedback";
import { writeStored } from "../lib/storage";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  draft: FeedbackDraft;
  setDraft: (draft: FeedbackDraft) => void;
};

const topicLabels: Record<string, Record<Locale, string>> = {
  ux: { vi: "Trải nghiệm sử dụng", en: "User experience", "zh-Hans": "使用体验", ko: "사용 경험", ja: "使いやすさ" },
  content: { vi: "Nội dung / dữ liệu", en: "Content / data", "zh-Hans": "内容 / 数据", ko: "콘텐츠 / 데이터", ja: "内容 / データ" },
  access: { vi: "Khả năng tiếp cận", en: "Accessibility", "zh-Hans": "无障碍", ko: "접근성", ja: "アクセシビリティ" },
  other: { vi: "Khác", en: "Other", "zh-Hans": "其他", ko: "기타", ja: "その他" },
};

export function FeedbackPage({ locale, draft, setDraft }: Props) {
  const [status, setStatus] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = { ...draft, updatedAt: new Date().toISOString() };
    const stored = writeStored("daoviet:feedback-draft:v1", next);
    setDraft(next);
    setStatus(stored ? t(locale, "feedback.saved") : locale === "vi" ? "Bản nháp chỉ còn trong phiên hiện tại vì bộ nhớ trình duyệt không khả dụng." : "Browser storage is unavailable; this draft is only in this session.");
  };

  const download = () => {
    const contents = [
      `Dạo Việt feedback draft`,
      `Topic: ${draft.topic}`,
      `Updated: ${draft.updatedAt || new Date().toISOString()}`,
      "",
      draft.message,
    ].join("\n");
    const objectUrl = URL.createObjectURL(new Blob([contents], { type: "text/plain;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = "dao-viet-feedback.txt";
    anchor.click();
    URL.revokeObjectURL(objectUrl);
  };

  return (
    <main id="main-content" className="page-wrap feedback-page page-transition">
      <header className="page-heading">
        <p className="eyebrow">{t(locale, "nav.feedback")}</p>
        <h1 className="display-heading">{t(locale, "feedback.title")}</h1>
        <p>{t(locale, "feedback.intro")}</p>
      </header>

      <form className="feedback-form" onSubmit={submit}>
        <label className="field-label">
          <span>{t(locale, "feedback.topic")}</span>
          <select value={draft.topic} onChange={(event) => setDraft({ ...draft, topic: event.target.value })}>
            {Object.entries(topicLabels).map(([id, labels]) => <option key={id} value={id}>{labels[locale]}</option>)}
          </select>
        </label>
        <label className="field-label">
          <span>{t(locale, "feedback.message")}</span>
          <textarea required minLength={8} maxLength={5000} rows={7} value={draft.message} onChange={(event) => setDraft({ ...draft, message: event.target.value })} />
        </label>
        <div className="feedback-actions">
          <button className="button button--dark" type="submit">{t(locale, "feedback.save")} <Icon name="bookmark" size={18} /></button>
          <a className="button button--outline" href="https://github.com/hoangminh206bh-lab/DaoViet/issues" target="_blank" rel="noreferrer">{t(locale, "feedback.github")} <Icon name="arrow-up-right" size={17} /></a>
          <button className="text-action" type="button" onClick={download} disabled={!draft.message.trim()}>{t(locale, "feedback.download")} <Icon name="arrow-right" size={16} /></button>
        </div>
        {status ? <p className="form-status" role="status">{status}</p> : null}
      </form>
    </main>
  );
}