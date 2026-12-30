// Dạo Việt — trang Đi đông người (5 ngôn ngữ): khách chọn vùng, số người, ngày và việc cần lo, trang soạn phiếu hỏi giá.
// Phiếu chỉ nằm trên máy khách, trang không gửi đi đâu. Lựa chọn nằm trên địa chỉ trang để gửi link cho nhau; phần Ghi thêm không đưa vào địa chỉ.
import { esc, hero, loadCoreData, regionById, regionHero, regionName } from "./data.js";
import { creditsBlockHtml, hydrateImages, icon, imgHtml, initShell, regionOptions, showLoadError, t, wireCreditsBlock } from "./shell.js";
import { langStore } from "./store.js";
import { CARS, SRC } from "./gia-da-lat.js";

const LANG_AT = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };
const LOCALE = ["vi-VN", "en-GB", "zh-CN", "ko-KR", "ja-JP"];
const POPULAR = ["da-lat", "vung-tau", "ha-giang", "phu-quoc", "da-nang", "nha-trang", "sa-pa", "ha-long"];
const MAX_PEOPLE = 500, MAX_REGIONS = 6, MONEY_MAX = 1e8;
const REGISTER = "https://quanlyluhanh.vn/";

/* Cỡ xe có tài xế: [số chỗ, số khách ngồi vừa, giá một ngày ở Đà Lạt nội thành và ngoại thành].
   Xe 29 và 45 chỗ theo cùng bảng giá Lâm Đồng Tours, họ khuyên 29 chỗ cho tối đa 27 khách, 45 chỗ cho tối đa 42 khách. */
const COACHES = [...Object.entries(CARS).map(([seats, c]) => [Number(seats), c.passengers, c.day]), [29, 27, [2600000, 2800000]], [45, 42, [3600000, 3800000]]];

