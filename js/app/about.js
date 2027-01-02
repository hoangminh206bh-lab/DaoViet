// Dạo Việt — trang Về Dạo Việt (5 ngôn ngữ): ai làm, trang giúp được gì, số liệu và ảnh lấy ở đâu, công ty du lịch gửi gì.
// Đổi đối tác hoặc gỡ link hoa hồng thì phải sửa mục "Có ai trả tiền cho Dạo Việt không" trong cùng lần cập nhật đó.
import { PLACES, REGIONS, esc, hero, loadCoreData, regionById, regionHero } from "./data.js";
import { creditsBlockHtml, hydrateImages, icon, imgHtml, initShell, showLoadError, t, wireCreditsBlock } from "./shell.js";
import { langStore } from "./store.js";

const LANG_AT = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };
const HEAD = "ruong-bac-thang-mu-cang-chai";

const LEAD = [
  "Dạo Việt do một người làm, Hoàng Văn Minh, để bạn tự xếp được chuyến đi của mình.",
  "Dạo Việt is made by one person, Hoàng Văn Minh, so that you can plan your own trip around Vietnam.",
  "Dạo Việt 由 Hoàng Văn Minh 一个人制作，帮你自己安排越南之旅。",
  "Dạo Việt는 Hoàng Văn Minh 한 사람이 만드는 사이트로, 베트남 여행을 직접 짤 수 있게 도와줍니다.",
  "Dạo Việt は Hoàng Văn Minh が一人で作っているサイトです。ベトナムの旅を自分で組み立てるために使ってください。",
];

/* Bốn việc làm được trên trang. only: chỉ hiện ở thứ tiếng đó, not: ẩn ở thứ tiếng đó */
const CARDS = [
  {
    href: "./kham-pha.html", img: () => regionHero(regionById("ha-long")),
    h: ["Chọn nơi muốn tới", "Pick your places", "挑选想去的地方", "가고 싶은 곳 고르기", "行きたい場所を選ぶ"],
    p: [
      "{p} địa danh ở {r} vùng, nơi nào cũng có ảnh, kèm giờ mở cửa và giá vé tìm được.",
      "{p} places in {r} regions, each with photos and the opening hours and prices we could find.",
      "{r} 个地区的 {p} 个地点，都有照片，并附上查到的开放时间和票价。",
      "{r}개 지역 {p}곳의 사진과, 확인된 운영 시간·입장료를 볼 수 있습니다.",
      "{r} エリア・{p} か所の写真と、調べて分かった営業時間・入場料を載せています。",
    ],
  },
  {
    href: "./chuyen-di.html", img: () => regionHero(regionById("hoi-an")),
    h: ["Xem lịch từng ngày", "See day-by-day plans", "查看每天的行程", "하루하루 일정 보기", "一日ごとの予定を見る"],
    p: [
      "Sáng đi đâu, trưa ăn gì, tối ngủ ở đâu. Mỗi vùng có vài kiểu đi.",
      "Where to go in the morning, what to eat at noon, where to sleep. Each region has a few options.",
      "早上去哪里、中午吃什么、晚上住哪里，每个地区都有几种走法。",
      "아침에 어디 가고, 점심에 뭘 먹고, 밤에 어디서 잘지. 지역마다 몇 가지 코스가 있습니다.",
      "朝はどこへ行き、昼に何を食べ、夜はどこに泊まるか。どのエリアにもいくつかの回り方があります。",
    ],
  },
  {
    href: "./da-lat-2-ngay-1-dem.html", only: "vi", img: () => hero("tuyenlam"),
    h: ["Tính tiền chuyến Đà Lạt"],
    p: ["Chọn ngày, số người, chỗ ngủ, nơi ghé. Trang cộng tiền và xếp lịch cho bạn."],
  },
  {
    href: "./ban-do.html", not: "vi", img: () => regionHero(regionById("ninh-binh")),
    h: ["", "Look at the map", "看地图", "지도로 보기", "地図で見る"],
    p: [
      "",
      "See which places are close together and open directions in Google Maps.",
      "看看哪些地方离得近，并用 Google 地图打开路线。",
      "어디가 서로 가까운지 보고 구글 지도로 길을 찾을 수 있습니다.",
      "どこが近いかを見て、Google マップで道順を開けます。",
    ],
  },
  {
    href: "./di-doan.html", img: () => hero("bai-truoc"),
    h: ["Đi cả lớp, cả công ty", "Travel as a big group", "一大群人出行", "여럿이 함께 가기", "大人数で行く"],
    p: [
      "Chọn vùng, số người, ngày đi. Trang soạn phiếu hỏi giá để bạn gửi công ty du lịch.",
      "Choose regions, people and dates. The site writes a quote request you can send to a tour company.",
      "选好地区、人数和日期，本站会写好询价单，你可以发给旅行社。",
      "지역, 인원, 날짜를 고르면 여행사에 보낼 견적 요청서를 만들어 줍니다.",
      "エリア・人数・日程を選ぶと、旅行会社に送る見積もり依頼書ができます。",
    ],
  },
];

