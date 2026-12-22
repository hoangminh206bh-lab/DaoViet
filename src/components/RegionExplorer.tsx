"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { GROUPS, PLACES, PLACE_MAP, fold, groupName, haversineKm, hasCoords, mapsPlaceUrl, placeHref } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { INTERESTS, REGION_MAP } from "@/lib/regions";
import { useFavorites, useStored } from "@/lib/store";
import type { RegionId } from "@/lib/types";
import MapLazy from "./MapLazy";
import { FavButton, Icon, Photo, PlaceCard, QueueButton } from "./ui";

type RX = { q: string; group: string; interests: string[]; view: "list" | "map" };
const DEF: RX = { q: "", group: "", interests: [], view: "list" };

export default function RegionExplorer({ regionId }: { regionId: RegionId }) {
  const { t } = useT();
  const region = REGION_MAP[regionId];
  const [rx, setRx] = useStored<RX>(`dv.rx.${regionId}`, DEF);
  const fav = useFavorites();
  const [sel, setSel] = useState<string | null>(null);
  const [lm, setLm] = useState<string | null>(null);
  const [radius, setRadius] = useState(10);

  const rank = useMemo(() => {
    const r: Record<string, number> = {};
    region.chapters.forEach((c, ci) => c.ids.forEach((id, k) => (r[id] = ci * 100 + k)));
    return r;
  }, [region]);
  const base = useMemo(() => PLACES.filter((p) => p.region === regionId), [regionId]);
  const list = useMemo(() => {
    const f = fold(rx.q.trim());
    const out = base.filter((p) => (!rx.group || p.groups.includes(rx.group)) && (!rx.interests.length || rx.interests.some((i) => (p.interests as string[]).includes(i))) && (!f || fold(p.name).includes(f)));
    const filtered = !!(f || rx.group || rx.interests.length);
    return out.sort((a, b) => (filtered ? 0 : (region.featured.includes(b.id) ? 1 : 0) - (region.featured.includes(a.id) ? 1 : 0)) || (rank[a.id] ?? 0) - (rank[b.id] ?? 0));
  }, [base, rx, region, rank]);

  const groups = GROUPS[regionId];
  const set = (patch: Partial<RX>) => setRx({ ...rx, ...patch });
  const active = !!(rx.q || rx.group || rx.interests.length);
  const selP = sel ? PLACE_MAP[sel] : null;
  const lmP = lm ? PLACE_MAP[lm] : null;
  const nearList = useMemo(() => {
    if (!lmP || !hasCoords(lmP)) return [];
    return PLACES.filter((p) => p.id !== lmP.id && hasCoords(p))
      .map((p) => ({ p, km: haversineKm(lmP as { lat: number; lng: number }, p as { lat: number; lng: number }) }))
      .filter((x) => x.km <= radius)
      .sort((a, b) => a.km - b.km);
  }, [lmP, radius]);
  const mapPlaces = lmP ? [lmP, ...nearList.map((x) => x.p)] : list;
  const shown = lmP ? mapPlaces : list;
  const noCoord = list.filter((p) => !hasCoords(p));

  return (
    <section id="dia-danh" className="wrap scroll-mt-20" aria-labelledby="h-explore">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow mb-1">{t("Địa danh")}</p>
          <h2 id="h-explore" className="display text-[32px] md:text-[42px]">
            {t("Tất cả địa danh {r}", { r: region.name })}
            <span className="ml-2 align-middle font-sans text-[15px] text-muted">
              {list.length}/{base.length}
            </span>
          </h2>
        </div>
        <div role="tablist" aria-label={t("Chế độ xem")} className="flex border border-ink">
          {(["list", "map"] as const).map((v) => (
            <button key={v} role="tab" aria-selected={rx.view === v} onClick={() => set({ view: v })} className={`flex min-h-11 items-center gap-2 px-4 text-[15px] ${rx.view === v ? "bg-ink text-paper" : ""}`}>
              <Icon n={v === "list" ? "grid" : "map"} size={18} />
              {v === "list" ? t("Danh sách") : t("Bản đồ")}
            </button>
          ))}
        </div>
      </div>

      {/* bộ lọc */}
      <div className="mb-6 space-y-3 border-y border-line py-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative block flex-1">
            <span className="sr-only">{t("Tìm trong {r}", { r: region.name })}</span>
            <Icon n="search" size={18} className="pointer-events-none absolute left-3 top-3.5 text-muted" />
            <input value={rx.q} onChange={(e) => set({ q: e.target.value })} placeholder={t("Tìm trong {r}", { r: region.name })} className="field !pl-10" type="search" />
          </label>
          {active && (
            <button type="button" className="btn btn-ghost" onClick={() => setRx({ ...DEF, view: rx.view })}>
              {t("Xóa bộ lọc")}
            </button>
          )}
        </div>
        <div>
          <p className="eyebrow mb-1.5">{t("Nhóm trải nghiệm")}</p>
          <ul className="flex flex-wrap gap-2">
            <li>
              <button className="chip" aria-pressed={!rx.group} onClick={() => set({ group: "" })}>
                {t("Tất cả")}
              </button>
            </li>
            {groups.map((g) => (
              <li key={g.id}>
                <button className="chip" aria-pressed={rx.group === g.id} onClick={() => set({ group: rx.group === g.id ? "" : g.id })}>
                  {t(g.name)} <span className="text-[12px] opacity-70">{base.filter((p) => p.groups.includes(g.id)).length}</span>
                </button>
              </li>
            ))}
          </ul>
          {rx.group && groups.find((g) => g.id === rx.group)?.description && <p className="mt-2 text-[14px] text-muted">{t(groups.find((g) => g.id === rx.group)!.description!)}</p>}
        </div>
        <details className="group">
          <summary className="inline-flex min-h-10 cursor-pointer items-center gap-1 text-[14px] link-u">
            {t("Lọc theo sở thích")} {rx.interests.length > 0 && `(${rx.interests.length})`}
          </summary>
          <ul className="mt-2 flex flex-wrap gap-2">
            {INTERESTS.map((i) => (
              <li key={i.id}>
                <button className="chip" aria-pressed={rx.interests.includes(i.id)} onClick={() => set({ interests: rx.interests.includes(i.id) ? rx.interests.filter((x) => x !== i.id) : [...rx.interests, i.id] })}>
                  {t(i.name)}
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-1 text-[12px] text-muted">{t("Hiện các địa danh có ít nhất một sở thích được chọn.")}</p>
        </details>
      </div>

      {rx.view === "list" ? (
        list.length ? (
          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p, k) => (
              <li key={p.id}>
                <PlaceCard p={p} from={regionId} eager={k < 3} note={region.featured.includes(p.id) && !active ? <span className="inline-block border border-seal px-1.5 text-[12px] text-seal">{t("Tiêu biểu")}</span> : undefined} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="py-10 text-muted">{t("Không có địa danh nào khớp bộ lọc hiện tại.")}</p>
        )
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative h-[56svh] min-h-[360px] border border-line lg:h-[620px]">
            <MapLazy places={shown} selectedId={sel} onSelect={setSel} landmarkId={lm} radiusKm={lm ? radius : null} favIds={fav.list} center={region.center} zoom={region.zoom} fitKey={`${rx.q}|${rx.group}|${rx.interests.join()}|${lm}|${radius}`} className="h-full" label={t("Bản đồ địa danh {r}", { r: region.name })} />
          </div>
          <div className="min-w-0">
            {selP ? (
              <div className="border border-ink p-4">
                <Photo img={selP.img} ratio="16 / 9" />
                <h3 className="display mt-3 text-[24px]">{selP.name}</h3>
                <p className="text-[13px] text-muted">{selP.groups.map((g) => t(groupName(selP.region, g))).join(" · ")}</p>
                {selP.reason && <p className="mt-2 text-[14px]">{t(selP.reason)}</p>}
                {!hasCoords(selP) && <p className="mt-2 text-[13px] text-seal">{t("Vị trí chưa được xác minh nên địa danh này không có ghim trên bản đồ.")}</p>}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={placeHref(selP.id, regionId)} className="btn btn-sm">
                    {t("Xem chi tiết")}
                  </Link>
                  <FavButton id={selP.id} />
                  <QueueButton id={selP.id} />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  {hasCoords(selP) && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setLm(lm === selP.id ? null : selP.id)}>
                      <Icon n="pin" size={16} />
                      {lm === selP.id ? t("Bỏ điểm mốc") : t("Làm điểm mốc, xem lân cận")}
                    </button>
                  )}
                  <a href={mapsPlaceUrl(selP)} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                    Google Maps <Icon n="ext" size={14} />
                  </a>
                </div>
              </div>
            ) : (
              <p className="border border-dashed border-line p-4 text-[14px] text-muted">{t("Chọn một ghim trên bản đồ để xem thông tin ngắn. Các ghim gần nhau được gom thành cụm; bấm vào cụm để phóng to.")}</p>
            )}
            {lmP && (
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] font-semibold">{t("Gần {name}", { name: lmP.name })}</h3>
                  <label className="text-[13px]">
                    <span className="sr-only">{t("Bán kính")}</span>
                    <select value={radius} onChange={(e) => setRadius(+e.target.value)} className="field !min-h-9 !w-auto !py-0">
                      {[3, 5, 10, 20, 40].map((r) => (
                        <option key={r} value={r}>
                          {r} km
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="mb-2 text-[12px] text-muted">{t("Khoảng cách là đường chim bay, không phải quãng đường di chuyển thực tế.")}</p>
                <ul className="divide-y divide-line border-y border-line">
                  {nearList.length === 0 && <li className="py-3 text-[14px] text-muted">{t("Không có địa danh nào trong bán kính này.")}</li>}
                  {nearList.slice(0, 8).map(({ p, km }) => (
                    <li key={p.id}>
                      <button type="button" onClick={() => setSel(p.id)} className="flex min-h-11 w-full items-center justify-between gap-2 py-1.5 text-left text-[14px] hover:bg-paper2">
                        <span className="truncate">{p.name}</span>
                        <span className="shrink-0 text-muted">{km < 1 ? "<1" : km.toFixed(1)} km</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {noCoord.length > 0 && (
              <p className="mt-4 text-[12px] text-muted">
                {t("Chưa có tọa độ đã xác minh, nên không hiện trên bản đồ:")} {noCoord.map((p) => p.name).join(", ")}.
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
