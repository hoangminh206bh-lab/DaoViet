import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import { placeById, placeInLocale, regionById, regionName, places, type Locale } from "../lib/data";
import { t } from "../lib/i18n";
import type { JournalEntry } from "../lib/journal";
import { makeId } from "../lib/storage";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  entries: JournalEntry[];
  setEntries: Dispatch<SetStateAction<JournalEntry[]>>;
  onOpenPlace: (id: string) => void;
};

function localDate(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

export function JournalPage({ locale, entries, setEntries, onOpenPlace }: Props) {
  const [date, setDate] = useState(localDate);
  const [placeId, setPlaceId] = useState("");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;
    const entry: JournalEntry = { id: makeId("journal"), date, title: trimmedTitle, note: note.trim(), placeId };
    setEntries((current) => [entry, ...current]);
    setTitle("");
    setNote("");
  };

  return (
    <main id="main-content" className="page-wrap journal-page page-transition">
      <header className="page-heading">
        <p className="eyebrow">{t(locale, "nav.journal")}</p>
        <h1 className="display-heading">{t(locale, "journal.title")}</h1>
        <p>{t(locale, "journal.intro")}</p>
      </header>

      <form className="journal-form" onSubmit={submit}>
        <div className="journal-form__row">
          <label className="field-label">
            <span>{t(locale, "journal.date")}</span>
            <input type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="field-label">
            <span>{t(locale, "journal.place")}</span>
            <select value={placeId} onChange={(event) => setPlaceId(event.target.value)}>
              <option value="">{t(locale, "journal.noPlace")}</option>
              {places.map((place) => {
                const region = regionById.get(place.region);
                return <option key={place.id} value={place.id}>{placeInLocale(place, locale).name} · {regionName(region, locale)}</option>;
              })}
            </select>
          </label>
        </div>
        <label className="field-label">
          <span>{t(locale, "journal.titleField")}</span>
          <input required maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} placeholder={t(locale, "journal.titleField")} />
        </label>
        <label className="field-label">
          <span>{t(locale, "journal.note")}</span>
          <textarea rows={5} maxLength={4000} value={note} onChange={(event) => setNote(event.target.value)} placeholder={t(locale, "journal.note")} />
        </label>
        <div className="journal-form__submit">
          <button className="button button--dark" type="submit">{t(locale, "journal.save")} <Icon name="arrow-right" size={18} /></button>
        </div>
      </form>

      <section className="journal-entries" aria-label={t(locale, "nav.journal")}>
        {entries.length ? entries.map((entry) => {
          const place = placeById.get(entry.placeId);
          const region = place ? regionById.get(place.region) : undefined;
          return (
            <article className="journal-entry" key={entry.id}>
              <time dateTime={entry.date}>{new Intl.DateTimeFormat(locale === "zh-Hans" ? "zh-CN" : locale, { dateStyle: "long" }).format(new Date(`${entry.date}T12:00:00`))}</time>
              {place ? <p className="eyebrow">{regionName(region, locale)} · {placeInLocale(place, locale).name}</p> : null}
              <h2>{entry.title}</h2>
              {entry.note ? <p>{entry.note}</p> : null}
              <div className="journal-entry__actions">
                {place ? <button className="text-action" onClick={() => onOpenPlace(place.id)}>{t(locale, "common.readStory")} <Icon name="arrow-up-right" size={15} /></button> : null}
                <button className="text-action journal-delete" onClick={() => setEntries((current) => current.filter((item) => item.id !== entry.id))}><Icon name="trash" size={15} /> {t(locale, "journal.delete")}</button>
              </div>
            </article>
          );
        }) : <div className="empty-state empty-state--lined"><p>{t(locale, "journal.empty")}</p></div>}
      </section>
    </main>
  );
}