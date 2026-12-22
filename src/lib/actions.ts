"use client";
import { addPlaces, newTrip, type Trip } from "./planner";
import { removeSel, tripsApi } from "./store";

export interface ImportReport { added: number; skipped: number; failed: string[]; tripId: string }
/** Đưa các địa danh đã chọn vào chuyến đi (mới hoặc có sẵn). Chỉ gỡ khỏi danh sách chọn những điểm đã nhập thành công hoặc đã có sẵn trong chuyến; điểm lỗi được giữ lại. */
export function importSelection(target: string, ids: string[], name: string): ImportReport {
  const st = tripsApi.get();
  let base: Trip | undefined = target === "new" ? undefined : st.trips.find((t) => t.id === target);
  const isNew = !base;
  if (!base) base = newTrip({ name });
  const res = addPlaces(base, ids);
  tripsApi.set((s) => ({
    activeId: res.trip.id,
    trips: isNew ? [...s.trips, { ...res.trip, updatedAt: Date.now() }] : s.trips.map((t) => (t.id === res.trip.id ? { ...res.trip, updatedAt: Date.now() } : t)),
  }));
  removeSel([...res.added, ...res.skipped]);
  return { added: res.added.length, skipped: res.skipped.length, failed: res.missing, tripId: res.trip.id };
}
