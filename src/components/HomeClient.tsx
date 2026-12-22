"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { INTERESTS, REGIONS } from "@/lib/regions";
import { usePrefs, useQueue } from "@/lib/store";
import { openQueue, openSearch } from "./Chrome";
import { Icon } from "./ui";

export function HomeHero() {
  const { t } = useT();
  const [open, setOpen] = useState(0);
  const hold = useRef(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (!hold.current && !document.hidden) setOpen((o) => (o + 1) % REGIONS.length);
    }, 6500);
    return () => clearInterval(id);
  }, []);

  return (
    <section aria-label={t("Bốn vùng đất")}>
      <div className="wrap grid items-end gap-5 pb-6 pt-8 md:grid-cols-[1fr_auto] md:pb-8 md:pt-12">
        <div>
          <p className="eyebrow mb-2">{t("Cao nguyên, phố biển, miền núi và miền cát")}</p>
          <h1 className="display text-[46px] leading-[1.02] sm:text-[64px] lg:text-[84px]">{t("Đi chậm, nhìn kỹ.")}</h1>
        </div>
        <div className="md:w-[380px]">
          <p className="mb-3 text-[15px] text-muted">{t("Chọn một vùng đất để bắt đầu, hoặc tìm thẳng nơi bạn muốn đến.")}</p>
          <button type="button" onClick={openSearch} className="flex h-[52px] w-full items-center gap-3 border border-ink bg-[#fbf8f1] px-4 text-left text-[15px] text-muted transition hover:bg-white">
            <Icon n="search" />
            <span className="flex-1 truncate">{t("Tìm địa danh: hồ, đèo, hải đăng…")}</span>
            <kbd className="hidden border border-line px-1.5 text-[12px] md:inline">Ctrl K</kbd>
          </button>
        </div>
      </div>

      <div
        className="strips flex h-[560px] w-full md:h-[min(68svh,640px)] md:min-h-[480px]"
        onMouseLeave={() => (hold.current = false)}
        onMouseEnter={() => (hold.current = true)}
        onTouchStart={() => (hold.current = true)}
      >
        {REGIONS.map((r, k) => (
          <div
            key={r.id}
            className="strip"
            data-open={open === k}
            onMouseEnter={() => setOpen(k)}
            onFocusCapture={() => {
              hold.current = true;
              setOpen(k);
            }}
            onClick={(e) => {
              // trên điện thoại: chạm lần đầu để mở dải, chạm lần hai mới đi vào
              if (open !== k && window.matchMedia("(hover: none)").matches) {
                e.preventDefault();
                setOpen(k);
              }
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.hero} alt={r.heroAlt} loading={k === 0 ? "eager" : "lazy"} decoding="async" style={{ objectPosition: r.heroPosition }} />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-black/70 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 md:p-6">
              <p className="strip-in text-[13px] text-white/85">{t(r.tagline)}</p>
              <h2 className="display whitespace-nowrap text-[30px] md:text-[clamp(24px,2.9vw,40px)]">
                <Link href={`/vung/${r.id}`} className="no-underline after:absolute after:inset-0 after:content-['']" aria-label={`${t("Khám phá")} ${r.name}`}>
                  {r.name}
                </Link>
              </h2>
              <div className="strip-in relative z-10 mt-3 flex flex-wrap gap-2">
                <Link href={`/vung/${r.id}/hanh-trinh`} className="btn !border-white !bg-white !text-ink hover:!bg-seal hover:!text-white">
                  {t("Vào hành trình")} <Icon n="right" size={18} />
                </Link>
                <Link href={`/vung/${r.id}`} className="btn btn-ghost !border-white/80 !text-white hover:!bg-white hover:!text-ink">
                  {t("Khám phá vùng")}
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="wrap mt-2 text-[12px] text-muted">
        {t("Ảnh: Nguyên Đoàn và Duy Quang (Pexels), NKSTTSSHNVN và Chris Blackhead (Wikimedia Commons). Chi tiết ở trang Nguồn và ghi công.")}
      </p>
    </section>
  );
}

export function HomeInterests() {
  const { t } = useT();
  const [prefs, setPrefs] = usePrefs();
  const toggle = (id: string) => setPrefs({ ...prefs, interests: prefs.interests.includes(id) ? prefs.interests.filter((x) => x !== id) : [...prefs.interests, id] });
  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        {INTERESTS.map((i) => (
          <li key={i.id}>
            <button type="button" className="chip" aria-pressed={prefs.interests.includes(i.id)} onClick={() => toggle(i.id)}>
              {prefs.interests.includes(i.id) && <Icon n="check" size={16} />}
              {t(i.name)}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Link href="/goi-y" className={`btn ${prefs.interests.length ? "" : "btn-ghost"}`}>
          {prefs.interests.length ? t("Xem gợi ý cho {n} sở thích", { n: prefs.interests.length }) : t("Mở trang gợi ý")} <Icon n="right" size={18} />
        </Link>
        <span className="text-[13px] text-muted">{t("Lựa chọn của bạn được lưu trên thiết bị này.")}</span>
      </div>
    </div>
  );
}

export function PlannerBand() {
  const { t } = useT();
  const q = useQueue();
  return (
    <div className="flex flex-wrap gap-3">
      <Link href="/lich-trinh" className="btn">
        {t("Mở bộ lập lịch trình")} <Icon n="right" size={18} />
      </Link>
      <button type="button" className="btn btn-ghost" onClick={openQueue}>
        <Icon n="list" size={18} />
        {t("Danh sách đã chọn")} ({q.list.length})
      </button>
    </div>
  );
}
