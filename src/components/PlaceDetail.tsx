"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { PLACE_MAP, groupName, hasCoords, mapsPlaceUrl, nearby, placeHref } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { INTEREST_MAP, REGION_MAP } from "@/lib/regions";
import type { PlaceFull } from "@/lib/types";
import MapLazy from "./MapLazy";
import { FavButton, Icon, PlaceCard, QueueButton } from "./ui";

function BackLink({ p }: { p: PlaceFull }) {
  const { t } = useT();
  const sp = useSearchParams();
  const tu = sp.get("tu");
  const r = REGION_MAP[p.region];
  const href = tu === "hanh-trinh" ? `/vung/${r.id}/hanh-trinh?d=${p.id}` : tu === "goi-y" ? "/goi-y" : tu === "yeu-thich" ? "/yeu-thich" : tu === "lich-trinh" ? "/lich-trinh" : `/vung/${r.id}#dia-danh`;
  const label = tu === "hanh-trinh" ? t("Về hành trình {r}", { r: r.name }) : tu === "goi-y" ? t("Về gợi ý cho bạn") : tu === "yeu-thich" ? t("Về yêu thích") : tu === "lich-trinh" ? t("Về lịch trình") : t("Về {r}", { r: r.name });
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 text-[15px] no-underline hover:underline">
      <Icon n="left" size={18} /> {label}
    </Link>
  );
}

function Verified({ s }: { s?: string }) {
  const { t } = useT();
  const ok = s === "source_checked" || s === "verified" || s === "source-backed";
  return <span className={`ml-1 text-[12px] ${ok ? "text-rg" : "text-seal"}`}>{ok ? t("(đã đối chiếu nguồn)") : t("(chưa xác nhận đầy đủ, hãy hỏi lại trước khi đi)")}</span>;
}

