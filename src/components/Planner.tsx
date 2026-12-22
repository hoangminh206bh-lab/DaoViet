"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PLACES, PLACE_MAP, mapsDirectionsUrl, placeHref } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { PACE, autoPlan, costSummary, dayWarnings, itemsOfDay, legsOfDay, moveToDay, setDays, shift, useTrips, vnd, type Costs, type Msg, type Pace, type Trip } from "@/lib/planner";
import { INTERESTS, REGIONS, REGION_MAP } from "@/lib/regions";
import { useQueue } from "@/lib/store";
import type { RegionId } from "@/lib/types";
import MapLazy from "./MapLazy";
import { Icon, Photo, toast } from "./ui";

function Stepper({ value, min, max, onChange, label }: { value: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center border border-line" role="group" aria-label={label}>
      <button type="button" className="iconbtn" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="−">
        <span className="text-[20px]">−</span>
      </button>
      <span className="min-w-10 text-center text-[16px] font-medium" aria-live="polite">{value}</span>
      <button type="button" className="iconbtn" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="+">
        <Icon n="plus" size={18} />
      </button>
    </div>
  );
}

function Day({ trip, day, update }: { trip: Trip; day: number; update: (fn: (t: Trip) => Trip) => void }) {
  const { t } = useT();
  const [map, setMap] = useState(false);
  const items = itemsOfDay(trip, day);
  const places = items.map((i) => PLACE_MAP[i.placeId]).filter(Boolean);
  const legs = legsOfDay(trip, day);
  const warns = day > 0 ? dayWarnings(trip, day) : [];
  const regs = [...new Set(places.map((p) => REGION_MAP[p.region].name))];
  const key = String(day);

  if (day === 0 && items.length === 0) return null;
  return (
    <section className="border border-ink bg-[#faf6ee]" aria-labelledby={`day-${day}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line px-4 py-3">
        <h3 id={`day-${day}`} className="display text-[24px]">
          {day === 0 ? t("Chưa xếp ngày") : t("Ngày {n}", { n: day })}
          {regs.length > 0 && <span className="ml-2 font-sans text-[13px] text-muted">{regs.join(" · ")}</span>}
        </h3>
        <span className="text-[13px] text-muted">{t("{n} địa danh", { n: items.length })}</span>
      </div>

      {warns.length > 0 && (
        <ul className="space-y-1 border-b border-line bg-[#f6e6d8] px-4 py-2.5 text-[13.5px]">
          {warns.map((w, k) => (
            <li key={k} className="flex gap-2">
              <Icon n="info" size={16} className="mt-0.5 shrink-0 text-seal" />
              <span>{t(w.text, w.params)}</span>
            </li>
          ))}
        </ul>
      )}

      {items.length === 0 ? (
        <p className="px-4 py-5 text-[14px] text-muted">{t("Chưa có địa danh nào trong ngày này. Dùng danh sách “Chuyển tới” ở địa danh khác hoặc thêm địa danh mới.")}</p>
      ) : (
        <ol>
          {items.map((it, k) => {
            const p = PLACE_MAP[it.placeId];
            if (!p) return null;
            const leg = legs[k];
            return (
              <li key={it.placeId} className="border-b border-line last:border-b-0">
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="display w-6 text-[22px] text-rg">{day === 0 ? "·" : k + 1}</span>
                  <Link href={placeHref(p.id, "lich-trinh")} className="flex min-w-[180px] flex-1 items-center gap-3 no-underline">
                    <Photo img={p.img} className="h-12 w-[68px] shrink-0" emptyLabel="" />
                    <span className="min-w-0">
                      <span className="block truncate text-[16px] hover:underline">{p.name}</span>
                      <span className="block text-[12.5px] text-muted">{REGION_MAP[p.region].name}</span>
                    </span>
                  </Link>
                  <div className="flex flex-wrap items-center gap-1">
                    <button type="button" className={`iconbtn !border-line ${it.pinned ? "!bg-ink !text-paper" : ""}`} aria-pressed={it.pinned} disabled={day === 0} title={t("Ghim: giữ điểm này ở ngày hiện tại khi sắp xếp lại")} aria-label={t("Ghim {name}", { name: p.name })} onClick={() => update((tr) => ({ ...tr, items: tr.items.map((x) => (x.placeId === p.id ? { ...x, pinned: !x.pinned } : x)) }))}>
                      <Icon n="pin" size={18} />
                    </button>
                    <button type="button" className="iconbtn" disabled={k === 0} aria-label={t("Đưa lên trên")} onClick={() => update((tr) => shift(tr, p.id, -1))}>
                      <Icon n="up" size={18} />
                    </button>
                    <button type="button" className="iconbtn" disabled={k === items.length - 1} aria-label={t("Đưa xuống dưới")} onClick={() => update((tr) => shift(tr, p.id, 1))}>
                      <Icon n="down" size={18} />
                    </button>
                    <label className="text-[13px]">
                      <span className="sr-only">{t("Chuyển tới")}</span>
                      <select value={day} onChange={(e) => update((tr) => { const m = moveToDay(tr, p.id, +e.target.value); return { ...m, items: m.items.map((x) => (x.placeId === p.id ? { ...x, pinned: false } : x)) }; })} className="field !min-h-11 !w-auto !py-0 !text-[14px]" aria-label={t("Chuyển {name} tới ngày", { name: p.name })}>
                        <option value={0}>{t("Chưa xếp ngày")}</option>
                        {Array.from({ length: trip.days }, (_, d) => (
                          <option key={d + 1} value={d + 1}>
                            {t("Ngày {n}", { n: d + 1 })}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button type="button" className="iconbtn" aria-label={t("Xóa {name} khỏi chuyến đi", { name: p.name })} onClick={() => update((tr) => ({ ...tr, items: tr.items.filter((x) => x.placeId !== p.id) }))}>
                      <Icon n="trash" size={18} />
                    </button>
                  </div>
                </div>
                {day > 0 && leg && (
                  <p className="border-t border-dashed border-line bg-paper2/60 px-4 py-1.5 pl-[52px] text-[12.5px] text-muted">
                    ↓ {leg.km === null ? t("Chưa tính được khoảng cách (thiếu tọa độ đã xác minh)") : t("Khoảng {km} km đường chim bay tới {name}. Quãng đường thực tế dài hơn, hãy mở Google Maps để xem.", { km: leg.km < 1 ? "<1" : Math.round(leg.km), name: PLACE_MAP[leg.to].name })}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {day > 0 && (
        <div className="space-y-3 border-t border-line px-4 py-3">
          <label className="block text-[13px] text-muted">
            {t("Ghi chú cho ngày {n}", { n: day })}
            <textarea value={trip.notes[key] ?? ""} onChange={(e) => update((tr) => ({ ...tr, notes: { ...tr.notes, [key]: e.target.value } }))} rows={2} className="field mt-1 !text-[15px]" placeholder={t("Giờ xuất phát, nơi ăn trưa, việc cần đặt trước…")} />
          </label>
          <div className="flex flex-wrap gap-2">
            {places.length > 0 && (
              <a className="btn btn-ghost btn-sm" href={mapsDirectionsUrl(places)} target="_blank" rel="noreferrer">
                <Icon n="route" size={16} /> {t("Mở tuyến ngày này trên Google Maps")} <Icon n="ext" size={13} />
              </a>
            )}
            {places.length > 0 && (
              <button type="button" className="btn btn-ghost btn-sm" aria-expanded={map} onClick={() => setMap((v) => !v)}>
                <Icon n="map" size={16} /> {map ? t("Ẩn bản đồ") : t("Xem bản đồ ngày")}
              </button>
            )}
          </div>
          {places.length > 11 && <p className="text-[12px] text-muted">{t("Google Maps nhận tối đa khoảng 10 điểm dừng; chỉ 11 điểm đầu được đưa vào tuyến.")}</p>}
          {map && (
            <div className="h-[300px] border border-line">
              <MapLazy places={places} fitKey={items.map((i) => i.placeId).join()} className="h-full" center={REGION_MAP[places[0].region].center} zoom={11} label={t("Bản đồ ngày {n}", { n: day })} />
            </div>
          )}
        </div>
      )}
    </section>
  );
}

export default function Planner() {
  const { t } = useT();
  const T = useTrips();
  const q = useQueue();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [add, setAdd] = useState("");
  const trip = T.active;

  const update = (fn: (t: Trip) => Trip) => trip && T.update(trip.id, fn);
  const cost = useMemo(() => (trip ? costSummary(trip) : null), [trip]);
  const addable = useMemo(() => (trip ? PLACES.filter((p) => !trip.items.some((i) => i.placeId === p.id)) : []), [trip]);

  if (!trip || !cost)
    return (
      <div className="wrap pt-10">
        <p className="eyebrow mb-2">{t("Lập kế hoạch")}</p>
        <h1 className="display text-[40px] md:text-[60px]">{t("Lịch trình")}</h1>
        <div className="mt-8 max-w-2xl border border-dashed border-line p-8">
          <p className="display text-[26px]">{t("Chưa có chuyến đi nào")}</p>
          <p className="mt-2 text-[15px] text-muted">
            {q.list.length > 0 ? t("Bạn đang chọn {n} địa danh. Tạo chuyến đi để đưa tất cả vào cùng lúc.", { n: q.list.length }) : t("Hãy chọn địa danh bằng dấu + khi khám phá, hoặc tạo một chuyến đi trống rồi thêm sau.")}
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => {
                const ps = q.list.map((id) => PLACE_MAP[id]).filter(Boolean);
                const regions = [...new Set(ps.map((p) => p.region))] as RegionId[];
                const id = T.create({ regions, days: Math.max(2, Math.ceil(ps.length / 3)), name: regions.length ? t("Chuyến đi {r}", { r: regions.map((r) => REGION_MAP[r].name).join(" – ") }) : t("Chuyến đi mới") });
                if (ps.length) {
                  T.addPlaces(id, q.list);
                  q.clear();
                }
              }}
            >
              <Icon n="plus" size={18} /> {q.list.length > 0 ? t("Tạo chuyến đi từ {n} địa danh đã chọn", { n: q.list.length }) : t("Tạo chuyến đi mới")}
            </button>
            <Link href="/" className="btn btn-ghost">{t("Đi khám phá")}</Link>
          </div>
        </div>
      </div>
    );

  const unscheduled = itemsOfDay(trip, 0).length;
  const setCost = (k: keyof Costs, v: string) => update((tr) => ({ ...tr, costs: { ...tr.costs, [k]: Math.max(0, parseInt(v.replace(/\D/g, "") || "0", 10)) } }));
  const run = (fill: boolean) => {
    const r = autoPlan(trip, fill);
    update((tr) => ({ ...tr, items: r.items }));
    setMsgs(r.msgs.length ? r.msgs : [{ text: "Đã sắp xếp lại lịch trình. Các điểm đã ghim được giữ nguyên." }]);
  };

  return (
    <div className="wrap pt-10">
      <p className="eyebrow mb-2">{t("Lập kế hoạch")}</p>
      <h1 className="display text-[40px] md:text-[60px]">{t("Lịch trình")}</h1>

      {/* chuyến đi đã lưu */}
      <div className="mt-6 flex flex-wrap items-end gap-3 border-y border-line py-4">
        <label className="min-w-[220px] flex-1 text-[13px] text-muted">
          {t("Chuyến đi đang mở")}
          <select value={trip.id} onChange={(e) => T.setActive(e.target.value)} className="field mt-1 !text-[16px] text-ink">
            {T.trips.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name} · {t("{n} địa danh", { n: x.items.length })}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn-ghost" onClick={() => T.create({ name: t("Chuyến đi mới") })}>
          <Icon n="plus" size={18} /> {t("Chuyến mới")}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => T.duplicate(trip.id)}>{t("Nhân bản")}</button>
        <button type="button" className="btn btn-ghost" onClick={() => window.confirm(t("Xóa chuyến đi “{name}”? Không thể hoàn tác.", { name: trip.name })) && T.remove(trip.id)}>
          <Icon n="trash" size={18} /> {t("Xóa")}
        </button>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[360px_minmax(0,1fr)]">
        {/* ---- thông tin chuyến đi ---- */}
        <aside className="space-y-6 lg:sticky lg:top-[72px] lg:max-h-[calc(100svh-90px)] lg:self-start lg:overflow-y-auto lg:pr-2">
          <div>
            <h2 className="mb-2 text-[15px] font-semibold">{t("Thông tin chuyến đi")}</h2>
            <label className="block text-[13px] text-muted">
              {t("Tên chuyến đi")}
              <input className="field mt-1 !text-[16px] text-ink" value={trip.name} maxLength={80} onChange={(e) => update((tr) => ({ ...tr, name: e.target.value }))} />
            </label>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-muted">{t("Vùng đất muốn đến")}</p>
            <ul className="flex flex-wrap gap-2">
              {REGIONS.map((r) => (
                <li key={r.id}>
                  <button type="button" className="chip" aria-pressed={trip.regions.includes(r.id)} onClick={() => update((tr) => ({ ...tr, regions: tr.regions.includes(r.id) ? tr.regions.filter((x) => x !== r.id) : [...tr.regions, r.id] }))}>
                    {r.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="mb-1.5 text-[13px] text-muted">{t("Số ngày")}</p>
              <Stepper value={trip.days} min={1} max={14} label={t("Số ngày")} onChange={(n) => update((tr) => setDays(tr, n))} />
            </div>
            <div>
              <p className="mb-1.5 text-[13px] text-muted">{t("Số người")}</p>
              <Stepper value={trip.people} min={1} max={30} label={t("Số người")} onChange={(n) => update((tr) => ({ ...tr, people: n }))} />
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-muted">{t("Nhịp độ")}</p>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("Nhịp độ")}>
              {(Object.keys(PACE) as Pace[]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={trip.pace === k} className="chip !h-auto flex-col !items-start !py-2" aria-pressed={trip.pace === k} onClick={() => update((tr) => ({ ...tr, pace: k }))}>
                  <span>{t(PACE[k].label)}</span>
                  <span className="text-[11.5px] opacity-75">{t("{n} điểm/ngày", { n: PACE[k].per })}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-muted">{t("Sở thích (không bắt buộc)")}</p>
            <ul className="flex flex-wrap gap-2">
              {INTERESTS.map((i) => (
                <li key={i.id}>
                  <button type="button" className="chip !min-h-9 !text-[13px]" aria-pressed={trip.interests.includes(i.id)} onClick={() => update((tr) => ({ ...tr, interests: tr.interests.includes(i.id) ? tr.interests.filter((x) => x !== i.id) : [...tr.interests, i.id] }))}>
                    {t(i.name)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-line pt-5">
            <button type="button" className="btn w-full" onClick={() => run(false)} disabled={trip.items.length === 0}>
              <Icon n="route" size={18} /> {t("Sắp xếp các điểm đã chọn thành lịch trình")}
            </button>
            <button type="button" className="btn btn-ghost w-full" onClick={() => run(true)}>
              {t("Gợi ý thêm điểm theo vùng và sở thích")}
            </button>
            <p className="text-[12px] text-muted">{t("Điểm đã ghim luôn giữ nguyên ngày. Mỗi ngày chỉ gồm một vùng; đổi vùng sẽ có cảnh báo. Chỉnh thông tin chuyến đi không làm mất lịch trình đã xếp.")}</p>
          </div>

          {q.list.length > 0 && (
            <div className="border border-ink p-4">
              <p className="text-[15px] font-medium">{t("Bạn đang chọn {n} địa danh chưa đưa vào chuyến đi", { n: q.list.length })}</p>
              <button
                type="button"
                className="btn btn-sm mt-3 w-full"
                onClick={() => {
                  const n = T.addPlaces(trip.id, q.list);
                  q.clear();
                  toast(t("Đã đưa {n} địa danh vào “{name}”. Bạn có thể xếp ngày sau.", { n, name: trip.name }));
                }}
              >
                {t("Đưa vào chuyến đi này")}
              </button>
            </div>
          )}
        </aside>

        {/* ---- lịch trình ---- */}
        <div className="min-w-0 space-y-6">
          {msgs.length > 0 && (
            <div role="status" className="border border-ink bg-rgt p-4 text-[14px]">
              <div className="flex items-start justify-between gap-3">
                <ul className="space-y-1.5">
                  {msgs.map((m, k) => (
                    <li key={k}>{t(m.text, m.params)}</li>
                  ))}
                </ul>
                <button type="button" className="iconbtn !h-9 !w-9" onClick={() => setMsgs([])} aria-label={t("Đóng")}>
                  <Icon n="close" size={16} />
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-end gap-3">
            <label className="min-w-[220px] flex-1 text-[13px] text-muted">
              {t("Thêm địa danh vào chuyến đi")}
              <select
                value={add}
                onChange={(e) => {
                  const id = e.target.value;
                  setAdd("");
                  if (id) T.addPlaces(trip.id, [id]);
                }}
                className="field mt-1 !text-[16px] text-ink"
              >
                <option value="">{t("Chọn địa danh…")}</option>
                {REGIONS.map((r) => (
                  <optgroup key={r.id} label={r.name}>
                    {addable.filter((p) => p.region === r.id).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </label>
            {trip.items.length > 0 && (
              <button type="button" className="btn btn-ghost" onClick={() => window.confirm(t("Bỏ toàn bộ địa danh khỏi chuyến đi này?")) && update((tr) => ({ ...tr, items: [] }))}>
                {t("Bỏ hết địa danh")}
              </button>
            )}
          </div>

          {trip.items.length === 0 && (
            <p className="border border-dashed border-line p-6 text-[15px] text-muted">{t("Chuyến đi chưa có địa danh. Thêm từ danh sách trên, hoặc chọn bằng dấu + khi khám phá rồi đưa vào đây.")}</p>
          )}

          {unscheduled > 0 && <Day trip={trip} day={0} update={update} />}
          {Array.from({ length: trip.days }, (_, d) => (
            <Day key={d + 1} trip={trip} day={d + 1} update={update} />
          ))}
          {Object.keys(trip.notes).some((k) => +k > trip.days && trip.notes[k]) && (
            <p className="text-[13px] text-muted">{t("Ghi chú của các ngày đã bỏ vẫn được giữ và sẽ hiện lại nếu bạn tăng số ngày.")}</p>
          )}

          {/* ---- chi phí ---- */}
          <section className="border border-ink p-5" aria-labelledby="h-cost">
            <h2 id="h-cost" className="display text-[28px]">{t("Dự toán chi phí")}</h2>
            <p className="mt-1 text-[13px] text-muted">{t("Dạo Việt không tự điền giá. Hãy nhập mức bạn dự kiến (đồng); tổng sẽ tự tính theo số ngày, số đêm và số người.")}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                { k: "lodgingNight" as const, l: "Lưu trú: giá mỗi phòng mỗi đêm" },
                { k: "foodDay" as const, l: "Ăn uống: mỗi người mỗi ngày" },
                { k: "transport" as const, l: "Di chuyển: tổng cả chuyến" },
                { k: "tickets" as const, l: "Vé và trải nghiệm: mỗi người" },
                { k: "other" as const, l: "Khoản khác: tổng cả chuyến" },
              ].map((f) => (
                <label key={f.k} className="block text-[13px] text-muted">
                  {t(f.l)}
                  <input inputMode="numeric" className="field mt-1 !text-[16px] text-ink" value={trip.costs[f.k] ? trip.costs[f.k].toLocaleString("vi-VN") : ""} placeholder="0" onChange={(e) => setCost(f.k, e.target.value)} />
                </label>
              ))}
              <div className="text-[13px] text-muted">
                {t("Số phòng")}
                <div className="mt-1">
                  <Stepper value={trip.costs.rooms} min={1} max={20} label={t("Số phòng")} onChange={(n) => update((tr) => ({ ...tr, costs: { ...tr.costs, rooms: n } }))} />
                </div>
              </div>
            </div>
            <table className="mt-5 w-full text-left text-[14.5px]">
              <thead className="text-[12.5px] text-muted">
                <tr>
                  <th className="py-1 font-normal">{t("Hạng mục")}</th>
                  <th className="hidden py-1 font-normal sm:table-cell">{t("Cách tính")}</th>
                  <th className="py-1 text-right font-normal">{t("Thành tiền")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line border-y border-line">
                {cost.rows.map((r) => (
                  <tr key={r.key}>
                    <td className="py-2">{t(r.label)}</td>
                    <td className="hidden py-2 text-muted sm:table-cell">{t(r.note, r.params)}</td>
                    <td className="py-2 text-right">{vnd(r.amount)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th className="pt-3 font-semibold" colSpan={2}>{t("Tổng dự toán")}</th>
                  <td className="display pt-3 text-right text-[24px]">{vnd(cost.total)}</td>
                </tr>
                <tr>
                  <td className="text-[13px] text-muted" colSpan={2}>{t("Bình quân mỗi người ({n} người)", { n: trip.people })}</td>
                  <td className="text-right text-[14px]">{vnd(cost.perPerson)}</td>
                </tr>
              </tfoot>
            </table>
          </section>
          <p className="text-[12px] text-muted">{t("Chuyến đi được lưu trên thiết bị này (trình duyệt), không cần tài khoản. Xóa dữ liệu trình duyệt sẽ làm mất chuyến đi.")}</p>
        </div>
      </div>
    </div>
  );
}
