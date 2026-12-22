import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import RegionExplorer from "@/components/RegionExplorer";
import { T } from "@/components/T";
import { REGIONS, REGION_MAP } from "@/lib/regions";
import type { RegionId } from "@/lib/types";

export function generateStaticParams() {
  return REGIONS.map((r) => ({ region: r.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ region: string }> }): Promise<Metadata> {
  const { region } = await params;
  const r = REGION_MAP[region as RegionId];
  return r ? { title: r.name, description: `${r.tagline}. ${r.intro}` } : {};
}

export default async function RegionPage({ params }: { params: Promise<{ region: string }> }) {
  const { region: id } = await params;
  const r = REGION_MAP[id as RegionId];
  if (!r) notFound();
  const stops = r.chapters.flatMap((c) => c.ids);

  return (
    <div style={{ ["--rg" as string]: r.ink, ["--rg-tint" as string]: r.tint }}>
      <section className="relative isolate overflow-hidden bg-ink text-white">
        <picture>
          {r.heroMobile && <source media="(max-width: 767px)" srcSet={r.heroMobile} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.hero} alt={r.heroAlt} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ objectPosition: r.heroPosition }} />
        </picture>
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
        <div className="wrap flex min-h-[62svh] flex-col justify-end pb-8 pt-24 md:min-h-[68svh] md:pb-12">
          <p className="mb-2 text-[14px] text-white/85">
            <Link href="/" className="no-underline hover:underline"><T k="Dạo Việt" /></Link> / <T k="Vùng đất" />
          </p>
          <h1 className="display text-[56px] leading-none sm:text-[88px] lg:text-[112px]">{r.name}</h1>
          <p className="display mt-2 text-[24px] text-white/90 md:text-[30px]"><T k={r.tagline} /></p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/vung/${r.id}/hanh-trinh`} className="btn !border-white !bg-white !text-ink hover:!bg-seal hover:!text-white">
              <T k="Vào hành trình" />
            </Link>
            <a href="#dia-danh" className="btn btn-ghost !border-white/80 !text-white hover:!bg-white hover:!text-ink">
              <T k="Xem địa danh và bản đồ" />
            </a>
          </div>
        </div>
      </section>
      <p className="wrap py-1.5 text-right text-[11.5px] text-muted">
        <T k="Ảnh" />: {r.credit.author} ·{" "}
        <a href={r.credit.url} target="_blank" rel="noreferrer" className="link-u">{r.credit.license}</a>
      </p>

      <section className="wrap mt-10 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <p className="max-w-[60ch] text-[19px] leading-[1.7] md:text-[21px]"><T k={r.intro} /></p>
          {r.note && <p className="mt-4 max-w-[60ch] border-l-2 border-seal pl-3 text-[14px] text-muted"><T k={r.note} /></p>}
        </div>
        <div className="border border-ink p-5">
          <p className="eyebrow"><T k="Hành trình tương tác" /></p>
          <h2 className="display mt-1 text-[26px]"><T k={r.journeyTitle} /></h2>
          <p className="mt-1 text-[14px] text-muted"><T k={r.journeyLine} /></p>
          <ol className="mt-4 divide-y divide-line border-y border-line">
            {r.chapters.map((c, k) => (
              <li key={c.title}>
                <Link href={`/vung/${r.id}/hanh-trinh?d=${c.ids[0]}`} className="group flex min-h-12 items-center gap-3 py-2 no-underline">
                  <span className="display w-6 text-[22px] text-rg">{k + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] group-hover:underline"><T k={c.title} /></span>
                    <span className="block text-[12px] text-muted"><T k="{n} điểm" params={{ n: c.ids.length }} /></span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href={`/vung/${r.id}/hanh-trinh`} className="btn mt-4 w-full">
            <T k="Bắt đầu từ điểm đầu tiên" /> ({stops.length})
          </Link>
        </div>
      </section>

      <div className="mt-16">
        <RegionExplorer regionId={r.id} />
      </div>
    </div>
  );
}
