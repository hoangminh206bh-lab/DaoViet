import type { Metadata } from "next";
import Link from "next/link";
import { T } from "@/components/T";
import full from "@/data/places.json";
import { REGIONS } from "@/lib/regions";
import type { PlaceFull } from "@/lib/types";

const ALL = full as unknown as PlaceFull[];
export const metadata: Metadata = { title: "Nguồn và ghi công" };

export default function Page() {
  return (
    <div className="wrap pt-10">
      <p className="eyebrow mb-2"><T k="Minh bạch" /></p>
      <h1 className="display text-[40px] md:text-[60px]"><T k="Nguồn và ghi công" /></h1>
      <p className="mt-3 max-w-2xl text-[16px] text-muted"><T k="Mọi ảnh trên Dạo Việt đều có tác giả, nguồn và giấy phép. Ảnh của địa danh nào chưa có nguồn xác minh thì không được dùng thay thế." /></p>

      <h2 className="display mt-10 text-[28px]"><T k="Ảnh đại diện các vùng" /></h2>
      <ul className="mt-3 space-y-1 text-[14.5px]">
        {REGIONS.map((r) => (
          <li key={r.id}>
            <strong className="font-medium">{r.name}</strong> — {r.credit.work}, {r.credit.author},{" "}
            <a className="link-u" href={r.credit.licenseUrl} target="_blank" rel="noreferrer">{r.credit.license}</a> ·{" "}
            <a className="link-u" href={r.credit.url} target="_blank" rel="noreferrer"><T k="Trang nguồn" /></a>
          </li>
        ))}
      </ul>

      {REGIONS.map((r) => (
        <section key={r.id} className="mt-12">
          <h2 className="display text-[28px]" style={{ color: r.ink }}>{r.name}</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13.5px]">
              <thead className="text-muted">
                <tr className="border-b border-ink">
                  <th className="py-2 pr-3 font-normal"><T k="Địa danh" /></th>
                  <th className="py-2 pr-3 font-normal"><T k="Tác phẩm" /></th>
                  <th className="py-2 pr-3 font-normal"><T k="Tác giả" /></th>
                  <th className="py-2 font-normal"><T k="Giấy phép" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ALL.filter((p) => p.region === r.id).flatMap((p) =>
                  p.images.length
                    ? p.images.map((im, k) => (
                        <tr key={p.id + k}>
                          <td className="py-2 pr-3 align-top">{k === 0 ? <Link href={`/dia-danh/${p.id}`} className="link-u">{p.name}</Link> : ""}</td>
                          <td className="py-2 pr-3 align-top">{im.sourceUrl ? <a className="link-u" href={im.sourceUrl} target="_blank" rel="noreferrer">{im.workTitle ?? im.alt}</a> : (im.workTitle ?? im.alt)}</td>
                          <td className="py-2 pr-3 align-top">{im.author}</td>
                          <td className="py-2 align-top">{im.licenseUrl ? <a className="link-u" href={im.licenseUrl} target="_blank" rel="noreferrer">{im.license}</a> : im.license}</td>
                        </tr>
                      ))
                    : [
                        <tr key={p.id}>
                          <td className="py-2 pr-3 align-top"><Link href={`/dia-danh/${p.id}`} className="link-u">{p.name}</Link></td>
                          <td className="py-2 text-muted" colSpan={3}><T k="Chưa có ảnh đã xác minh" /></td>
                        </tr>,
                      ],
                )}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
