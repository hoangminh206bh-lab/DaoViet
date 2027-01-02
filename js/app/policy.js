// Dạo Việt — trang Chính sách bảo mật (5 ngôn ngữ). Chỉ ghi những gì trang thật sự lưu hoặc gửi đi:
// đổi cách lưu dữ liệu, form liên hệ, nền bản đồ hay phông chữ thì phải sửa cả trang này.
import { esc, loadCoreData } from "./data.js";
import { initShell, showLoadError, t } from "./shell.js";
import { langStore } from "./store.js";

const MAIL = "hoangminh206bh@gmail.com";
const UPDATED = "02/01/2027";
const LANG_AT = { vi: 0, en: 1, zh: 2, ko: 3, ja: 4 };

const T = {
  updated: ["Cập nhật ngày {d}", "Updated {d} (day/month/year)", "更新日期：{d}（日/月/年）", "업데이트: {d} (일/월/년)", "更新日：{d}（日/月/年）"],
  lead: [
    "Dạo Việt không có tài khoản. Trang dùng công cụ tiếp thị liên kết Travelpayouts Drive. Công cụ này có thể ghi nhận lượt xem, lượt bấm, dùng cookie và hiện ưu đãi đặt chỗ. Dưới đây là những gì trang có lưu hoặc có gửi đi.",
    "Dạo Việt has no accounts. The site uses the Travelpayouts Drive affiliate tool, which may record visits and clicks, use cookies and show booking offers. Below is what the site saves or sends.",
    "Dạo Việt 没有账号。本站使用联盟营销工具 Travelpayouts Drive，它可能记录访问和点击、使用 cookie 并显示预订优惠。以下是本站会保存或发送的内容。",
    "Dạo Việt에는 회원 계정이 없습니다. 이 사이트는 제휴 마케팅 도구 Travelpayouts Drive를 사용하며, 이 도구는 방문과 클릭을 기록하고 쿠키를 쓰며 예약 혜택을 표시할 수 있습니다. 저장하거나 전송하는 정보는 아래와 같습니다.",
    "Dạo Việt にはアカウントがありません。本サイトはアフィリエイトツール Travelpayouts Drive を使っており、閲覧やクリックの記録、Cookie の使用、予約特典の表示を行うことがあります。保存・送信する情報は次のとおりです。",
  ],
};

