// Dạo Việt — Bài "Đà Lạt 2 ngày 1 đêm hết bao nhiêu" (chỉ có tiếng Việt).
// Sửa giá: đổi số trong ITEMS và ngày trong CHECKED, phần tổng tự cộng lại. Giá chưa chắc thì để null, đừng đoán.
import { esc, loadCoreData, loadCredits } from "./data.js";
import { initShell, showLoadError, t } from "./shell.js";
import { langStore } from "./store.js";

const CHECKED = "29/12/2026";

const SRC = {
  futa: ["Phương Trang, trang đặt vé, chuyến ngày 17/12/2026", "https://futabus.vn/"],
  pine: ["Khách sạn Pine Hill, phòng Deluxe có cửa sổ", "https://pinehillhoteldalat.com.vn/phong/"],
  cap: ["Dalattourist, trang cáp treo", "https://dalattourist.com.vn/hoat-dong/cap-treo-da-lat"],
  ve: ["Dalattourist, trang đặt vé", "https://dalattourist.com.vn/dat-ve/buoc1"],
  xe: ["MerPerle Dalat Hotel, bài thuê xe máy", "https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/thue-xe-may-da-lat"],
  mon: ["MerPerle Dalat Hotel, bài đặc sản", "https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/dac-san-da-lat"],
  cho: ["MerPerle Dalat Hotel, bài chợ đêm", "https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/cho-dem-da-lat"],
};

/* [khoản, giá thấp, giá cao, nhân với mấy, cách tính, nguồn]. Giá null là chưa có số chắc chắn. */
const ITEMS = {
  official: [
    ["Xe khách TP.HCM đi Đà Lạt, giường nằm limousine", 320000, 320000, 2, "320.000đ × 2 người", "futa"],
    ["Phòng đôi có cửa sổ, 1 đêm", 600000, 600000, 1, "600.000đ một phòng", "pine"],
    ["Cáp treo khứ hồi", 150000, 150000, 2, "150.000đ × 2 người", "cap"],
    ["Vé vào Langbiang", 50000, 50000, 2, "50.000đ × 2 người", "ve"],
    ["Xe lên đỉnh Radar ở Langbiang", 120000, 120000, 2, "120.000đ × 2 người", "ve"],
  ],
  guide: [
    ["Thuê một xe tay ga, 2 ngày", 120000, 150000, 2, "120.000–150.000đ × 2 ngày", "xe"],
    ["Bánh mì xíu mại, sáng ngày 1", 15000, 40000, 2, "15.000–40.000đ × 2", "mon"],
    ["Bánh ướt lòng gà, trưa ngày 1", 35000, 35000, 2, "khoảng 35.000đ × 2", "mon"],
    ["Lẩu gà lá é, tối ngày 1", 200000, 200000, 1, "từ 200.000đ một nồi nửa con", "mon"],
    ["Bánh tráng nướng ở chợ đêm", 15000, 35000, 2, "15.000–35.000đ × 2", "mon"],
    ["Sữa đậu nành nóng", 10000, 15000, 2, "10.000–15.000đ × 2", "mon"],
    ["Gửi xe máy ở chợ đêm", 10000, 20000, 1, "10.000–20.000đ một lần", "cho"],
    ["Bánh căn, sáng ngày 2", 20000, 20000, 2, "khoảng 20.000đ × 2 đĩa", "mon"],
    ["Nem nướng, trưa ngày 2", 45000, 45000, 2, "45.000đ × 2", "mon"],
    ["Bún hoặc cơm trong chợ, trước giờ lên xe", 35000, 60000, 2, "35.000–60.000đ × 2", "cho"],
  ],
  blank: [
    ["Xe khách Đà Lạt về TP.HCM", "Mỗi trang bán vé ghi một giá, chưa đối chiếu được với nhà xe. Xem đúng ngày bạn về trên trang Phương Trang."],
    ["Tiền xăng", "Tuỳ xe và quãng đường."],
    ["Cà phê, nước uống, quà mang về", "Mỗi người mỗi khác nên không cộng vào."],
  ],
};