export default function PlaceDetail({ p }: { p: PlaceFull }) {
  const { t, lang } = useT();
  const router = useRouter();
  const r = REGION_MAP[p.region];
  const lite = PLACE_MAP[p.id];
  const near = useMemo(() => nearby(p.id, 4, 60), [p.id]);
  const mapPlaces = useMemo(() => [lite, ...near.map((n) => n.p)].filter(hasCoords), [lite, near]);
  const hero = p.images[0];
  const extra = p.images.slice(1);
  const partialLang = lang !== "vi" && lite.cov < 0.5;
  const directions = mapsPlaceUrl(p);

  return (
    <article style={{ ["--rg" as string]: r.ink, ["--rg-tint" as string]: r.tint }} className="pb-20 md:pb-0">
      <div className="wrap pt-3">
        <Suspense fallback={<span className="inline-block min-h-11" />}>
          <BackLink p={p} />
        </Suspense>
      </div>

      <header className="wrap mt-1 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div>
          <p className="eyebrow" style={{ color: r.ink }}>
            <Link href={`/vung/${r.id}`} className="no-underline hover:underline">{r.name}</Link>
            {p.groups.length > 0 && <span className="text-muted"> · {p.groups.map((g) => t(groupName(p.region, g))).join(" · ")}</span>}
          </p>
          <h1 className="display mt-1 text-[40px] sm:text-[56px] lg:text-[68px]">{p.name}</h1>
          {p.tagline && <p className="display mt-2 max-w-[34ch] text-[22px] text-muted md:text-[26px]">{t(p.tagline)}</p>}
        </div>
      </header>

      <div className="wrap mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
        <div className="min-w-0">
          {hero ? (
            <figure>
              <div className="photo bg-paper3" style={{ aspectRatio: `${hero.w ?? 3} / ${hero.h ?? 2}`, maxHeight: "72svh", width: "100%" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/${hero.src}`} alt={hero.alt} width={hero.w ?? 1400} height={hero.h ?? 933} fetchPriority="high" className="mx-auto h-full w-full object-cover" />
              </div>
              <figcaption className="mt-2 text-[13px] text-muted">
                {hero.caption && <span>{t(hero.caption)} </span>}
                <span>
                  {t("Ảnh")}: {hero.author}
                  {hero.year ? `, ${hero.year}` : ""} ·{" "}
                  {hero.license && (hero.licenseUrl ? <a className="link-u" href={hero.licenseUrl} target="_blank" rel="noreferrer">{hero.license}</a> : hero.license)}
                  {hero.sourceUrl && <> · <a className="link-u" href={hero.sourceUrl} target="_blank" rel="noreferrer">{hero.sourceLabel ?? t("Nguồn ảnh")}</a></>}
                </span>
              </figcaption>
            </figure>
          ) : (
            <div className="photo-empty flex aspect-[16/8] w-full flex-col gap-2 border border-line">
              <Icon n="info" />
              <p>{t("Chưa có ảnh đã xác minh của đúng địa danh này, nên Dạo Việt không dùng ảnh thay thế.")}</p>
            </div>
          )}

          {partialLang && (
            <p className="mt-5 flex gap-2 border border-line bg-paper2 p-3 text-[14px]">
              <Icon n="info" size={18} className="mt-0.5 shrink-0" />
              {t("Phần mô tả chi tiết của địa danh này hiện chỉ có tiếng Việt. Tên riêng và nhãn giao diện được dịch.")}
            </p>
          )}

          <p className="mt-8 max-w-[62ch] text-[19px] leading-[1.75] md:text-[20px]">{t(p.intro)}</p>

          {p.distinct && (
            <aside className="mt-8 border-l-[3px] border-rg bg-rgt/70 p-5">
              <h2 className="font-sans text-[13px] font-semibold text-rg">{t("Điểm đặc biệt")}</h2>
              <p className="display mt-1 text-[22px] leading-snug">{t(p.distinct)}</p>
            </aside>
          )}

          {p.story.map((s) => (
            <section key={s.title} className="mt-10 max-w-[62ch]">
              <h2 className="display text-[28px]">{t(s.title)}</h2>
              <p className="mt-2 text-[17px] leading-[1.75]">{t(s.text)}</p>
            </section>
          ))}

          {p.experiences.length > 0 && (
            <section className="mt-10">
              <h2 className="display text-[28px]">{t("Nên thử")}</h2>
              <ol className="mt-3 divide-y divide-line border-y border-line">
                {p.experiences.map((e, k) => (
                  <li key={k} className="flex gap-4 py-3">
                    <span className="display w-7 shrink-0 text-[24px] text-rg">{k + 1}</span>
                    <span className="max-w-[60ch] text-[16.5px] leading-[1.7]">{t(e)}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {(p.preparation.length > 0 || p.safety.length > 0) && (
            <section className="mt-10">
              <h2 className="display text-[28px]">{t("Lưu ý khi ghé thăm")}</h2>
              <ul className="mt-3 space-y-2.5">
                {[...p.preparation, ...p.safety].map((x, k) => (
                  <li key={k} className="flex max-w-[62ch] gap-3 text-[16px] leading-[1.7]">
                    <span aria-hidden className="mt-[11px] h-1.5 w-1.5 shrink-0 bg-seal" />
                    {t(x)}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {p.facts.length > 0 && (
            <section className="mt-10">
              <h2 className="display text-[28px]">{t("Thông tin đã đối chiếu")}</h2>
              <ul className="mt-3 space-y-2.5">
                {p.facts.map((x, k) => (
                  <li key={k} className="max-w-[62ch] border-l border-line pl-4 text-[16px] leading-[1.7]">{t(x)}</li>
                ))}
              </ul>
            </section>
          )}

          {extra.length > 0 && (
            <section className="mt-10">
              <h2 className="display text-[28px]">{t("Thêm hình ảnh")}</h2>
              <div className="mt-3 grid gap-5 sm:grid-cols-2">
                {extra.map((im) => (
                  <figure key={im.src}>
                    <div className="photo" style={{ aspectRatio: `${im.w ?? 4} / ${im.h ?? 3}` }}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/${im.src}`} alt={im.alt} width={im.w ?? 1200} height={im.h ?? 800} loading="lazy" decoding="async" />
                    </div>
                    <figcaption className="mt-1.5 text-[12.5px] text-muted">
                      {im.caption && `${t(im.caption)} `}
                      {t("Ảnh")}: {im.author}{im.year ? `, ${im.year}` : ""} · {im.license}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {near.length > 0 && (
            <section className="mt-14 border-t border-line pt-8">
              <h2 className="display text-[28px]">{t("Gần đó, có thể kết hợp")}</h2>
              <p className="mt-1 text-[13px] text-muted">{t("Khoảng cách là đường chim bay; quãng đường thực tế thường dài hơn.")}</p>
              <ul className="mt-5 grid gap-x-6 gap-y-8 sm:grid-cols-2">
                {near.slice(0, 4).map(({ p: n, km }) => (
                  <li key={n.id}>
                    <PlaceCard p={n} from={p.region} note={<span className="text-muted">{t("Cách khoảng {km} km (đường chim bay)", { km: km < 1 ? "<1" : Math.round(km) })}</span>} />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-14 border-t border-line pt-8" aria-labelledby="h-src">
            <h2 id="h-src" className="display text-[28px]">{t("Nguồn và ghi công")}</h2>
            <h3 className="mt-4 text-[14px] font-semibold">{t("Ảnh")}</h3>
            <ul className="mt-1 space-y-1 text-[14px] text-muted">
              {p.images.map((im) => (
                <li key={im.src}>
                  {im.workTitle ?? im.alt} — {im.author}, {im.license}
                  {im.sourceUrl && <> · <a className="link-u" href={im.sourceUrl} target="_blank" rel="noreferrer">{im.sourceLabel ?? "Nguồn"}</a></>}
                </li>
              ))}
              {p.images.length === 0 && <li>{t("Chưa có ảnh được xác minh nguồn và giấy phép.")}</li>}
            </ul>
            <h3 className="mt-4 text-[14px] font-semibold">{t("Nội dung")}</h3>
            <p className="mt-1 text-[14px] text-muted">{t("Nội dung do Dạo Việt biên soạn từ các nguồn tham khảo dưới đây. Thông tin thực tế có thể đã thay đổi.")}</p>
            <ul className="mt-1 space-y-1 text-[14px]">
              {p.sources.map((s) => (
                <li key={s.url}>
                  <a className="link-u" href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
                  {s.publisher && <span className="text-muted"> — {s.publisher}</span>}
                </li>
              ))}
              {p.sources.length === 0 && <li className="text-muted">{t("Chưa có nguồn được liệt kê cho địa danh này.")}</li>}
            </ul>
          </section>
        </div>

        {/* ---------- cột thao tác ---------- */}
        <aside className="lg:sticky lg:top-[72px] lg:self-start">
          <div className="hidden flex-wrap gap-2 lg:flex">
            <QueueButton id={p.id} full className="min-w-[180px] flex-1" />
            <FavButton id={p.id} full />
          </div>

          <dl className="mt-0 divide-y divide-line border-y border-line text-[14.5px] lg:mt-5">
            <div className="grid grid-cols-[110px_1fr] gap-3 py-3">
              <dt className="text-muted">{t("Thời gian gợi ý")}</dt>
              <dd>{p.duration ? t(p.duration) : <span className="text-muted">{t("Chưa có gợi ý thời gian đã xác minh")}</span>}</dd>
            </div>
            <div className="grid grid-cols-[110px_1fr] gap-3 py-3">
              <dt className="text-muted">{t("Giờ mở cửa")}</dt>
              <dd>{p.hours ? <>{p.hours.text}<Verified s={p.hours.status} /></> : <span className="text-muted">{t("Chưa xác minh. Hãy hỏi lại trước khi đi.")}</span>}</dd>
            </div>
            <div className="grid grid-cols-[110px_1fr] gap-3 py-3">
              <dt className="text-muted">{t("Vé")}</dt>
              <dd>
                {p.tickets.length ? p.tickets.map((x) => <p key={x.label}>{x.text}<Verified s={x.status} /></p>) : <span className="text-muted">{t("Chưa xác minh giá vé. Không hiển thị số liệu chưa có nguồn.")}</span>}
              </dd>
            </div>
            <div className="grid grid-cols-[110px_1fr] gap-3 py-3">
              <dt className="text-muted">{t("Vị trí")}</dt>
              <dd>
                {p.address && <p>{p.address}</p>}
                {hasCoords(p) ? (
                  <p className="text-[13px] text-muted">
                    {p.lat!.toFixed(4)}, {p.lng!.toFixed(4)} · {t("tọa độ tham khảo")}
                  </p>
                ) : (
                  <p className="text-[13px] text-seal">{t("Chưa có tọa độ đã xác minh. Nút bản đồ sẽ tìm theo tên.")}</p>
                )}
              </dd>
            </div>
            <div className="grid grid-cols-[110px_1fr] gap-3 py-3">
              <dt className="text-muted">{t("Phù hợp với")}</dt>
              <dd className="flex flex-wrap gap-1.5">
                {p.interests.map((i) => (
                  <span key={i} className="border border-line px-2 py-0.5 text-[13px]">{t(INTEREST_MAP[i].name)}</span>
                ))}
              </dd>
            </div>
          </dl>

          {hasCoords(p) && (
            <div className="mt-4 h-[260px] border border-line">
              <MapLazy places={mapPlaces} selectedId={p.id} onSelect={(id) => id !== p.id && router.push(placeHref(id, p.region))} center={[p.lat!, p.lng!]} zoom={12} fitKey={p.id} className="h-full" label={t("Vị trí {name} và các địa danh gần đó", { name: p.name })} />
            </div>
          )}
          <a href={directions} target="_blank" rel="noreferrer" className="btn btn-ghost mt-3 w-full">
            <Icon n="map" size={18} /> {t("Mở đường đi trên Google Maps")} <Icon n="ext" size={14} />
          </a>
          {p.coordNote && <p className="mt-2 text-[12px] text-muted">{p.coordNote}</p>}
        </aside>
      </div>

      {/* thanh thao tác cố định cho điện thoại */}
      <div className="fixed inset-x-0 bottom-[var(--tab-h)] z-30 flex gap-2 border-t border-line bg-paper px-3 py-2 md:hidden">
        <QueueButton id={p.id} full className="flex-1 !px-2" />
        <FavButton id={p.id} full className="!px-3" />
      </div>
    </article>
  );
}