const T = {
  title: ["Đi đông người", "Travel as a group", "团体出行", "단체 여행", "グループ旅行"],
  lead: [
    "Chọn vùng, số người, ngày đi. Trang soạn sẵn phiếu hỏi giá để bạn gửi cho công ty du lịch.",
    "Choose regions, people and dates. This page writes a quote request for you to send to a tour company.",
    "选好地区、人数和日期，本页会写好询价单，由你发给旅行社。",
    "지역, 인원, 날짜를 고르면 여행사에 보낼 견적 요청서가 만들어집니다.",
    "エリア・人数・日程を選ぶと、旅行会社へ送る見積もり依頼書ができあがります。",
  ],
  s1: ["1. Đoàn của bạn", "1. Your group", "1. 你们的团队", "1. 우리 일행", "1. メンバー"],
  s2: ["2. Đi đâu", "2. Where to", "2. 去哪里", "2. 어디로", "2. 行き先"],
  s3: ["3. Ngày đi", "3. Dates", "3. 日期", "3. 날짜", "3. 日程"],
  s4: ["4. Nhờ công ty lo gì", "4. What you need", "4. 需要安排什么", "4. 필요한 것", "4. お願いしたいこと"],
  adults: ["Người lớn", "Adults", "成人", "어른", "大人"],
  adultsSub: ["từ 12 tuổi", "12 and over", "12 岁及以上", "12세 이상", "12歳以上"],
  kids: ["Trẻ em", "Children", "儿童", "어린이", "子ども"],
  kidsSub: ["dưới 12 tuổi", "under 12", "12 岁以下", "12세 미만", "12歳未満"],
  less: ["Bớt một", "One fewer", "减少一位", "한 명 줄이기", "1人減らす"],
  plus: ["Thêm một", "One more", "增加一位", "한 명 늘리기", "1人増やす"],
  fit: ["Vừa đoàn: {x}.", "Fits your group: {x}.", "适合人数：{x}。", "인원에 맞는 차량: {x}.", "人数に合う車：{x}。"],
  coach: ["{n} xe {s} chỗ", "{n} × {s}-seat vehicle", "{s} 座车 {n} 辆", "{s}인승 {n}대", "{s}人乗り {n}台"],
  fare: [
    "Ở Đà Lạt thuê có tài xế khoảng {a} – {b} triệu đồng một ngày, theo {src}.",
    "In Da Lat that is about {a}–{b} million VND a day with a driver, according to {src}.",
    "在大叻，含司机每天约 {a}–{b} 万越南盾，参考 {src}。",
    "달랏에서는 기사 포함 하루 약 {a}만~{b}만 동입니다. 참고: {src}",
    "ダラットでは運転手付きで1日およそ{a}万〜{b}万ドンです。参考：{src}",
  ],
  fareSrc: [
    "bảng giá Lâm Đồng Tours cập nhật 3/6/2026", "the Lâm Đồng Tours price list updated on 3 June 2026",
    "Lâm Đồng Tours 2026 年 6 月 3 日更新的价目表", "Lâm Đồng Tours 가격표(2026년 6월 3일 업데이트)", "Lâm Đồng Tours の料金表（2026年6月3日更新）",
  ],
  pick: ["Chọn theo thứ tự muốn đi", "Tap them in the order you want to go", "按想去的顺序点选", "가고 싶은 순서대로 누르세요", "行きたい順に選んでください"],
  other: ["Thêm vùng khác", "Add another region", "添加其他地区", "다른 지역 추가", "ほかのエリアを追加"],
  full: ["Đã đủ {n} vùng, bỏ bớt một vùng rồi chọn thêm.", "That is {n} regions already. Remove one to add another.", "已选 {n} 个地区，请先去掉一个再添加。", "이미 {n}개 지역을 골랐습니다. 하나를 빼고 추가하세요.", "すでに {n} エリアを選んでいます。1 つ外してから追加してください。"],
  one: [
    "Đi từ hai vùng trở lên thì nên để một công ty lo cả chuyến. Chặng đầu trễ thì họ tự dời chặng sau, có chuyện bạn chỉ cần gọi một nơi.",
    "For two or more regions, let one company run the whole trip. If the first leg runs late they move the next one, and you only have one number to call.",
    "去两个以上地区时，最好由一家公司负责全程。前一段晚点，他们会调整后一段，有事也只需联系一家。",
    "두 지역 이상이면 한 회사에 전체 일정을 맡기는 편이 좋습니다. 앞 구간이 늦어져도 그 회사가 다음 구간을 조정하고, 연락할 곳도 한 군데뿐입니다.",
    "2 エリア以上なら、全行程を 1 社に任せるのがおすすめです。前の区間が遅れても次の区間を調整してもらえ、連絡先も 1 か所で済みます。",
  ],
  go: ["Ngày đi", "Start", "出发", "가는 날", "行き"],
  back: ["Ngày về", "End", "返回", "돌아오는 날", "帰り"],
  wrong: ["Ngày về đang trước ngày đi.", "The end date is before the start date.", "返回日期早于出发日期。", "돌아오는 날이 가는 날보다 빠릅니다.", "帰りの日が行きの日より前になっています。"],
  flex: ["Đổi ngày được nếu rẻ hơn", "Dates can move if it is cheaper", "如果更便宜，日期可以调整", "더 저렴하면 날짜를 바꿀 수 있음", "安くなるなら日程を変えられる"],
  budget: ["Ngân sách một người", "Budget per person", "每人预算", "1인 예산", "1人あたりの予算"],
  opt: ["Không bắt buộc", "Optional", "选填", "선택 사항", "任意"],
  dong: ["đ", "VND", "越南盾", "동", "ドン"],
  note: ["Ghi thêm", "Anything else", "其他说明", "추가로 적을 내용", "そのほか"],
  notePh: ["Ví dụ: 2 cô lớn tuổi đi chậm, 3 người ăn chay", "For example: 2 older guests who walk slowly, 3 vegetarians", "例如：2 位长者走得慢，3 人吃素", "예: 걸음이 느린 어르신 2명, 채식 3명", "例：ゆっくり歩く年配の方 2 名、ベジタリアン 3 名"],

  sheet: ["Phiếu hỏi giá", "Quote request", "询价单", "견적 요청서", "見積もり依頼書"],
  rGroup: ["Đoàn", "Group", "团队", "일행", "グループ"],
  rWhere: ["Đi", "Where", "目的地", "목적지", "行き先"],
  rWhen: ["Ngày", "Dates", "日期", "날짜", "日程"],
  rNeed: ["Cần", "Needs", "需要", "필요한 것", "希望"],
  rMoney: ["Ngân sách", "Budget", "预算", "예산", "予算"],
  nAdults: ["{n} người lớn", "{n} adults", "{n} 位成人", "어른 {n}명", "大人 {n} 名"],
  nKids: ["{n} trẻ em", "{n} children", "{n} 名儿童", "어린이 {n}명", "子ども {n} 名"],
  each: ["{x}đ một người", "{x} VND per person", "每人 {x} 越南盾", "1인 {x}동", "1人 {x} ドン"],
  span: ["{a} đến {b} ({d} ngày {n} đêm)", "{a} to {b} ({d} days, {n} nights)", "{a} 至 {b}（{d} 天 {n} 晚）", "{a} ~ {b} ({n}박 {d}일)", "{a} 〜 {b}（{n} 泊 {d} 日）"],
  dayTrip: ["{a}, đi về trong ngày", "{a}, one day", "{a}，当天往返", "{a}, 당일", "{a}、日帰り"],
  none: ["chưa chọn", "not chosen yet", "尚未选择", "아직 선택 안 함", "未選択"],
  ask: ["Nhờ công ty trả lời giúp", "Please tell us", "请贵公司答复", "다음을 알려 주세요", "次の点を教えてください"],
  made: ["Soạn trên Dạo Việt", "Written with Dạo Việt", "由 Dạo Việt 生成", "Dạo Việt에서 작성", "Dạo Việt で作成"],
  copy: ["Chép phiếu", "Copy", "复制", "복사", "コピー"],
  copyVi: ["", "Copy in Vietnamese", "复制越南语版", "베트남어로 복사", "ベトナム語でコピー"],
  share: ["Gửi qua ứng dụng", "Share", "分享", "공유", "共有"],
  print: ["In", "Print", "打印", "인쇄", "印刷"],
  copied: ["Đã chép. Dán vào Zalo, Messenger hoặc email để gửi.", "Copied. Paste it into a chat or an email.", "已复制，可粘贴到聊天或邮件中发送。", "복사했습니다. 메신저나 이메일에 붙여 넣으세요.", "コピーしました。メッセージやメールに貼り付けて送ってください。"],
  failed: ["Chưa chép được. Bôi đen phiếu rồi chép tay giúp nhé.", "Could not copy. Please select the text and copy it.", "无法复制，请选中文字后手动复制。", "복사하지 못했습니다. 글을 선택해 직접 복사해 주세요.", "コピーできませんでした。文字を選んで手動でコピーしてください。"],
  own: ["Trang không gửi phiếu đi đâu. Bạn tự gửi cho công ty mình chọn.", "Nothing is sent from this page. You send it to the company you choose.", "本页不会发送任何内容，由你自己发给选好的公司。", "이 페이지에서는 아무것도 전송되지 않습니다. 원하는 회사에 직접 보내세요.", "このページから送信はされません。選んだ会社へご自身で送ってください。"],
  check: [
    "Chưa quen công ty nào thì tìm theo tỉnh, thành ở {link}, trang tra cứu công ty lữ hành có giấy phép của Cục Du lịch Quốc gia. Tra ở đó trước khi đặt cọc.",
    "Not sure who to ask? {link}, run by the Vietnam National Authority of Tourism, lists licensed tour operators by province. Look a company up there before you pay a deposit.",
    "还不知道找谁？可在越南国家旅游局的 {link} 按省市查找有许可证的旅行社。付订金前请先在那里查询。",
    "어느 회사에 물어볼지 모르겠다면 베트남 국가관광청의 {link}에서 지역별로 허가받은 여행사를 찾아보세요. 계약금을 내기 전에도 꼭 확인하세요.",
    "どこに聞けばよいか分からないときは、ベトナム国家観光局の {link} で、許可を受けた旅行会社を省・市ごとに探せます。予約金を払う前にも確かめてください。",
  ],
};
const KINDS = {
  gd: ["Gia đình", "Family", "家庭", "가족", "家族"],
  ban: ["Nhóm bạn", "Friends", "朋友", "친구", "友だち"],
  lop: ["Lớp, trường", "School", "班级、学校", "학교", "学校"],
  cty: ["Công ty", "Company", "公司", "회사", "会社"],
};
const NEEDS = {
  xe: ["Xe đưa đón", "Transport", "接送用车", "차량", "送迎の車"],
  phong: ["Phòng nghỉ", "Rooms", "住宿", "숙소", "宿泊"],
  an: ["Ăn uống", "Meals", "用餐", "식사", "食事"],
  ve: ["Vé tham quan", "Entrance tickets", "景点门票", "입장권", "入場券"],
  hdv: ["Hướng dẫn viên", "A guide", "导游", "가이드", "ガイド"],
  tb: ["Team building", "Team building", "团队拓展", "팀 빌딩", "チームビルディング"],
  gala: ["Đêm gala", "Gala night", "晚宴", "갈라 디너", "ガラディナー"],
  hop: ["Phòng họp", "Meeting room", "会议室", "회의실", "会議室"],
  hd: ["Hóa đơn công ty", "VAT invoice", "增值税发票", "세금계산서", "VAT インボイス"],
};
const ASKS = [
  ["Tên công ty và số giấy phép lữ hành", "Your company name and tour operator licence number", "公司名称和旅行社许可证号", "회사 이름과 여행업 허가 번호", "会社名と旅行業の許可番号"],
  ["Giá một người lớn, một trẻ em, gồm gì và chưa gồm gì", "Price per adult and per child, and what is and is not included", "每位成人、每名儿童的价格，包含和不包含什么", "어른·어린이 1인 요금과 포함·불포함 내역", "大人・子ども 1 名の料金と、含まれるもの・含まれないもの"],
  ["Lịch từng ngày, tên khách sạn, loại xe", "Day-by-day plan, hotel names and type of vehicle", "每日行程、酒店名称和车型", "일자별 일정, 호텔 이름, 차량 종류", "日ごとの行程、ホテル名、車の種類"],
  ["Cọc bao nhiêu, đổi ngày hoặc hủy thì mất bao nhiêu", "The deposit, and the fee for changing dates or cancelling", "订金多少，改期或取消要付多少", "계약금, 날짜 변경·취소 수수료", "予約金と、日程変更・キャンセル時の料金"],
  ["Có bảo hiểm du lịch không, lúc đi gọi ai khi có chuyện", "Whether travel insurance is included, and who to call during the trip", "是否含旅游保险，途中有事联系谁", "여행자 보험 포함 여부와 여행 중 연락할 담당자", "旅行保険の有無と、旅行中に困ったときの連絡先"],
];
const ASK_LEGS = ["Chặng trước trễ thì chặng sau tính sao, phần phát sinh ai trả", "If one leg is late, what happens to the next one, and who pays the extra cost", "前一段延误时后一段怎么办，多出的费用由谁承担", "앞 구간이 늦어지면 다음 구간은 어떻게 되고, 추가 비용은 누가 내는지", "前の区間が遅れた場合の次の区間の扱いと、追加費用の負担者"];

