import { placeById } from "./data";

export type PlanStop = {
  placeId: string;
  note: string;
  estimate: string;
};

export type PlanDay = {
  id: string;
  date: string;
  note: string;
  stops: PlanStop[];
};

export type TripPlan = {
  days: PlanDay[];
};

export type ImportResult = {
  plan: TripPlan;
  added: number;
  existing: number;
};

export const emptyPlan: TripPlan = {
  days: [{ id: "day-1", date: "", note: "", stops: [] }],
};

export function importPlaces(plan: TripPlan, placeIds: string[]): ImportResult {
  const days = plan.days.length ? plan.days : [{ id: "day-1", date: "", note: "", stops: [] }];
  const existingIds = new Set(days.flatMap((day) => day.stops.map((stop) => stop.placeId)));
  const uniqueIds = [...new Set(placeIds)].filter((id) => placeById.has(id));
  const additions = uniqueIds.filter((id) => !existingIds.has(id));
  const alreadyPlanned = uniqueIds.length - additions.length;
  if (!additions.length) return { plan: { ...plan, days }, added: 0, existing: alreadyPlanned };

  const nextDays = days.map((day, index) => index === 0
    ? { ...day, stops: [...day.stops, ...additions.map((placeId) => ({ placeId, note: "", estimate: "" }))] }
    : day);

  return { plan: { days: nextDays }, added: additions.length, existing: alreadyPlanned };
}

export function totalEstimate(plan: TripPlan): number {
  return plan.days.reduce((sum, day) => sum + day.stops.reduce((daySum, stop) => {
    const estimate = Number(stop.estimate);
    return daySum + (Number.isFinite(estimate) && estimate > 0 ? estimate : 0);
  }, 0), 0);
}
