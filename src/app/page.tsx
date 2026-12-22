import { HomeHero, HomeInterests, PlannerBand } from "@/components/HomeClient";
import { PlaceCard } from "@/components/ui";
import { T } from "@/components/T";
import { PLACE_MAP } from "@/lib/data";
import { HOME_FEATURED } from "@/lib/regions";

export default function Home() {
  const feat = HOME_FEATURED.map((id) => PLACE_MAP[id]);
  return (
    <>
      <HomeHero />

      <section className="wrap mt-20" aria-labelledby="h-feat">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="eyebrow mb-2"><T k="Tuyển chọn" /></p>
            <h2 id="h-feat" className="display text-[34px] md:text-[46px]"><T k="Năm nơi đáng để dừng lại lâu hơn" /></h2>
          </div>
          <p className="max-w-sm text-[15px] text-muted"><T k="Mỗi vùng một lát cắt: cao nguyên, vịnh biển, đèo đá và đồi cát." /></p>
        </div>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="sm:col-span-2 lg:row-span-2">
            <PlaceCard p={feat[0]} className="h-full" eager />
          </div>
          {feat.slice(1).map((p) => (
            <PlaceCard key={p.id} p={p} />
          ))}
        </div>
      </section>

      <section className="wrap mt-24 grid gap-8 border-t border-line pt-12 lg:grid-cols-[0.9fr_1.1fr]" aria-labelledby="h-int">
        <div>
          <p className="eyebrow mb-2"><T k="Cá nhân hóa" /></p>
          <h2 id="h-int" className="display text-[34px] md:text-[46px]"><T k="Bắt đầu từ điều bạn thích" /></h2>
          <p className="mt-3 max-w-md text-[15px] text-muted"><T k="Chọn một hay nhiều sở thích. Dạo Việt sẽ chỉ ra nơi khớp toàn bộ và nơi khớp một phần, kèm lý do." /></p>
        </div>
        <HomeInterests />
      </section>

      <section className="wrap mt-24 grid gap-8 border-t border-line pt-12 lg:grid-cols-[0.9fr_1.1fr]" aria-labelledby="h-plan">
        <div>
          <p className="eyebrow mb-2"><T k="Lập kế hoạch" /></p>
          <h2 id="h-plan" className="display text-[34px] md:text-[46px]"><T k="Chọn dần, xếp ngày sau" /></h2>
        </div>
        <div>
          <ol className="mb-6 grid gap-4 sm:grid-cols-3">
            {[
              ["1", "Bấm dấu + ở bất kỳ địa danh nào, ở bất kỳ vùng nào."],
              ["2", "Mở danh sách đã chọn và đưa tất cả vào lịch trình một lần."],
              ["3", "Xếp ngày, ghim điểm bắt buộc, ghi chú, dự toán và mở tuyến trên Google Maps."],
            ].map(([n, s]) => (
              <li key={n} className="border-t border-ink pt-3">
                <span className="display text-[28px] text-seal">{n}</span>
                <p className="mt-1 text-[14px] text-muted"><T k={s} /></p>
              </li>
            ))}
          </ol>
          <PlannerBand />
        </div>
      </section>
    </>
  );
}