const PIC = {
  gd: '<circle cx="8" cy="6.6" r="2.6"/><circle cx="16.6" cy="7.6" r="2.2"/><path d="M3.4 20v-4.4c0-2.4 1.8-4 4.6-4s4.6 1.6 4.6 4V20M14.2 13.2c.7-.4 1.5-.6 2.4-.6 2.4 0 4 1.4 4 3.6V20"/>',
  ban: '<circle cx="12" cy="6.4" r="2.6"/><circle cx="5.4" cy="9" r="2"/><circle cx="18.6" cy="9" r="2"/><path d="M7.6 20v-4c0-2.4 1.8-4 4.4-4s4.4 1.6 4.4 4v4M2.8 18v-2.2c0-1.6 1-2.6 2.6-2.6M21.2 18v-2.2c0-1.6-1-2.6-2.6-2.6"/>',
  lop: '<path d="M2.6 9.6 12 5l9.4 4.6L12 14.2 2.6 9.6ZM6.6 11.8v4.4c1.4 1.6 3.2 2.4 5.4 2.4s4-.8 5.4-2.4v-4.4M21.4 9.6v5"/>',
  cty: '<path d="M4 8.4h16V19H4V8.4ZM9 8.4V6.2C9 5.5 9.5 5 10.2 5h3.6c.7 0 1.2.5 1.2 1.2v2.2M4 13h16M12 12v2.4"/>',
};
const pic = (k) => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[k]}</svg>`;

/* ---------- Lựa chọn của khách, đọc từ địa chỉ và ghi lại vào địa chỉ ---------- */
const clamp = (v, lo, hi, or) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : or);
const isoDay = (s) => (/^\d{4}-\d\d-\d\d$/.test(s || "") && !Number.isNaN(Date.parse(s)) ? s : "");
let st = null;
let shown = [];   // các vùng đang hiện thẻ ảnh

function read() {
  const q = new URLSearchParams(location.search);
  const list = (k) => (q.get(k) || "").split(/[.,]/);
  return {
    d: Object.hasOwn(KINDS, q.get("d") || "") ? q.get("d") : "gd",
    n: q.get("n") ? clamp(Number(q.get("n")), 1, MAX_PEOPLE, 15) : 15,
    k: q.get("k") ? clamp(Number(q.get("k")), 0, MAX_PEOPLE, 0) : 0,
    v: [...new Set(list("v"))].filter((id) => regionById(id)).slice(0, MAX_REGIONS),
    ngay: isoDay(q.get("ngay")), ve: isoDay(q.get("ve")), doi: q.get("doi") === "1",
    can: q.has("can") ? Object.keys(NEEDS).filter((k) => list("can").includes(k)) : ["xe", "phong", "an"],
    ns: q.get("ns") ? clamp(Number(q.get("ns")), 0, MONEY_MAX, 0) : 0,
    them: "",
  };
}
function query() {
  const q = new URLSearchParams(location.search);
  const put = (k, v) => (v ? q.set(k, v) : q.delete(k));
  put("d", st.d); put("n", st.n); put("k", st.k); put("v", st.v.join("."));
  put("ngay", st.ngay); put("ve", st.ve); put("doi", st.doi ? "1" : ""); put("ns", st.ns);
  q.set("can", st.can.join("."));
  return q;
}

/* ---------- Tính toán ---------- */
const now = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const nights = () => (st.ngay && st.ve ? Math.round((Date.parse(st.ve) - Date.parse(st.ngay)) / 864e5) : null);

/** Ít xe nhất mà đủ chỗ; cùng số xe thì lấy cách dư ít chỗ nhất. Trả về [[số xe, cỡ xe], …] từ xe lớn xuống xe nhỏ. */
function vehicles(people) {
  let best = null;
  const walk = (i, left, seats, picked) => {
    if (i < 0) { if (!left && seats >= people && (!best || seats < best.seats)) best = { seats, picked }; return; }
    for (let c = left; c >= 0; c--) walk(i - 1, left - c, seats + c * COACHES[i][1], c ? [...picked, [c, i]] : picked);
  };
  walk(COACHES.length - 1, Math.ceil(people / COACHES.at(-1)[1]), 0, []);
  return best.picked;
}
const fmt = (n, at) => new Intl.NumberFormat(LOCALE[at], { maximumFractionDigits: 1 }).format(n);
const dayText = (iso, at) => new Intl.DateTimeFormat(LOCALE[at], { weekday: at ? "short" : "long", day: "numeric", month: at === 1 ? "short" : "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** Chữ thường khi đứng giữa câu; tên viết tắt như VAT giữ nguyên */
const small = (s, at) => (at < 2 && !/^\p{Lu}{2}/u.test(s) ? s.replace(/^./u, (c) => c.toLowerCase()) : s);
/** Nội dung phiếu bằng một thứ tiếng: các dòng [tên, giá trị, còn trống], rồi các câu hỏi */
function sheetOf(lang) {
  const at = LANG_AT[lang] ?? 1, say = (k, x = {}) => Object.entries(x).reduce((s, [a, b]) => s.replace(`{${a}}`, b), T[k][at]);
  const comma = [", ", ", ", "、", ", ", "、"][at], n = nights();
  const heads = [say("nAdults", { n: st.n }).replace(/^1 adults$/, "1 adult"), st.k ? say("nKids", { n: st.k }).replace(/^1 children$/, "1 child") : ""].filter(Boolean);
  const when = !st.ngay ? "" : n === null || n < 0 ? dayText(st.ngay, at)
    : n === 0 ? say("dayTrip", { a: dayText(st.ngay, at) }) : say("span", { a: dayText(st.ngay, at), b: dayText(st.ve, at), d: n + 1, n }).replace("1 nights", "1 night");
  const rows = [
    ["rGroup", [KINDS[st.d][at], ...heads].join(comma)],
    ["rWhere", st.v.map((id) => regionName(regionById(id), lang)).join(" → ")],
    ["rWhen", when ? when + (st.doi ? comma + small(T.flex[at], at) : "") : ""],
    ["rNeed", st.can.map((k, i) => (i ? small(NEEDS[k][at], at) : NEEDS[k][at])).join(comma)],
    ["rMoney", st.ns ? say("each", { x: fmt(st.ns, at) }) : null],
    ["note", st.them.trim() || null],
  ].filter(([, v]) => v !== null).map(([k, v]) => [T[k][at], v || T.none[at], !v]);
  return { at, title: T.sheet[at], rows, asks: [...ASKS, ...(st.v.length > 1 ? [ASK_LEGS] : [])].map((a) => a[at]) };
}
function sheetText(lang) {
  const s = sheetOf(lang), colon = s.at === 2 || s.at === 4 ? "：" : ": ";
  const url = new URL(location.href);
  url.search = query();
  url.searchParams.set("lang", lang);
  url.hash = "";
  return [
    s.title.toUpperCase(), ...s.rows.map(([k, v]) => k + colon + v), "", T.ask[s.at] + colon.trimEnd(),
    ...s.asks.map((a, i) => `${i + 1}. ${a}`), "", `${T.made[s.at]}${colon}${url}`,
  ].join("\n");
}

/* ---------- Vẽ ---------- */
const $ = (id) => document.getElementById(id);
let at = 0, lang = "vi";
const say = (k, x = {}) => Object.entries(x).reduce((s, [a, b]) => s.replace(`{${a}}`, b), T[k][at]);

const counter = (key, name, sub) => `
  <div class="tc-step gr-step" role="group" aria-label="${esc(say(name))}">
    <span><strong>${esc(say(name))}</strong><small>${esc(say(sub))}</small></span>
    <button type="button" data-step="${key}" data-by="-1" aria-label="${esc(say("less"))}">−</button>
    <input id="gr-${key}" data-count="${key}" type="text" inputmode="numeric" maxlength="3" value="${st[key]}" aria-label="${esc(say(name))}">
    <button type="button" data-step="${key}" data-by="1" aria-label="${esc(say("plus"))}">+</button>
  </div>`;

const regionCard = (id) => {
  const r = regionById(id);
  return `
    <label class="tc-place"><input type="checkbox" name="v" value="${id}">
      <span class="tc-place__box">${imgHtml(regionHero(r), "", { tint: r.theme[0], style: "width:100%;height:100%;" })}<span class="tc-place__tick" aria-hidden="true"></span>
      <span class="tc-place__text"><strong>${esc(regionName(r, lang))}</strong></span></span></label>`;
};

function drawPlaces() {
  const box = $("gr-places");
  const want = [...POPULAR, ...st.v.filter((id) => !POPULAR.includes(id))];
  if (want.join() !== shown.join() || !box.childElementCount) {
    shown = want;
    box.innerHTML = want.map(regionCard).join("");
    hydrateImages(box);
  }
  box.querySelectorAll("input").forEach((el) => {
    const i = st.v.indexOf(el.value);
    el.checked = i >= 0;
    el.disabled = i < 0 && st.v.length >= MAX_REGIONS;
    el.nextElementSibling.querySelector(".tc-place__tick").textContent = i >= 0 ? i + 1 : "";
  });
  $("gr-more").disabled = st.v.length >= MAX_REGIONS;
  $("gr-full").textContent = st.v.length >= MAX_REGIONS ? say("full", { n: MAX_REGIONS }) : "";
  $("gr-one").hidden = st.v.length < 2;
}

function drawCars() {
  const box = $("gr-cars");
  box.hidden = !st.can.includes("xe");
  if (box.hidden) return;
  const cars = vehicles(st.n + st.k);
  let html = esc(say("fit", { x: cars.map(([c, i]) => say("coach", { n: c, s: COACHES[i][0] })).join(", ") }));
  if (st.v.includes("da-lat")) {
    const unit = at < 2 ? 1e6 : 1e4, sum = [0, 1].map((j) => cars.reduce((a, [c, i]) => a + c * COACHES[i][2][j], 0) / unit);
    html += ` ${esc(say("fare", { a: fmt(sum[0], at), b: fmt(sum[1], at) })).replace("{src}", `<a href="${esc(SRC.oto[1])}" target="_blank" rel="noreferrer">${esc(T.fareSrc[at])}</a>`)}`;
  }
  box.innerHTML = html;
}

function drawSheet() {
  const s = sheetOf(lang);
  $("gr-rows").innerHTML = s.rows.map(([k, v, empty]) => `<div><dt>${esc(k)}</dt><dd${empty ? ' class="is-none"' : ""}>${esc(v)}</dd></div>`).join("");
  $("gr-asks").innerHTML = s.asks.map((a) => `<li>${esc(a)}</li>`).join("");
}

/** Vẽ lại phần đổi theo lựa chọn; ô đang gõ không bị chạm tới */
function changed() {
  const n = nights(), bad = n !== null && n < 0;
  $("gr-ve").min = st.ngay || now();
  $("gr-date-bad").textContent = bad ? say("wrong") : "";
  document.querySelectorAll("[data-step]").forEach((b) => {
    const v = st[b.dataset.step] + Number(b.dataset.by);
    b.disabled = v < (b.dataset.step === "n" ? 1 : 0) || v > MAX_PEOPLE;
  });
  drawPlaces();
  drawCars();
  drawSheet();
  $("gr-said").textContent = "";
}
const save = () => { history.replaceState(null, "", `?${query()}`); changed(); };

function render() {
  lang = langStore.get();
  at = LANG_AT[lang] ?? 1;
  shown = [];
  document.title = `${T.title[at]} — Dạo Việt`;
  const root = $("group-root");
  const share = typeof navigator.share === "function" && matchMedia("(pointer: coarse)").matches;
  root.innerHTML = `
    <section class="page-head tc-head on-dark">
      ${imgHtml(hero("bai-sao"), "", { cls: "tc-head__pic", eager: true })}
      <div class="wrap">
        <h1 class="page-title">${esc(T.title[at])}</h1>
        <p class="tc-head__sub">${esc(T.lead[at])}</p>
      </div>
    </section>
    <div class="wrap tc gr">
      <form class="tc-main no-print" id="gr-form" autocomplete="off">
        <section>
          <h2 class="font-display">${esc(say("s1"))}</h2>
          <fieldset><legend class="sr-only">${esc(say("rGroup"))}</legend>
            <div class="tc-row gr-kinds">${Object.entries(KINDS).map(([k, x]) => `<label class="tc-opt"><input type="radio" name="d" value="${k}"${st.d === k ? " checked" : ""}><span class="tc-opt__box">${pic(k)}<strong>${esc(x[at])}</strong></span></label>`).join("")}</div>
          </fieldset>
          <div class="tc-steps">${counter("n", "adults", "adultsSub")}${counter("k", "kids", "kidsSub")}</div>
        </section>
        <section>
          <h2 class="font-display">${esc(say("s2"))}</h2>
          <p class="tc-tip">${esc(say("pick"))}</p>
          <div class="tc-places" id="gr-places"></div>
          <label class="gr-more"><span class="sr-only">${esc(say("other"))}</span>
            <select id="gr-more" class="field"><option value="">${esc(say("other"))}</option>${regionOptions("", lang)}</select></label>
          <p class="tc-tip" id="gr-full" role="status"></p>
          <p class="tc-tip tc-honest" id="gr-one" hidden>${esc(say("one"))}</p>
        </section>
        <section>
          <h2 class="font-display">${esc(say("s3"))}</h2>
          <div class="tc-dates">
            <div class="tc-date"><label for="gr-ngay"><strong>${esc(say("go"))}</strong></label><input type="date" id="gr-ngay" min="${now()}" value="${st.ngay}"></div>
            <div class="tc-date"><label for="gr-ve"><strong>${esc(say("back"))}</strong></label><input type="date" id="gr-ve" value="${st.ve}"></div>
          </div>
          <p class="gr-bad" id="gr-date-bad" role="status"></p>
          <div class="gr-chips"><label class="gr-chip"><input type="checkbox" id="gr-doi"${st.doi ? " checked" : ""}><span>${esc(say("flex"))}</span></label></div>
        </section>
        <section>
          <h2 class="font-display">${esc(say("s4"))}</h2>
          <fieldset><legend class="sr-only">${esc(say("s4"))}</legend>
            <div class="gr-chips">${Object.entries(NEEDS).map(([k, x]) => `<label class="gr-chip"><input type="checkbox" name="can" value="${k}"${st.can.includes(k) ? " checked" : ""}><span>${esc(x[at])}</span></label>`).join("")}</div>
          </fieldset>
          <p class="tc-tip" id="gr-cars"></p>
          <div class="gr-fill">
            <label><strong>${esc(say("budget"))}</strong><small>${esc(say("opt"))}</small><span class="tc-money"><input id="gr-ns" inputmode="numeric" maxlength="12" value="${st.ns ? fmt(st.ns, at) : ""}"> ${esc(say("dong"))}</span></label>
            <label><strong>${esc(say("note"))}</strong><small>${esc(say("opt"))}</small><textarea id="gr-them" class="field" rows="2" maxlength="400" placeholder="${esc(say("notePh"))}">${esc(st.them)}</textarea></label>
          </div>
        </section>
      </form>
      <aside class="tc-bill gr-sheet" aria-labelledby="gr-title">
        <div class="tc-bill__top on-dark"><h2 class="font-display" id="gr-title">${esc(say("sheet"))}</h2></div>
        <div class="gr-sheet__body">
          <dl id="gr-rows"></dl>
          <p class="gr-ask">${esc(say("ask"))}</p>
          <ol id="gr-asks"></ol>
          <div class="gr-acts no-print">
            <button type="button" class="btn btn-solid" data-copy="${lang}">${esc(say("copy"))}</button>
            ${lang === "vi" ? "" : `<button type="button" class="btn" data-copy="vi">${esc(say("copyVi"))}</button>`}
            ${share ? `<button type="button" class="btn" id="gr-share">${esc(say("share"))}</button>` : ""}
            <button type="button" class="btn" id="gr-print">${icon("print", 15)} ${esc(say("print"))}</button>
          </div>
          <p class="gr-said no-print" id="gr-said" role="status"></p>
          <p class="gr-small no-print">${esc(say("own"))}</p>
          <p class="gr-small no-print">${esc(say("check")).replace("{link}", `<a href="${REGISTER}" target="_blank" rel="noreferrer">quanlyluhanh.vn</a>`)}</p>
        </div>
      </aside>
    </div>
    ${creditsBlockHtml()}`;
  hydrateImages(root);
  wireCreditsBlock(root);
  changed();
}

/* ---------- Thao tác ---------- */
function toggleRegion(id, on) {
  st.v = on ? [...st.v.filter((x) => x !== id), id].slice(0, MAX_REGIONS) : st.v.filter((x) => x !== id);
  save();
}
const root = $("group-root");
root.addEventListener("click", (e) => {
  const hit = (sel) => e.target.closest(sel);
  const step = hit("[data-step]"), copy = hit("[data-copy]");
  if (step) {
    const key = step.dataset.step;
    st[key] = clamp(st[key] + Number(step.dataset.by), key === "n" ? 1 : 0, MAX_PEOPLE, st[key]);
    $(`gr-${key}`).value = st[key];
    save();
  }
  if (copy) {
    const done = (k) => { $("gr-said").textContent = say(k); };
    if (navigator.clipboard) navigator.clipboard.writeText(sheetText(copy.dataset.copy)).then(() => done("copied"), () => done("failed"));
    else done("failed");
  }
  if (hit("#gr-share")) navigator.share({ title: T.sheet[at], text: sheetText(lang) }).catch(() => {});
  if (hit("#gr-print")) window.print();
});
root.addEventListener("input", (e) => {
  const el = e.target;
  if (el.dataset.count) {
    const v = Number(el.value.replace(/\D/g, ""));
    st[el.dataset.count] = clamp(v, el.dataset.count === "n" ? 1 : 0, MAX_PEOPLE, 0);
    save();
  }
  if (el.id === "gr-ns") {
    st.ns = clamp(Number(el.value.replace(/\D/g, "")), 0, MONEY_MAX, 0);
    el.value = st.ns ? fmt(st.ns, at) : "";
    save();
  }
  if (el.id === "gr-them") { st.them = el.value; drawSheet(); }
});
root.addEventListener("change", (e) => {
  const el = e.target;
  if (el.dataset.count) el.value = st[el.dataset.count];
  if (el.name === "d") { st.d = el.value; save(); }
  if (el.name === "v") toggleRegion(el.value, el.checked);
  if (el.name === "can") { st.can = [...root.querySelectorAll('[name="can"]:checked')].map((x) => x.value); save(); }
  if (el.id === "gr-more" && el.value) { const id = el.value; el.value = ""; if (!st.v.includes(id)) toggleRegion(id, true); }
  if (el.id === "gr-ngay") { st.ngay = isoDay(el.value); save(); }
  if (el.id === "gr-ve") { st.ve = isoDay(el.value); save(); }
  if (el.id === "gr-doi") { st.doi = el.checked; save(); }
});
root.addEventListener("submit", (e) => e.preventDefault());

loadCoreData().then(() => {
  st = read();
  initShell({ active: "group", onLangChange: render });
  render();
}).catch((err) => showLoadError("group-root", "group", err));