/* {credits} và {contact} thành link trong trang */
const PARTS = [
  {
    h: ["Dạo Việt không phải công ty du lịch", "Dạo Việt is not a travel company", "Dạo Việt 不是旅行社", "Dạo Việt는 여행사가 아닙니다", "Dạo Việt は旅行会社ではありません"],
    p: [[
      "Trang không bán tour, không giữ phòng, không nhận tiền của khách. Bạn đặt và trả tiền thẳng cho nơi bán dịch vụ.",
      "We do not sell tours, hold rooms or take money from visitors. You book with the provider and pay them directly.",
      "本站不卖旅游产品，不预留房间，也不收取游客的钱。你直接向服务商预订和付款。",
      "투어를 팔거나 방을 잡아 두거나 여행자에게서 돈을 받지 않습니다. 예약과 결제는 서비스 제공 업체에 직접 하시면 됩니다.",
      "ツアーの販売、部屋の確保、旅行者からの代金の受け取りはしていません。予約も支払いもサービスの提供元へ直接お願いします。",
    ]],
  },
  {
    h: ["Giá và giờ mở cửa lấy từ đâu", "Where prices and opening hours come from", "票价和开放时间从哪里来", "요금과 운영 시간은 어디서 가져오나요", "料金と営業時間の出どころ"],
    p: [[
      "Từ trang của chính nơi đó, trang du lịch địa phương và báo. Hai nơi ghi khác nhau thì theo trang cập nhật gần nhất. Nguồn của từng nơi nằm ở cuối trang nơi đó.",
      "From the place's own website, local tourism sites and news. When two sources differ, we follow the one updated most recently. Each place lists its sources at the bottom of its page.",
      "来自景点自己的网站、当地旅游网站和新闻。两处说法不同时，以更新时间最近的为准。每个地点的来源列在该页底部。",
      "해당 장소의 공식 사이트, 지역 관광 사이트, 뉴스에서 가져옵니다. 내용이 서로 다르면 가장 최근에 업데이트된 쪽을 따릅니다. 각 장소의 출처는 그 페이지 맨 아래에 있습니다.",
      "その場所の公式サイト、地元の観光サイト、ニュースから集めています。内容が食い違うときは、更新が新しいほうに合わせます。出典は各ページの一番下にあります。",
    ], [
      "Giá có thể đổi bất cứ lúc nào, bạn hỏi lại nơi đó trước khi đi nhé.",
      "Prices can change at any time, so please check with the place before you go.",
      "价格随时可能变动，出发前请向景点再确认一次。",
      "요금은 언제든 바뀔 수 있으니 가기 전에 해당 장소에 꼭 확인하세요.",
      "料金はいつでも変わる可能性があります。出かける前に現地へ確認してください。",
    ]],
  },
  {
    h: ["Ảnh trên trang", "Photos on this site", "网站上的照片", "사이트의 사진", "写真について"],
    p: [[
      "Ảnh lấy từ Wikimedia Commons, Flickr, Pexels, Unsplash và vài video có giấy phép cho dùng lại. Tên người chụp và giấy phép nằm ở trang {credits}.",
      "Photos come from Wikimedia Commons, Flickr, Pexels, Unsplash and a few videos whose licences allow reuse. Names and licences are on the {credits} page.",
      "照片来自 Wikimedia Commons、Flickr、Pexels、Unsplash 以及少数许可再利用的视频。作者和许可证见{credits}页面。",
      "사진은 재사용이 허용된 Wikimedia Commons, Flickr, Pexels, Unsplash와 일부 영상에서 가져왔습니다. 작가와 라이선스는 {credits} 페이지에 있습니다.",
      "写真は、再利用が認められている Wikimedia Commons、Flickr、Pexels、Unsplash と一部の動画のものです。撮影者とライセンスは{credits}ページにあります。",
    ]],
  },
  {
    h: ["Có ai trả tiền cho Dạo Việt không", "Does anyone pay Dạo Việt?", "有人付钱给 Dạo Việt 吗", "누군가 Dạo Việt에 돈을 내나요", "Dạo Việt にお金を払っている会社はありますか"],
    p: [[
      "Có thể có. Trang tham gia chương trình tiếp thị liên kết Travelpayouts. Nếu bạn đặt dịch vụ qua liên kết trên trang, Dạo Việt có thể nhận hoa hồng. Dạo Việt không thu tiền của bạn.",
      "It can happen. The site takes part in the Travelpayouts affiliate program. If you book through a link on this site, Dạo Việt may earn a commission. Dạo Việt does not take your money.",
      "可能有。本站参加了 Travelpayouts 联盟营销计划。你通过本站链接预订时，Dạo Việt 可能获得佣金。Dạo Việt 不向你收款。",
      "그럴 수 있습니다. 이 사이트는 Travelpayouts 제휴 프로그램에 참여합니다. 사이트의 링크로 예약하시면 Dạo Việt이 수수료를 받을 수 있습니다. Dạo Việt은 돈을 받지 않습니다.",
      "場合によります。本サイトは Travelpayouts のアフィリエイトプログラムに参加しています。サイトのリンクから予約すると、Dạo Việt が手数料を受け取ることがあります。Dạo Việt はお金を受け取りません。",
    ]],
  },
  {
    h: ["Thấy chỗ nào sai", "Found a mistake?", "发现错误", "틀린 내용을 발견했다면", "間違いを見つけたら"],
    p: [[
      "Nhắn cho Dạo Việt ở trang {contact}, ghi tên nơi đó và chỗ cần sửa.",
      "Tell us on the {contact} page, with the name of the place and what should be fixed.",
      "请在{contact}页面告诉我们地点名称和需要修改的地方。",
      "{contact} 페이지에서 장소 이름과 고칠 부분을 알려 주세요.",
      "{contact}ページから、場所の名前と直すところを教えてください。",
    ]],
  },
];

