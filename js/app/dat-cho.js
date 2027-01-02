// Mỗi hãng một dòng cho từng vùng và loại dịch vụ. Chỉ thêm khi đã có liên kết đặt chỗ.
import { esc, tFor } from "./data.js";

const LINKS = [
  {
    region: "da-lat", type: "tour", provider: "Klook", url: "https://klook.tpk.lv/hPaQ5fWW",
    description: {
      vi: "Xem tour và vé tham quan Đà Lạt cho bạn hoặc cả nhóm.",
      en: "Explore Da Lat tours and tickets for yourself or your group.",
      zh: "查看适合独自出行或结伴游玩的大叻行程和景点门票。",
      ko: "혼자 또는 일행과 함께 즐길 달랏 투어와 입장권을 살펴보세요.",
      ja: "一人でもグループでも楽しめるダラットのツアーや入場券を探せます。",
    },
  },
];

function validLink(url) {
  if (!url?.trim()) return false;
  try { return new URL(url).protocol === "https:"; }
  catch { return false; }
}

export function datChoHtml(regionIds, lang) {
  const links = LINKS.filter(({ region, url }) =>
    regionIds.includes(region) && validLink(url)
  );
  if (!links.length) return "";

  const label = (key) => esc(tFor(lang, "booking." + key));
  const groups = ["tour", "hotel", "car"].map((type) => {
    const providers = links.filter((link) => link.type === type);
    if (!providers.length) return "";
    return `<div class="dat-cho__group">
      <h3 class="eyebrow">${label(type)}</h3>
      <ul>${providers.map(({ provider, url, description }) => `
        <li>
          <p>${esc(description[lang] || description.en)}</p>
          <a class="btn btn-solid" href="${esc(url)}" target="_blank" rel="sponsored nofollow noopener" aria-describedby="dat-cho-note">
            ${esc(tFor(lang, "booking.via", { provider }))} <span aria-hidden="true">↗</span>
          </a>
        </li>`).join("")}</ul>
    </div>`;
  }).join("");

  return `<section class="dat-cho no-print" aria-labelledby="dat-cho-title">
    <h2 class="font-display" id="dat-cho-title">${label("title")}</h2>
    ${groups}
    <p id="dat-cho-note">${label("commission")}</p>
  </section>`;
}
