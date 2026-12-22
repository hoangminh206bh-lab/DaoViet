"use client";
import Link from "next/link";
import { PLACE_MAP } from "@/lib/data";
import { useT } from "@/lib/i18n";
import { REGIONS } from "@/lib/regions";
import { useFavorites, useQueue } from "@/lib/store";
import { Icon, PlaceCard, toast } from "./ui";

export default function Favorites() {
  const { t } = useT();
  const fav = useFavorites();
  const q = useQueue();
  const places = fav.list.map((id) => PLACE_MAP[id]).filter(Boolean);

  return (
    <div className="wrap pt-10">
      <p className="eyebrow mb-2">{t("Đã lưu trên thiết bị này")}</p>
      <h1 className="display text-[40px] md:text-[60px]">{t("Yêu thích")}</h1>
      <p className="mt-2 max-w-xl text-[16px] text-muted">{t("Những nơi bạn quan tâm. Danh sách này độc lập với danh sách chọn cho chuyến đi.")}</p>
      {places.length > 0 && (
        <button
          type="button"
          className="btn btn-ghost mt-5"
          onClick={() => {
            q.add(places.map((p) => p.id));
            toast(t("Đã thêm {n} địa danh yêu thích vào danh sách chọn cho chuyến đi.", { n: places.length }));
          }}
        >
          <Icon n="plus" size={18} /> {t("Thêm tất cả vào danh sách chọn")}
        </button>
      )}
      <div className="mt-10 border-t border-ink pt-8">
        {places.length === 0 ? (
          <div className="border border-dashed border-line p-8 text-center">
            <p className="display text-[26px]">{t("Chưa có địa danh yêu thích")}</p>
            <p className="mt-1 text-[15px] text-muted">{t("Bấm biểu tượng trái tim ở bất kỳ địa danh nào để lưu lại.")}</p>
            <Link href="/" className="btn mt-5">{t("Bắt đầu khám phá")}</Link>
          </div>
        ) : (
          REGIONS.map((r) => {
            const list = places.filter((p) => p.region === r.id);
            if (!list.length) return null;
            return (
              <section key={r.id} className="mb-12">
                <h2 className="display mb-5 text-[28px]" style={{ color: r.ink }}>
                  {r.name} <span className="font-sans text-[15px] text-muted">{list.length}</span>
                </h2>
                <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((p) => (
                    <li key={p.id}>
                      <PlaceCard p={p} from="yeu-thich" />
                    </li>
                  ))}
                </ul>
              </section>
            );
          })
        )}
      </div>
    </div>
  );
}