const PHOTOS = { xuanhuong: "h/xuanhuong.webp", cap: "h/cap-treo-da-lat.webp", lang: "h/langbiang.webp" };
const money = (n) => `${n.toLocaleString("vi-VN")}đ`;
const range = (lo, hi) => (lo === hi ? money(lo) : `${lo.toLocaleString("vi-VN")}–${money(hi)}`);
const sum = (rows) => rows.reduce(([a, b], [, lo, hi, n]) => [a + lo * n, b + hi * n], [0, 0]);
const million = (n) => (Math.round(n / 1e5) / 10).toLocaleString("vi-VN");
const src = (key) => `<a href="${esc(SRC[key][1])}" target="_blank" rel="noreferrer">${esc(SRC[key][0])}</a>`;
const place = (id, name) => `<a href="./dia-danh.html?id=${id}">${esc(name)}</a>`;

const table = (rows, caption) => {
  const [lo, hi] = sum(rows);
  return `
  <table class="cost">
    <caption>${esc(caption)}</caption>
    <thead><tr><th scope="col">Khoản</th><th scope="col">Cách tính</th><th scope="col">Hai người</th><th scope="col">Nguồn, ngày xem</th></tr></thead>
    <tbody>${rows.map(([name, a, b, n, how, key]) => `
      <tr><th scope="row">${esc(name)}</th><td>${esc(how)}</td><td class="cost__sum">${range(a * n, b * n)}</td><td class="cost__src">${src(key)}, ${CHECKED}</td></tr>`).join("")}
    </tbody>
    <tfoot><tr><th scope="row">Cộng</th><td></td><td class="cost__sum">${range(lo, hi)}</td><td></td></tr></tfoot>
  </table>`;
};

function photo(credits, key) {
  const c = credits.find((r) => r.file === PHOTOS[key]);
  return c ? `<img class="doc__photo" src="./img/${c.file}" width="${c.w}" height="${c.h}" alt="${esc(c.alt)}" loading="lazy" decoding="async">` : "";
}

const ONLY_VI = {
  en: "This article is available in Vietnamese only.", zh: "本文仅提供越南语版本。",
  ko: "이 글은 베트남어로만 제공됩니다.", ja: "この記事はベトナム語のみです。",
};