const FIRM = {
  h: ["Dành cho công ty du lịch", "For tour companies", "致旅行社", "여행사를 위한 안내", "旅行会社の方へ"],
  p: [
    "Công ty có tour ở Việt Nam muốn được giới thiệu trên Dạo Việt thì gửi cho trang mấy thứ này:",
    "If your company runs tours in Vietnam and would like to be listed on Dạo Việt, please send us:",
    "如果贵公司经营越南旅游线路，并希望在 Dạo Việt 上介绍，请发送以下资料：",
    "베트남 투어를 운영하며 Dạo Việt에 소개되기를 원하는 회사는 다음을 보내 주세요.",
    "ベトナムでツアーを運営していて、Dạo Việt での紹介を希望される会社は、次の内容をお送りください。",
  ],
  list: [
    ["Tên công ty và số giấy phép kinh doanh lữ hành", "Company name and tour operator licence number", "公司名称和旅行社经营许可证号", "회사 이름과 여행업 허가 번호", "会社名と旅行業の許可番号"],
    ["Lịch từng ngày, ngày khởi hành, đủ bao nhiêu khách thì chạy", "Day-by-day plan, departure dates and the minimum number of guests", "每日行程、出发日期和最低成团人数", "일자별 일정, 출발일, 최소 출발 인원", "日ごとの行程、出発日、最少催行人数"],
    ["Giá người lớn, trẻ em, đoàn riêng, gồm gì và chưa gồm gì", "Prices for adults, children and private groups, with what is and is not included", "成人、儿童和包团价格，并注明包含与不包含的内容", "성인·어린이·단독 단체 요금과 포함·불포함 내역", "大人・子ども・貸切の料金と、含まれるもの・含まれないもの"],
    ["Đổi ngày, hủy và hoàn tiền tính thế nào", "How date changes, cancellations and refunds work", "改期、取消和退款的办法", "날짜 변경, 취소, 환불 방법", "日程変更・キャンセル・返金の方法"],
    ["Ảnh của công ty để đăng cùng tour", "Your own photos to show with the tour", "用于配合线路展示的公司自有照片", "투어와 함께 실을 회사 사진", "ツアーと一緒に載せる貴社の写真"],
  ],
  end: [
    "Dạo Việt giữ nguyên lịch tour của công ty, ghi tên công ty và số giấy phép để khách tra được. Khách đặt và trả tiền thẳng cho công ty.",
    "We show the tour exactly as your company designed it, with your name and licence number so visitors can look it up. Visitors book with you and pay you directly.",
    "我们会按贵公司设计的行程原样展示，并注明公司名称和许可证号，方便游客查询。游客直接向贵公司预订和付款。",
    "투어는 회사가 만든 일정 그대로 싣고, 여행자가 확인할 수 있도록 회사 이름과 허가 번호를 함께 적습니다. 예약과 결제는 여행자가 회사에 직접 합니다.",
    "ツアーは貴社の行程のまま掲載し、旅行者が確認できるよう会社名と許可番号を添えます。予約と支払いは旅行者から貴社へ直接行われます。",
  ],
  btn: ["Viết cho Dạo Việt", "Write to us", "联系我们", "문의하기", "問い合わせる"],
};

