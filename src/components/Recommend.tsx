"use client";
import { useMemo, useState } from "react";
import { PLACES } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { INTERESTS, INTEREST_MAP, REGIONS } from "@/lib/regions";
import { usePrefs, useQueue } from "@/lib/store";
import type { InterestId } from "@/lib/types";
import { Icon, PlaceCard, toast } from "./ui";

export default function Recommend() {
  const { t } = useT();
  const [prefs, setPrefs] = usePrefs();
  const q = useQueue();
  const [more, setMore] = useState(false);
  const picked = prefs.interests as InterestId[];

  const toggleI = (id: string) => setPrefs({ ...prefs, interests: prefs.interests.includes(id) ? prefs.interests.filter((x) => x !== id) : [...prefs.interests, id] });
  const toggleR = (id: string) => setPrefs({ ...prefs, regions: prefs.regions.includes(id) ? prefs.regions.filter((x) => x !== id) : [...prefs.regions, id] });

  const { full, partial } = useMemo(() => {
    if (!picked.length) return { full: [], partial: [] };
    const regs = prefs.regions.length ? prefs.regions : REGIONS.map((r) => r.id);
    const rows = PLACES.filter((p) => regs.includes(p.region))
      .map((p) => {
        const hit = picked.filter((i) => p.interests.includes(i));
        return { p, hit, miss: picked.filter((i) => !hit.includes(i)) };
      })
      .filter((x) => x.hit.length > 0)
      .sort((a, b) => b.hit.length - a.hit.length);
    return { full: rows.filter((x) => x.miss.length === 0), partial: rows.filter((x) => x.miss.length > 0) };
  }, [picked, prefs.regions]);

  const note = (hit: InterestId[], miss: InterestId[], reason: string | null) => (
    <div className="space-y-1.5">
      <p>
        <span className="text-muted">{t("Vì bạn chọn")}</span> <strong className="font-medium">{hit.map((i) => t(INTEREST_MAP[i].name)).join(", ")}</strong>
        {reason ? <span className="text-muted">: {t(reason)}</span> : null}
      </p>
      {miss.length > 0 && <p className="text-[13px] text-muted">{t("Chưa khớp")}: {miss.map((i) => t(INTEREST_MAP[i].name)).join(", ")}</p>}
    </div>
  );

  const addAll = () => {
    const ids = full.map((x) => x.p.id);
    q.add(ids);
    toast(t("Đã thêm {n} địa danh khớp toàn bộ vào danh sách chọn cho chuyến đi.", { n: ids.length }));
  };
  const visiblePartial = more ? partial : partial.slice(0, 6);

  return (
    <div className="wrap pt-10">
      <p className="eyebrow mb-2">{t("Cá nhân hóa")}</p>
      <h1 className="display text-[40px] md:text-[60px]">{t("Gợi ý cho bạn")}</h1>
      <p className="mt-2 max-w-xl text-[16px] text-muted">{t("Chọn một hay nhiều sở thích. Dạo Việt không tự chọn thay bạn; kết quả chỉ xuất hiện khi bạn đã chọn.")}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">{t("Bạn thích gì?")}</legend>
          <ul className="grid gap-2 sm:grid-cols-2">
            {INTERESTS.map((i) => (
              <li key={i.id}>
                <button type="button" className="chip !h-auto w-full !items-start !py-2.5" aria-pressed={prefs.interests.includes(i.id)} onClick={() => toggleI(i.id)}>
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center border border-current">{prefs.interests.includes(i.id) && <Icon n="check" size={14} />}</span>
                  <span>
                    <span className="block">{t(i.name)}</span>
                    <span className="block text-[12.5px] opacity-70">{t(i.hint)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </fieldset>
        <fieldset>
          <legend className="mb-2 text-[15px] font-semibold">{t("Ở vùng đất nào?")}</legend>
          <ul className="flex flex-wrap gap-2">
            <li>
              <button type="button" className="chip" aria-pressed={prefs.regions.length === 0} onClick={() => setPrefs({ ...prefs, regions: [] })}>
                {t("Tất cả vùng")}
              </button>
            </li>
            {REGIONS.map((r) => (
              <li key={r.id}>
                <button type="button" className="chip" aria-pressed={prefs.regions.includes(r.id)} onClick={() => toggleR(r.id)}>
                  {r.name}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] text-muted">{t("Lựa chọn được lưu trên thiết bị này, không mất khi chuyển trang hay tải lại.")}</p>
          {picked.length > 0 && (
            <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => setPrefs({ interests: [], regions: [] })}>
              {t("Xóa lựa chọn")}
            </button>
          )}
        </fieldset>
      </div>

      <div className="mt-12 border-t border-ink pt-8" aria-live="polite">
        {picked.length === 0 ? (
          <div className="border border-dashed border-line p-8 text-center">
            <p className="display text-[26px]">{t("Chọn ít nhất một sở thích để bắt đầu")}</p>
            <p className="mt-1 text-[15px] text-muted">{t("Sau đó bạn sẽ thấy nơi khớp toàn bộ và nơi khớp một phần.")}</p>
          </div>
        ) : (
          <>
            <section aria-labelledby="h-full">
              <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="h-full" className="display text-[30px] md:text-[38px]">
                    {picked.length > 1 ? t("Khớp toàn bộ sở thích") : t("Phù hợp với sở thích bạn chọn")} <span className="font-sans text-[16px] text-muted">{full.length}</span>
                  </h2>
                  {picked.length > 1 && <p className="text-[14px] text-muted">{t("Có đủ {n} sở thích bạn đã chọn.", { n: picked.length })}</p>}
                </div>
                {full.length > 0 && (
                  <button type="button" className="btn btn-ghost btn-sm" onClick={addAll}>
                    <Icon n="plus" size={16} /> {t("Thêm tất cả vào danh sách chọn")}
                  </button>
                )}
              </div>
              {full.length ? (
                <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {full.map((x) => (
                    <li key={x.p.id}>
                      <PlaceCard p={x.p} from="goi-y" note={note(x.hit, x.miss, x.p.reason)} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">{t("Chưa có địa danh nào khớp toàn bộ. Xem các địa danh khớp một phần bên dưới hoặc bớt một sở thích.")}</p>
              )}
            </section>

            {partial.length > 0 && (
              <section className="mt-16" aria-labelledby="h-part">
                <h2 id="h-part" className="display text-[30px] md:text-[38px]">
                  {t("Khớp một phần")} <span className="font-sans text-[16px] text-muted">{partial.length}</span>
                </h2>
                <p className="mb-5 text-[14px] text-muted">{t("Có ít nhất một nhưng chưa đủ mọi sở thích bạn chọn.")}</p>
                <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePartial.map((x) => (
                    <li key={x.p.id}>
                      <PlaceCard p={x.p} from="goi-y" note={note(x.hit, x.miss, x.p.reason)} />
                    </li>
                  ))}
                </ul>
                {partial.length > 6 && (
                  <button type="button" className="btn btn-ghost mt-8" onClick={() => setMore((v) => !v)} aria-expanded={more}>
                    {more ? t("Thu gọn") : t("Xem thêm {n} địa danh", { n: partial.length - 6 })}
                  </button>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
