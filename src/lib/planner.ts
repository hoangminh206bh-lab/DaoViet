import { PLACES, placeById, regionById, type Place } from "./data";
import { crowKm } from "./geo";
import type { Trip, TripItem, Slot } from "./store";

export const SLOTS: { id: Slot; name: string; from: string }[] = [
  { id: "sang", name: "Sáng", from: "08:00" }, { id: "trua", name: "Trưa", from: "11:30" }, { id: "chieu", name: "Chiều", from: "14:00" }, { id: "toi", name: "Tối", from: "18:30" },
];
const CAP = { relaxed: 3, balanced: 4, packed: 5 } as const;
export const isNight = (p: Place) => p.i.includes("ve-dem");
export const minsOf = (it: TripItem) => it.mins ?? Math.round((it.placeId ? placeById[it.placeId]?.h ?? 1.5 : 1) * 60);
const fmt = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Sắp xếp theo láng giềng gần nhất (đường chim bay). Điểm không có tọa độ để cuối. */
function order(ps: Place[]) {
  const withC = ps.filter((p) => p.c), no = ps.filter((p) => !p.c);
  if (!withC.length) return no;
  const out = [withC.shift()!];
  while (withC.length) { const last = out[out.length - 1]; let bi = 0, bd = Infinity; withC.forEach((p, i) => { const d = crowKm(last.c!, p.c!); if (d < bd) { bd = d; bi = i; } }); out.push(withC.splice(bi, 1)[0]); }
  return [...out, ...no];
}
/** Tính giờ dự kiến cho một ngày (có nghỉ trưa 60 phút giữa 11:30–13:30). */
export function schedule(items: TripItem[]) {
  let cur = 8 * 60; const out: { it: TripItem; start: string; end: string }[] = [];
  for (const it of items) {
    const night = it.slot === "toi"; if (night && cur < 18 * 60 + 30) cur = 18 * 60 + 30;
    if (!night && cur >= 11 * 60 + 30 && cur < 13 * 60) cur = 13 * 60;
    const m = minsOf(it); out.push({ it, start: fmt(cur), end: fmt(cur + m) }); cur += m + 20;
  }
  return out;
}
export const dayItems = (t: Trip, d: number) => t.items.filter((i) => i.day === d).sort((a, b) => SLOTS.findIndex((s) => s.id === a.slot) - SLOTS.findIndex((s) => s.id === b.slot) || t.items.indexOf(a) - t.items.indexOf(b));