// Mỗi mục: tiêu đề, rồi các đoạn. {mail} thành link thư, {links} thành danh sách chính sách của bên thứ ba.
const PARTS = [
  {
    h: ["Lưu ngay trên máy bạn", "Saved on your own device", "保存在你自己设备上的内容", "내 기기에 저장되는 정보", "お使いの端末に保存されるもの"],
    p: [[
      "Nơi bạn thả tim, nơi bạn đánh dấu đã ghé, ngôn ngữ, giao diện Noel hoặc Tết, lựa chọn giảm chuyển động, các lựa chọn khi nhờ gợi ý, các lựa chọn và số tiền bạn nhập ở trang Đà Lạt (gồm cả tuổi, chiều cao trẻ em, ghi chú riêng tư và các bản nháp hồ sơ chuyến đi), địa danh xem gần nhất ở mỗi vùng và lúc bạn gửi thư lần cuối.",
      "Places you have hearted or marked as visited, your language, the Christmas or Tet look, the reduced motion setting, your choices when asking for suggestions, your choices and entered amounts on the Da Lat trip page (including child age and height, private notes, and saved trip drafts), the last place you viewed in each region, and the time you last sent a message.",
      "你收藏或标记去过的地点、语言、圣诞或春节外观、减少动画设置、推荐时的选择、你在大叻行程预算页面中的选择与填写金额（包括儿童年龄和身高、私人备注以及保存的行程草稿）、每个地区最近看过的地点，以及上次发送留言的时间。",
      "하트를 누르거나 방문으로 표시한 장소, 언어, 크리스마스·설 테마, 동작 줄이기 설정, 추천을 받을 때 고른 조건, 달랏 일정·예산 페이지에서 고른 항목과 입력한 금액(어린이 나이와 키, 개인 메모, 저장한 일정 초안 포함), 지역별로 마지막에 본 장소, 마지막으로 메시지를 보낸 시각입니다.",
      "ハートや訪問済みを付けた場所、言語、クリスマス・テトの表示、動きを減らす設定、おすすめの条件、ダラット旅程・予算ページで選んだ内容と入力した金額（子どもの年齢・身長、プライベートメモ、保存した旅程の下書きを含む）、各地域で最後に見た場所、最後にメッセージを送った時刻です。",
    ], [
      "Tất cả nằm trong bộ nhớ của trình duyệt, Dạo Việt không nhận được. Ghi chú riêng tư không được gắn vào liên kết chia sẻ. Muốn xoá, bạn xoá dữ liệu của trang này trong cài đặt trình duyệt.",
      "All of this stays in your browser and is not sent to us. Private notes are excluded from shared links. To delete it, clear this site's data in your browser settings.",
      "这些内容只存在你的浏览器里，不会发送给我们。私人备注不会附带在分享链接中。如需删除，请在浏览器设置中清除本站数据。",
      "모두 브라우저 안에만 있고 저희에게 전송되지 않습니다. 개인 메모는 공유 링크에 포함되지 않습니다. 지우려면 브라우저 설정에서 이 사이트의 데이터를 삭제하세요.",
      "すべてブラウザの中だけにあり、こちらには送られません。プライベートメモは共有リンクに含まれません。消すときはブラウザの設定でこのサイトのデータを削除してください。",
    ]],
  },
  {
    h: ["Khi bạn gửi thư ở trang Liên hệ", "When you use the contact form", "当你使用联系表单时", "문의 양식을 보낼 때", "お問い合わせフォームを送るとき"],
    p: [[
      "Tên, email, chủ đề và nội dung bạn viết được dịch vụ EmailJS chuyển tới hộp thư Gmail của Dạo Việt. Thông tin này chỉ dùng để đọc và trả lời bạn.",
      "Your name, email, topic and message are passed by the EmailJS service to the Dạo Việt Gmail inbox. They are used only to read and answer your message.",
      "你填写的姓名、邮箱、主题和内容会通过 EmailJS 服务转发到 Dạo Việt 的 Gmail 邮箱，仅用于阅读和回复。",
      "입력한 이름, 이메일, 주제, 내용은 EmailJS 서비스를 거쳐 Dạo Việt의 Gmail로 전달되며, 읽고 답장하는 데에만 씁니다.",
      "お名前、メールアドレス、件名、内容は EmailJS を通じて Dạo Việt の Gmail に届きます。読んで返信するためだけに使います。",
    ]],
  },
  {
    h: ["Vị trí của bạn", "Your location", "你的位置", "내 위치", "位置情報"],
    p: [[
      "Trang chỉ hỏi vị trí khi bạn bấm nút Vị trí của tôi trên bản đồ. Vị trí được dùng ngay trên máy để đặt một chấm lên bản đồ, không lưu lại và không gửi cho Dạo Việt. Khi bản đồ chuyển tới chỗ bạn, trình duyệt tải hình nền của khu vực đó từ dịch vụ bản đồ.",
      "The site asks for your location only when you press My location on the map. It is used on your device to place a dot on the map. It is not saved or sent to us. When the map moves to where you are, your browser downloads the map images of that area from the map service.",
      "只有当你点击地图上的“我的位置”时，本站才会请求位置。位置只在你的设备上用于在地图上标点，不会保存，也不会发送给我们。地图移动到你所在的地方时，浏览器会从地图服务下载该区域的底图。",
      "지도에서 '내 위치'를 눌렀을 때만 위치를 요청합니다. 위치는 기기 안에서 지도에 점을 찍는 데만 쓰이며, 저장하거나 저희에게 보내지 않습니다. 지도가 그곳으로 이동하면 브라우저가 해당 지역의 지도 이미지를 지도 서비스에서 내려받습니다.",
      "地図の「現在地」を押したときだけ位置情報をたずねます。端末の中で地図に点を置くためだけに使い、保存も送信もしません。地図がその場所へ動くと、ブラウザが周辺の地図画像を地図サービスから読み込みます。",
    ]],
  },
  {
    h: ["Các dịch vụ trang đang dùng", "Services this site uses", "本站使用的服务", "이 사이트가 쓰는 서비스", "このサイトが使うサービス"],
    p: [[
      "Để hiện được trang, trình duyệt của bạn tải dữ liệu từ các bên dưới đây. Như khi mở mọi trang web, họ thấy địa chỉ IP và loại trình duyệt của bạn, và làm theo chính sách riêng của họ.",
      "To show the site, your browser loads data from the services below. As with any website, they see your IP address and browser type, and follow their own policies.",
      "为了显示网页，你的浏览器会从以下服务加载数据。和访问任何网站一样，它们能看到你的 IP 地址和浏览器类型，并遵循各自的政策。",
      "페이지를 표시하기 위해 브라우저가 아래 서비스에서 데이터를 불러옵니다. 다른 웹사이트와 마찬가지로 이들은 IP 주소와 브라우저 종류를 볼 수 있으며 각자의 정책을 따릅니다.",
      "ページを表示するため、ブラウザは下のサービスからデータを読み込みます。ほかのサイトと同じく、各サービスには IP アドレスとブラウザの種類が伝わり、それぞれの方針に従って扱われます。",
    ], "{links}", [
      "Bấm vào link ra ngoài, như Google Maps hay trang nguồn, thì bạn theo chính sách của trang đó.",
      "When you follow a link to another site, such as Google Maps or a source page, that site's policy applies.",
      "点击外部链接（如谷歌地图或来源网页）后，适用该网站的政策。",
      "Google 지도나 출처 페이지 같은 외부 링크를 열면 해당 사이트의 정책이 적용됩니다.",
      "Google マップや出典ページなど外部リンクの先では、そのサイトの方針が適用されます。",
    ]],
  },
  {
    h: ["Liên kết tiếp thị", "Affiliate links", "推广链接", "제휴 링크", "アフィリエイトリンク"],
    p: [[
      "Một số liên kết đặt chỗ trên trang là liên kết tiếp thị, kể cả liên kết được Travelpayouts Drive tự đổi. Bạn đặt dịch vụ qua đó thì Dạo Việt có thể nhận hoa hồng. Dạo Việt không thu tiền của bạn; việc đặt và thanh toán diễn ra trên trang của bên bán.",
      "Some booking links on this site are affiliate links, including links that Travelpayouts Drive converts automatically. If you book through them, Dạo Việt may earn a commission. Dạo Việt does not take your money; booking and payment happen on the seller's site.",
      "本站部分预订链接是推广链接，包括 Travelpayouts Drive 自动转换的链接。你通过它们预订时，Dạo Việt 可能获得佣金。Dạo Việt 不向你收款，预订和付款都在商家网站上完成。",
      "이 사이트의 일부 예약 링크는 제휴 링크이며, Travelpayouts Drive가 자동으로 바꾼 링크도 포함됩니다. 이 링크로 예약하시면 Dạo Việt이 수수료를 받을 수 있습니다. Dạo Việt은 돈을 받지 않으며, 예약과 결제는 판매처 사이트에서 이루어집니다.",
      "本サイトの一部の予約リンクはアフィリエイトリンクで、Travelpayouts Drive が自動で置き換えたものも含みます。そこから予約すると Dạo Việt が手数料を受け取ることがあります。Dạo Việt はお金を受け取りません。予約と支払いは販売元のサイトで行います。",
    ]],
  },
  {
    h: ["Hỏi thêm hoặc yêu cầu xoá", "Questions or deletion requests", "咨询或删除请求", "문의 또는 삭제 요청", "お問い合わせ・削除のご依頼"],
    p: [[
      "Bạn muốn Dạo Việt xoá thư đã gửi, hoặc có điều gì chưa rõ, cứ viết tới {mail}.",
      "If you want us to delete a message you sent, or something here is unclear, write to {mail}.",
      "如果你希望我们删除已发送的留言，或对本页有疑问，请写信至 {mail}。",
      "보낸 메시지의 삭제를 원하거나 궁금한 점이 있으면 {mail} 으로 메일을 보내 주세요.",
      "送ったメッセージの削除を希望される場合や、ご不明な点がある場合は {mail} までご連絡ください。",
    ]],
  },
];