function render() {
  const lang = langStore.get(), at = LANG_AT[lang] ?? 1;
  const fill = (s) => esc(s).replace("{p}", PLACES.length).replace("{r}", REGIONS.length)
    .replace("{credits}", `<a href="./ghi-cong.html">${esc(t("nav.credits"))}</a>`)
    .replace("{contact}", `<a href="./lienhe.html">${esc(t("nav.contact"))}</a>`);
  const cards = CARDS.filter((c) => (!c.only || c.only === lang) && c.not !== lang);
  document.title = t("nav.about");
  const root = document.getElementById("about-root");
  root.innerHTML = `
    <section class="page-head tc-head on-dark">
      ${imgHtml(hero(HEAD), "", { cls: "tc-head__pic", eager: true })}
      <div class="wrap">
        <h1 class="page-title">${esc(t("nav.about"))}</h1>
        <p class="tc-head__sub">${esc(LEAD[at])}</p>
      </div>
    </section>
    <section class="wrap ab-cards">
      ${cards.map((c) => `
      <a class="ab-card" href="${c.href}">
        ${imgHtml(c.img(), "", { cls: "ab-card__img" })}
        <span class="ab-card__text"><strong class="font-display">${esc(c.h[at])}</strong><span>${fill(c.p[at])}</span></span>
      </a>`).join("")}
    </section>
    <section class="wrap ab-parts">
      ${PARTS.map((s) => `<div><h2 class="font-display">${esc(s.h[at])}</h2>${s.p.map((p) => `<p>${fill(p[at])}</p>`).join("")}</div>`).join("")}
    </section>
    <section class="wrap" id="hop-tac">
      <div class="ab-firm on-dark">
        <h2 class="font-display">${esc(FIRM.h[at])}</h2>
        <p>${esc(FIRM.p[at])}</p>
        <ul>${FIRM.list.map((x) => `<li>${esc(x[at])}</li>`).join("")}</ul>
        <p>${esc(FIRM.end[at])}</p>
        <a class="btn btn-solid" href="./lienhe.html?type=partner">${esc(FIRM.btn[at])} ${icon("arrow", 16)}</a>
      </div>
    </section>
    ${creditsBlockHtml()}`;
  hydrateImages(root);
  wireCreditsBlock(root);
}

loadCoreData().then(() => {
  initShell({ active: "about", onLangChange: render });
  render();
  if (location.hash === "#hop-tac") document.getElementById("hop-tac").scrollIntoView();
}).catch((err) => showLoadError("about-root", "about", err));