/** Tạo gợi ý lịch trình. Giữ nguyên các điểm đã ghim; chỉ sắp lại các điểm chưa ghim. Không xóa điểm nào. */
export function generate(t: Trip): { items: TripItem[]; warnings: string[] } {
  const warnings: string[] = [];
  const days = Math.max(1, t.days); const cap = CAP[t.pace];
  const pinned = t.items.filter((i) => i.pinned && i.day !== null && i.day <= days).map((i) => ({ ...i }));
  const pinnedUids = new Set(pinned.map((i) => i.uid)); const free = t.items.filter((i) => !pinnedUids.has(i.uid));
  const custom = free.filter((i) => !i.placeId);
  const byRegion = new Map<string, Place[]>();
  for (const i of free) if (i.placeId) { const p = placeById[i.placeId]; if (!p) continue; byRegion.set(p.r, [...(byRegion.get(p.r) || []), p]); }
  const load = Array.from({ length: days }, (_, d) => pinned.filter((i) => i.day === d + 1).length);
  const dayRegion: (string | null)[] = Array(days).fill(null);
  for (const i of pinned) if (i.placeId && placeById[i.placeId]) dayRegion[(i.day as number) - 1] = placeById[i.placeId].r;
  const assigned: TripItem[] = []; const waiting: TripItem[] = [];
  const mk = (id: string): TripItem => free.find((i) => i.placeId === id)!;
  const regionOrder = [...byRegion.keys()].sort((a, b) => (t.regions.indexOf(a) + 99) % 99 - (t.regions.indexOf(b) + 99) % 99);
  let d = 0;
  for (const rid of regionOrder) {
    const list = order(byRegion.get(rid)!);
    for (const p of list) {
      // tìm ngày còn chỗ, ưu tiên ngày cùng vùng, rồi ngày trống chưa gán vùng
      let target = -1;
      for (let k = 0; k < days; k++) { const dd = (d + k) % days; if (load[dd] < cap && (dayRegion[dd] === rid || dayRegion[dd] === null)) { target = dd; break; } }
      if (target < 0 && regionOrder.length > days) for (let k = 0; k < days; k++) if (load[k] < cap) { target = k; break; }
      if (target < 0) { waiting.push(mk(p.id)); continue; }
      if (dayRegion[target] === null) dayRegion[target] = rid;
      load[target]++; d = target; assigned.push({ ...mk(p.id), day: target + 1 });
    }
    d = Math.min(days - 1, d + 1);
  }
  // sắp xếp từng ngày: tối cho điểm về đêm, còn lại theo láng giềng gần nhất, sáng → chiều
  const result: TripItem[] = [...pinned];
  for (let k = 1; k <= days; k++) {
    const mine = assigned.filter((i) => i.day === k); if (!mine.length) continue;
    const night = mine.filter((i) => isNight(placeById[i.placeId!])).slice(0, 1); const rest = mine.filter((i) => !night.includes(i));
    const ordered = order(rest.map((i) => placeById[i.placeId!])).map((p) => rest.find((i) => i.placeId === p.id)!);
    let cur = 8 * 60;
    for (const it of ordered) { if (cur >= 11 * 60 + 30 && cur < 13 * 60) cur = 13 * 60; const slot: Slot = cur < 11 * 60 + 30 ? "sang" : cur < 18 * 60 ? "chieu" : "toi"; result.push({ ...it, slot }); cur += minsOf(it) + 20; }
    for (const it of night) result.push({ ...it, slot: "toi" });
  }
  for (const i of [...waiting, ...custom]) result.push({ ...i, day: i.placeId ? null : i.day });
  if (waiting.length) warnings.push(`${waiting.length} địa danh chưa xếp được vào ${days} ngày với nhịp "${t.pace === "relaxed" ? "thong thả" : t.pace === "balanced" ? "vừa phải" : "dày"}" và đang nằm ở khu vực chờ.`);
  warnings.push(...checkTrip({ ...t, items: result }));
  return { items: result, warnings: [...new Set(warnings)] };
}
/** Cảnh báo thực tế cho lịch hiện tại. */
export function checkTrip(t: Trip): string[] {
  const w: string[] = [];
  for (let d = 1; d <= t.days; d++) {
    const its = dayItems(t, d); const ps = its.map((i) => (i.placeId ? placeById[i.placeId] : null)).filter(Boolean) as Place[];
    const regs = [...new Set(ps.map((p) => p.r))];
    if (regs.length > 1) {
      let far = 0; for (let i = 1; i < ps.length; i++) if (ps[i].c && ps[i - 1].c && ps[i].r !== ps[i - 1].r) far = Math.max(far, crowKm(ps[i].c!, ps[i - 1].c!));
      w.push(`Ngày ${d} gồm nhiều vùng (${regs.map((r) => regionById[r].n).join(", ")})${far ? `, cách nhau khoảng ${Math.round(far)} km đường chim bay` : ""}. Đường đi thực tế thường dài hơn; hãy dự trù thời gian di chuyển.`);
    } else {
      let far = 0; for (let i = 1; i < ps.length; i++) if (ps[i].c && ps[i - 1].c) far = Math.max(far, crowKm(ps[i].c!, ps[i - 1].c!));
      if (far > 60) w.push(`Ngày ${d}: có hai điểm cách nhau khoảng ${Math.round(far)} km đường chim bay trong cùng vùng.`);
    }
    const mins = its.reduce((a, i) => a + minsOf(i), 0);
    if (mins > 9 * 60) w.push(`Ngày ${d} dự kiến ${Math.round(mins / 60)} giờ tham quan, khá dày.`);
    if (its.some((i) => i.placeId && !placeById[i.placeId]?.c)) w.push(`Ngày ${d} có địa danh chưa có tọa độ xác minh nên không tính được khoảng cách.`);
  }
  return w;
}
export const LEVEL_EST: Record<number, { lodging: number; food: number; local: number; fun: number }> = {
  1: { lodging: 250000, food: 200000, local: 100000, fun: 50000 }, 2: { lodging: 450000, food: 350000, local: 200000, fun: 100000 },
  3: { lodging: 900000, food: 600000, local: 400000, fun: 250000 }, 4: { lodging: 2000000, food: 1000000, local: 800000, fun: 500000 },
};
export type CostRow = { key: string; label: string; value: number; kind: "input" | "estimate" | "none"; note?: string };
/** Dự toán: số người nhập là "thực tế", số còn lại là "ước tính biên tập". Chi phí di chuyển liên tỉnh và vé không tự ước tính. */
export function costs(t: Trip) {
  const e = LEVEL_EST[t.level] || LEVEL_EST[2]; const n = Math.max(1, t.people), nights = Math.max(0, t.days - 1);
  const c = t.costs; const rows: CostRow[] = [];
  const add = (key: string, label: string, input: number | null, est: number | null, note?: string) => rows.push(input !== null ? { key, label, value: input, kind: "input" } : est !== null ? { key, label, value: est, kind: "estimate", note } : { key, label, value: 0, kind: "none", note });
  add("transport", "Di chuyển", c.transport, null, "Chưa ước tính: phụ thuộc điểm xuất phát và phương tiện.");
  add("lodging", "Lưu trú", c.lodging, e.lodging * Math.ceil(n / 2) * nights, `Ước tính ${nights} đêm, 2 người/phòng.`);
  add("food", "Ăn uống", c.food, e.food * n * t.days, "Ước tính theo mức chi đã chọn.");
  const ticketSum = t.items.reduce((a, i) => a + (i.price || 0), 0); const noPrice = t.items.filter((i) => i.placeId && !i.price).length;
  add("tickets", "Vé tham quan", c.tickets ?? (ticketSum || null), null, noPrice ? `${noPrice} điểm chưa có giá vé được xác minh; chưa tính.` : undefined);
  add("fun", "Vui chơi", c.fun, e.fun * n * t.days, "Ước tính.");
  add("shopping", "Mua sắm", c.shopping, null, "Tự nhập nếu có.");
  add("misc", "Phát sinh", c.misc, Math.round((e.food * n * t.days + e.local * n * t.days) * 0.1), "Ước tính 10% chi ăn uống và đi lại nội vùng.");
  for (const x of c.custom) rows.push({ key: x.id, label: x.label, value: x.amount, kind: "input" });
  const total = rows.reduce((a, r) => a + r.value, 0);
  return { rows, total, perPerson: Math.round(total / n), diff: t.budget ? t.budget - total : null, hasEstimate: rows.some((r) => r.kind === "estimate") };
}
export function tripToText(t: Trip) {
  const lines = [t.name, t.startDate ? `Bắt đầu: ${t.startDate}` : "", `${t.days} ngày · ${t.people} người`, ""];
  for (let d = 1; d <= t.days; d++) {
    lines.push(`Ngày ${d}${t.dayNotes[d] ? " — " + t.dayNotes[d] : ""}`);
    for (const s of schedule(dayItems(t, d))) { const p = s.it.placeId ? placeById[s.it.placeId] : null; lines.push(`  ${s.start}–${s.end}  ${p ? p.n + " (" + regionById[p.r].n + ")" : s.it.title}${s.it.note ? " — " + s.it.note : ""}`); }
    lines.push("");
  }
  const w = t.items.filter((i) => i.day === null); if (w.length) lines.push("Chưa xếp: " + w.map((i) => (i.placeId ? placeById[i.placeId]?.n : i.title)).join(", "));
  lines.push("", "Lập bằng Dạo Việt — Đi chậm, nhìn kỹ.");
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}
export const allPlaceIds = PLACES.map((p) => p.id);