const SERVICES = [
  ["GitHub Pages", ["nơi đặt trang web", "hosts this website", "网站托管", "웹사이트 호스팅", "サイトの公開場所"], "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"],
  ["Google Fonts", ["phông chữ", "fonts", "字体", "글꼴", "フォント"], "https://developers.google.com/fonts/faq/privacy"],
  ["OpenFreeMap", ["đường phố trên bản đồ khi phóng gần", "map streets when you zoom in", "放大地图时的街道", "지도를 확대할 때 보이는 거리", "地図を拡大したときの道路"], "https://openfreemap.org/privacy/"],
  ["Travelpayouts", ["liên kết tiếp thị và ưu đãi đặt chỗ", "affiliate links and booking offers", "推广链接和预订优惠", "제휴 링크와 예약 혜택", "アフィリエイトリンクと予約特典"], "https://woolly-hawk-b50.notion.site/How-to-manage-user-data-processed-by-Travelpayouts-Emerald-software-tool-383e3ad2278042fbb65c5b689bbd5c04"],
  ["EmailJS", ["chuyển thư từ form liên hệ", "delivers the contact form", "转发联系表单", "문의 양식 전달", "お問い合わせの送信"], "https://www.emailjs.com/legal/privacy-policy/"],
];

function renderPage() {
  const at = LANG_AT[langStore.get()] ?? 1;
  const links = `<ul>${SERVICES.map(([name, what, url]) => `<li><a href="${esc(url)}" target="_blank" rel="noreferrer">${esc(name)}</a>: ${esc(what[at])}</li>`).join("")}</ul>`;
  const para = (p) => (p === "{links}" ? links : `<p>${esc(p[at]).replace("{mail}", `<a href="mailto:${MAIL}">${MAIL}</a>`)}</p>`);
  document.title = `${t("nav.policy")} — Dạo Việt`;
  document.getElementById("policy-root").innerHTML = `
    <section class="page-head">
      <div class="wrap">
        <p class="eyebrow text-seal">${esc(T.updated[at].replace("{d}", UPDATED))}</p>
        <h1 class="page-title">${esc(t("nav.policy"))}</h1>
        <p class="text-ink-2" style="margin-top:10px;max-width:660px;">${esc(T.lead[at])}</p>
      </div>
    </section>
    <section class="wrap doc">
      ${PARTS.map((s) => `<h2>${esc(s.h[at])}</h2>${s.p.map(para).join("")}`).join("")}
    </section>`;
}

loadCoreData().then(() => {
  initShell({ active: "policy", onLangChange: renderPage });
  renderPage();
}).catch((err) => showLoadError("policy-root", "policy", err));
