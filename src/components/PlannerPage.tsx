import type { Dispatch, SetStateAction } from "react";
import { placeById, placeInLocale, regionById, regionName, type Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { makeId } from "../lib/storage";
import { totalEstimate, type PlanDay, type PlanStop, type TripPlan } from "../lib/planner";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  plan: TripPlan;
  setPlan: Dispatch<SetStateAction<TripPlan>>;
  selectedIds: string[];
  activeDayId: string;
  setActiveDayId: (id: string) => void;
  onImport: () => void;
  onOpenPlace: (id: string) => void;
};

export function PlannerPage({ locale, plan, setPlan, selectedIds, activeDayId, setActiveDayId, onImport, onOpenPlace }: Props) {
  const days = plan.days.length ? plan.days : [{ id: "day-1", date: "", note: "", stops: [] }];
  const activeDay = days.find((day) => day.id === activeDayId) || days[0];
  const total = totalEstimate(plan);
  const localeTag = locale === "zh-Hans" ? "zh-CN" : locale;
  const formattedTotal = new Intl.NumberFormat(localeTag, { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(total);

  const updateDay = (dayId: string, patch: Partial<PlanDay>) => {
    setPlan((current) => ({
      ...current,
      days: current.days.map((day) => day.id === dayId ? { ...day, ...patch } : day),
    }));
  };

  const updateStop = (dayId: string, placeId: string, patch: Partial<PlanStop>) => {
    setPlan((current) => ({
      ...current,
      days: current.days.map((day) => day.id === dayId
        ? { ...day, stops: day.stops.map((stop) => stop.placeId === placeId ? { ...stop, ...patch } : stop) }
        : day),
    }));
  };

  const moveStop = (fromDayId: string, toDayId: string, placeId: string) => {
    if (fromDayId === toDayId) return;
    setPlan((current) => {
      const stop = current.days.find((day) => day.id === fromDayId)?.stops.find((item) => item.placeId === placeId);
      if (!stop) return current;
      return {
        ...current,
        days: current.days.map((day) => {
          if (day.id === fromDayId) return { ...day, stops: day.stops.filter((item) => item.placeId !== placeId) };
          if (day.id === toDayId && !day.stops.some((item) => item.placeId === placeId)) return { ...day, stops: [...day.stops, stop] };
          return day;
        }),
      };
    });
  };

  const reorderStop = (dayId: string, index: number, direction: -1 | 1) => {
    setPlan((current) => ({
      ...current,
      days: current.days.map((day) => {
        if (day.id !== dayId) return day;
        const next = [...day.stops];
        const target = index + direction;
        if (target < 0 || target >= next.length) return day;
        [next[index], next[target]] = [next[target], next[index]];
        return { ...day, stops: next };
      }),
    }));
  };

  const removeStop = (dayId: string, placeId: string) => {
    setPlan((current) => ({
      ...current,
      days: current.days.map((day) => day.id === dayId ? { ...day, stops: day.stops.filter((stop) => stop.placeId !== placeId) } : day),
    }));
  };

  const addDay = () => {
    const nextDay: PlanDay = { id: makeId("day"), date: "", note: "", stops: [] };
    setPlan((current) => ({ ...current, days: [...(current.days.length ? current.days : []), nextDay] }));
    setActiveDayId(nextDay.id);
  };

  return (
    <main id="main-content" className="page-wrap planner-page page-transition">
      <header className="page-heading planner-heading">
        <p className="eyebrow">{t(locale, "nav.planner")}</p>
        <h1 className="display-heading">{t(locale, "planner.title")}</h1>
        <p>{t(locale, "planner.intro")}</p>
      </header>

      <div className="planner-topline">
        <p className="planner-source-note">{t(locale, "planner.sourceNote")}</p>
        {selectedIds.length ? (
          <button className="button button--dark" onClick={onImport}>
            {t(locale, "saved.import")} · {selectedIds.length} <Icon name="arrow-right" size={18} />
          </button>
        ) : null}
      </div>

      <div className="planner-days" role="tablist" aria-label={t(locale, "planner.title")}>
        {days.map((day, index) => (
          <button key={day.id} role="tab" aria-selected={activeDay.id === day.id} onClick={() => setActiveDayId(day.id)}>
            {t(locale, "planner.day", { number: index + 1 })}<span>{day.stops.length}</span>
          </button>
        ))}
        <button className="planner-add-day" onClick={addDay}><Icon name="plus" size={17} /> {t(locale, "planner.addDay")}</button>
      </div>

      <div className="planner-day-heading">
        <label className="field-label planner-date">
          <span>{t(locale, "planner.date")}</span>
          <input type="date" value={activeDay.date} onChange={(event) => updateDay(activeDay.id, { date: event.target.value })} />
        </label>
        <label className="field-label planner-note">
          <span>{t(locale, "planner.dayNote")}</span>
          <textarea rows={2} value={activeDay.note} onChange={(event) => updateDay(activeDay.id, { note: event.target.value })} placeholder={t(locale, "planner.dayNote")} />
        </label>
      </div>

      {activeDay.stops.length ? (
        <ol className="planner-stops">
          {activeDay.stops.map((stop, index) => {
            const place = placeById.get(stop.placeId);
            if (!place) return null;
            const localized = placeInLocale(place, locale);
            const region = regionById.get(place.region);
            return (
              <li className="planner-stop" key={stop.placeId}>
                <span className="planner-stop__order">{String(index + 1).padStart(2, "0")}</span>
                <div className="planner-stop__main">
                  <div className="planner-stop__heading">
                    <div>
                      <p className="eyebrow">{regionName(region, locale)}</p>
                      <button className="planner-stop__title" onClick={() => onOpenPlace(place.id)}>{localized.name}</button>
                    </div>
                    <div className="planner-stop__controls">
                      <button className="icon-action" onClick={() => reorderStop(activeDay.id, index, -1)} disabled={index === 0} aria-label={t(locale, "planner.up")}><Icon name="move-up" size={18} /></button>
                      <button className="icon-action" onClick={() => reorderStop(activeDay.id, index, 1)} disabled={index === activeDay.stops.length - 1} aria-label={t(locale, "planner.down")}><Icon name="move-down" size={18} /></button>
                    </div>
                  </div>
                  <div className="planner-stop__fields">
                    <label className="field-label">
                      <span>{t(locale, "planner.stopNote")}</span>
                      <input value={stop.note} onChange={(event) => updateStop(activeDay.id, stop.placeId, { note: event.target.value })} placeholder={t(locale, "planner.stopNote")} />
                    </label>
                    <label className="field-label">
                      <span>{t(locale, "planner.estimate")}</span>
                      <input type="number" min="0" step="1000" inputMode="numeric" value={stop.estimate} onChange={(event) => updateStop(activeDay.id, stop.placeId, { estimate: event.target.value })} placeholder="" />
                    </label>
                    <label className="field-label">
                      <span>{t(locale, "planner.move")}</span>
                      <select value={activeDay.id} onChange={(event) => moveStop(activeDay.id, event.target.value, stop.placeId)}>
                        {days.map((day, dayIndex) => <option key={day.id} value={day.id}>{t(locale, "planner.day", { number: dayIndex + 1 })}</option>)}
                      </select>
                    </label>
                  </div>
                  <button className="text-action planner-stop__remove" onClick={() => removeStop(activeDay.id, stop.placeId)}><Icon name="trash" size={16} /> {t(locale, "planner.remove")}</button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="empty-state empty-state--lined">
          <p>{t(locale, "planner.empty")}</p>
        </div>
      )}

      <div className="planner-total">
        <span>{t(locale, "planner.total")}</span>
        <strong>{formattedTotal}</strong>
      </div>
    </main>
  );
}