function renderPage(credits) {
  const [lo, hi] = sum([...ITEMS.official, ...ITEMS.guide]);
  const lang = langStore.get();
  const used = Object.values(PHOTOS).map((f) => credits.find((r) => r.file === f)).filter(Boolean);
  document.title = "Đà Lạt 2 ngày 1 đêm hết bao nhiêu — Dạo Việt";
  document.getElementById("article-root").innerHTML = `
    <article lang="vi">
      <section class="page-head">
        <div class="wrap">
          <p class="eyebrow text-seal">Giá xem ngày ${CHECKED}</p>
          <h1 class="page-title">Đà Lạt 2 ngày 1 đêm hết bao nhiêu</h1>
          <p class="text-ink-2" style="margin-top:10px;max-width:660px;">Hai người, đi xe khách từ TP.HCM, ở phòng tầm trung gần trung tâm.</p>
          ${ONLY_VI[lang] ? `<p class="text-ink-2" lang="${lang}" style="margin-top:10px;">${esc(ONLY_VI[lang])}</p>` : ""}
        </div>
      </section>
      <section class="wrap doc doc--article">
        <p class="doc__answer">Khoảng <strong>${million(lo)} đến ${million(hi)} triệu đồng cho hai người</strong>, <strong>chưa tính vé xe chiều về</strong>, tiền xăng và cà phê.</p>
        <p>Con số này cộng từ từng món ở bảng bên dưới. Món nào cũng có nguồn để bạn mở ra xem lại. Món nào không tìm được giá chắc chắn thì bài để trống và nói rõ.</p>

        <h2>Đi thế nào cho vừa hai ngày</h2>
        ${photo(credits, "xuanhuong")}
        <h3>Đêm trước: ngủ trên xe</h3>
        <p>Đi chuyến tối từ TP.HCM thì khoảng 3 giờ sáng tới nơi. Giờ đó trời lạnh và phố còn ngủ, nên hỏi trước khách sạn có cho gửi đồ, ngồi chờ ở sảnh không. Đừng nhận xe máy ngay lúc vừa xuống xe, đường dốc mà người thì đang thiếu ngủ.</p>
        <h3>Ngày 1: quanh hồ, rồi lên cáp treo</h3>
        <p>Sáng ăn bánh mì xíu mại nóng, đi một vòng ${place("xuanhuong", "hồ Xuân Hương")}, ghé ${place("lamvien", "quảng trường Lâm Viên")} và ${place("nhathotho", "nhà thờ Con Gà")}. Cả ba nơi này không mất vé.</p>
        <p>Chiều đi ${place("cap-treo-da-lat", "cáp treo")} từ đồi Robin sang ${place("truclam", "thiền viện Trúc Lâm")}. Từ thứ Hai đến thứ Sáu cáp treo nghỉ trưa tới 13:00, lượt cuối nhận khách lúc 16:45. Vào thiền viện không mất tiền.</p>
        ${photo(credits, "cap")}
        <p>Tối ăn lẩu gà lá é, xong ra ${place("chodem", "chợ đêm")} cầm cái bánh tráng nướng với ly sữa đậu nành nóng, vừa đi vừa thổi.</p>
        <h3>Ngày 2: lên Langbiang, chiều về</h3>
        <p>${place("langbiang", "Langbiang")} cách trung tâm khoảng 12 km, chạy xe máy chừng 25 đến 30 phút, mở cửa từ 7:30. Lên sớm thì dễ gặp mây hơn. Xe lên đỉnh Radar ghép đủ 6 khách mới chạy, đi hai người thì có thể phải chờ.</p>
        ${photo(credits, "lang")}
        <p>Trưa về ăn nem nướng. Chiều còn giờ thì ghé ${place("domainemarie", "nhà thờ Domaine de Marie")} hoặc ${place("linhphuoc", "chùa Linh Phước")}, cả hai không bán vé. Ăn tối trong chợ rồi ra bến.</p>

        <h2>Tiền vé, tiền phòng</h2>
        <p>Giá do chính nơi bán đăng trên trang của họ.</p>
        ${table(ITEMS.official, "Giá nơi bán tự công bố")}

        <h2>Xe máy và ăn uống</h2>
        <p>Hàng quán ít khi đăng giá lên mạng. Phần này dựa vào cẩm nang của một khách sạn ở Đà Lạt, họ ghi là kiểm tra giá vào tháng 10/2026. Coi như giá tham khảo, tới quán hỏi lại cho chắc.</p>
        ${table(ITEMS.guide, "Giá tham khảo")}

        <h2>Chưa có giá, nên để trống</h2>
        <ul>${ITEMS.blank.map(([name, why]) => `<li><strong>${esc(name)}</strong>: ${esc(why)}</li>`).join("")}</ul>

        <h2>Cộng lại</h2>
        <p class="doc__answer doc__total">Hai người: <strong>${range(lo, hi)}</strong><br>Mỗi người: <strong>${range(lo / 2, hi / 2)}</strong></p>
        <p>Nhớ cộng thêm vé xe chiều về, vì đó là khoản lớn nhất còn thiếu.</p>

        <h2>Muốn nhẹ ví hơn</h2>
        <ul>
          <li>Không đi xe lên đỉnh Radar mà leo bộ hoặc chỉ chơi dưới chân núi: bớt 240.000đ.</li>
          <li>Lấy phòng không cửa sổ cùng khách sạn, 500.000đ một đêm: bớt 100.000đ.</li>
        </ul>
        <p>Cuối tuần và mùa cao điểm giá thuê xe thường tăng 20 đến 30%, lễ Tết tăng 30 đến 50% (${src("xe")}). Phòng và vé xe khách dịp đó bạn cũng nên hỏi lại trước khi chốt.</p>

        <p><a href="./chuyen-di.html?r=da-lat">Xem thêm các lịch trình Đà Lạt khác</a> · <a href="./vung-dat.html?r=da-lat">Trang Đà Lạt</a></p>
        <p class="doc__credit">Ảnh: ${used.map((c) => `${esc(c.author)} (<a href="${esc(c.sourceUrl)}" target="_blank" rel="noreferrer">${esc(c.license)}</a>)`).join(", ")}. Đã thu nhỏ cho web. <a href="./ghi-cong.html">${esc(t("nav.credits"))}</a></p>
      </section>
    </article>`;
}

Promise.all([loadCoreData(), loadCredits().catch(() => [])]).then(([, credits]) => {
  const draw = () => renderPage(credits || []);
  initShell({ active: "article", onLangChange: draw });
  draw();
}).catch((err) => showLoadError("article-root", "article", err));
