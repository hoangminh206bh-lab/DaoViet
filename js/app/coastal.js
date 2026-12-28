// Dạo Việt — Hành trình ven biển Vũng Tàu (Editorial Coastal Journey, 5 languages)
import { esc, loadCoreData } from "./data.js";
import { favBtnHtml, icon, initShell, observeReveals, scrollHint, selectBtnHtml, setTheme, showLoadError, t } from "./shell.js";
import { langStore } from "./store.js";

const SEA_LABELS = {
  vi: "Biển Đông",
  en: "East Sea (Biển Đông)",
  zh: "Biển Đông",
  ko: "Biển Đông (비엔동)",
  ja: "Biển Đông（ビエンドン）",
};

const UI = {
  vi: {
    docTitle: "Hành trình ven biển Vũng Tàu — Dạo Việt",
    kicker: "Vũng Tàu · Hành trình ven biển",
    title: "Từ đỉnh Núi Nhỏ<br>ra biển",
    note: "Cùng nhìn một bán đảo từ ba góc: địa hình nối núi với biển, nhịp sống dọc hai bờ và ký ức của phố biển.",
    ctaMap: "Chọn góc khám phá",
    ctaStart: "Bắt đầu ở Hải đăng",
    geo: ["Núi Nhỏ", "Mũi đá", "Bãi Trước"],
    mapLink: "Bản đồ",
    mapKicker: "Đọc không gian phố biển",
    mapTitle: "Một bán đảo, ba góc nhìn",
    mapProse: "Chọn một chủ đề để làm nổi các điểm trên bản đồ, rồi tiếp tục câu chuyện. Các số chỉ thứ tự nội dung, không phải tuyến đường đề xuất.",
    themeGroupLabel: "Chọn góc khám phá",
    themeStart: "Bắt đầu khám phá",
    mapFineprint: "Vị trí trên bản đồ là gần đúng, không dùng để chỉ đường.",
    mapSourceLink: "Nguồn địa hình",
    mapSvgLabel: "Vị trí tham khảo của 8 địa danh Vũng Tàu",
    viewDetail: "Xem chi tiết",
    nextPrefix: "Tiếp:",
    nextTheme: "Tiếp tục góc nhìn",
    resetTheme: "Chọn góc khám phá khác",
    closingKicker: "Dạo Việt · Đi chậm, nhìn kỹ",
    closingTitle: "Lên kế hoạch cho chuyến đi của bạn.",
    closingPlan: "Lập kế hoạch chuyến đi",
    closingRegion: "Về trang Vũng Tàu",
    creditsTitle: "Nguồn ảnh và bản đồ",
    photoZoom: "Phóng to ảnh",
    themes: {
      all: {
        label: "Toàn cảnh",
        title: "Đọc cả bán đảo",
        copy: "So sánh vùng đồi phía nam, bờ biển mở phía đông và vịnh được ôm phía tây. Hãy để ý nơi kiến trúc và địa hình gặp nhau.",
      },
      ridge: {
        label: "Núi và mũi đá",
        title: "Từ trên cao xuống mép sóng",
        copy: "Ba điểm ở phía nam bán đảo giúp nhìn rõ sự tiếp nối giữa Núi Nhỏ và mũi đá. Hãy so sánh đường chân trời khi nhìn từ trên cao với đường bờ ở thấp hơn.",
      },
      shore: {
        label: "Hai bờ biển",
        title: "Hai mặt của một thành phố biển",
        copy: "Bãi Sau mở ra biển phía đông, còn Bãi Trước nằm bên vịnh phía tây. So sánh cách không gian công cộng, đường dạo và mặt nước gặp nhau ở hai bờ.",
      },
      heritage: {
        label: "Ký ức phố biển",
        title: "Hai lớp ký ức của phố biển",
        copy: "Từ không gian thờ tự của cộng đồng làng biển đến dinh thự trên sườn Núi Lớn: quan sát sự khác biệt giữa mái ngói, sân đình và hàng cửa vòm.",
      },
    },
  },
  en: {
    docTitle: "Vung Tau Coastal Journey — Dạo Việt",
    kicker: "Vung Tau · Coastal journey",
    title: "From Nho Mountain<br>to the sea",
    note: "Read one peninsula from three angles: ridges meeting the water, daily life along two shores, and layers of coastal memory.",
    ctaMap: "Choose a perspective",
    ctaStart: "Start at the Lighthouse",
    geo: ["Nho Mountain", "Rocky Cape", "Front Beach"],
    mapLink: "Map",
    mapKicker: "Reading the peninsula",
    mapTitle: "One peninsula, three perspectives",
    mapProse: "Select a theme to highlight stops on the relief map, then follow the story. Numbers mark reading order, not a verified travel route.",
    themeGroupLabel: "Choose a perspective",
    themeStart: "Start reading",
    mapFineprint: "Locations are approximate; do not use this map for directions.",
    mapSourceLink: "Terrain sources",
    mapSvgLabel: "Reference locations of eight Vung Tau landmarks",
    viewDetail: "View details",
    nextPrefix: "Next:",
    nextTheme: "Continue this perspective",
    resetTheme: "Choose another perspective",
    closingKicker: "Dạo Việt · Travel slowly, look closely",
    closingTitle: "Plan your coastal trip.",
    closingPlan: "Open trip planner",
    closingRegion: "Explore Vung Tau",
    creditsTitle: "Photo and map credits",
    photoZoom: "Zoom photo",
    themes: {
      all: {
        label: "Full peninsula",
        title: "Read the whole peninsula",
        copy: "Compare the southern hills, the open eastern shoreline and the sheltered western bay. Notice where architecture and terrain meet.",
      },
      ridge: {
        label: "Hills & headlands",
        title: "From hilltop to breaking waves",
        copy: "Three stops in the south trace the transition from Nho Mountain down to the rocky cape. Compare the wide horizon above with the coastline below.",
      },
      shore: {
        label: "Two shores",
        title: "Two faces of a coastal city",
        copy: "Back Beach opens onto the eastern sea while Front Beach curves around a western bay. Compare how promenades, squares and water meet on each side.",
      },
      heritage: {
        label: "Coastal memory",
        title: "Two layers of coastal heritage",
        copy: "From the fishing village communal house to the hillside villa on Lon Mountain: compare tiled roofs, courtyards and white arched galleries.",
      },
    },
  },
  zh: {
    docTitle: "头顿海滨之旅 — Dạo Việt",
    kicker: "头顿 · 海滨之旅",
    title: "从小山之巅<br>走向大海",
    note: "从三个角度读懂一座半岛：山海相接的地形、东西两岸的日常节奏，以及海滨城市的历史记忆。",
    ctaMap: "选择探索视角",
    ctaStart: "从灯塔开始",
    geo: ["小山", "海角礁石", "前滩"],
    mapLink: "地图",
    mapKicker: "读懂海滨空间",
    mapTitle: "一座半岛，三种视角",
    mapProse: "选择一个主题在地形图上高亮对应地点，再继续阅读。编号仅表示阅读顺序，并非推荐或核实路线。",
    themeGroupLabel: "选择探索视角",
    themeStart: "开始阅读",
    mapFineprint: "地图位置为大致位置，请勿用于导航。",
    mapSourceLink: "地形图来源",
    mapSvgLabel: "头顿八处地标参考位置",
    viewDetail: "查看详情",
    nextPrefix: "下一站：",
    nextTheme: "继续此视角",
    resetTheme: "换一个视角",
    closingKicker: "Dạo Việt · 慢慢走，仔细看",
    closingTitle: "为你的行程做计划。",
    closingPlan: "打开行程规划",
    closingRegion: "返回头顿页面",
    creditsTitle: "图片与地图署名来源",
    photoZoom: "放大图片",
    themes: {
      all: {
        label: "半岛全景",
        title: "纵览整座半岛",
        copy: "对照南部的山丘、东侧开阔的海岸与西侧被环抱的海湾，留意建筑与地形相遇的方式。",
      },
      ridge: {
        label: "山丘与海角",
        title: "从高处走向浪边",
        copy: "半岛南端的三处地点勾勒出小山延伸至岩石海角的层次，对比高处海天一色与低处海岸线。",
      },
      shore: {
        label: "东西两岸",
        title: "海滨城市的双面",
        copy: "后滩面向东侧开阔海面，前滩依偎西侧海湾，对比两岸公共空间、步道与水面的关系。",
      },
      heritage: {
        label: "海滨记忆",
        title: "海城的两层历史记忆",
        copy: "从渔村社群的祭祀空间到大山坡上的法式别墅，观察红瓦、庭院与拱廊之间的差异。",
      },
    },
  },
  ko: {
    docTitle: "붕따우 해안 여정 — Dạo Việt",
    kicker: "붕따우 · 해안 여정",
    title: "누이뇨 정상에서<br>바다로",
    note: "한 반도를 세 가지 시선으로 읽습니다. 산과 바다가 이어지는 지형, 두 해안의 일상, 그리고 해안 도시의 기억.",
    ctaMap: "탐방 시선 고르기",
    ctaStart: "등대에서 시작",
    geo: ["누이뇨 산", "바위 곶", "프론트 비치"],
    mapLink: "지도",
    mapKicker: "해안 공간 읽기",
    mapTitle: "하나의 반도, 세 가지 시선",
    mapProse: "주제를 선택해 지형도 위의 지점을 강조한 뒤 이야기를 이어가세요. 번호는 읽기 순서이며 검증된 이동 경로가 아닙니다.",
    themeGroupLabel: "탐방 시선 고르기",
    themeStart: "탐방 시작",
    mapFineprint: "지도의 위치는 대략적이므로 길 안내용으로 쓰지 마세요.",
    mapSourceLink: "지형 출처",
    mapSvgLabel: "붕따우 8곳 참고 위치",
    viewDetail: "자세히 보기",
    nextPrefix: "다음:",
    nextTheme: "이 시선 이어 보기",
    resetTheme: "다른 시선 고르기",
    closingKicker: "Dạo Việt · 천천히 걷고 자세히 바라보기",
    closingTitle: "나만의 여행 일정을 세워 보세요.",
    closingPlan: "여행 일정 계획",
    closingRegion: "붕따우 페이지로",
    creditsTitle: "사진 및 지도 출처",
    photoZoom: "사진 확대",
    themes: {
      all: {
        label: "반도 전체",
        title: "반도 전체 읽기",
        copy: "남쪽 구릉지, 동쪽의 열린 해변, 서쪽의 아늑한 만을 비교하며 건축과 지형이 만나는 지점을 살펴보세요.",
      },
      ridge: {
        label: "산과 바위 곶",
        title: "정상에서 파도 끝까지",
        copy: "반도 남단의 세 지점은 누이뇨 산과 바위 곶의 이어짐을 보여 줍니다. 위에서 본 수평선과 아래쪽 해안선을 비교해 보세요.",
      },
      shore: {
        label: "두 해안",
        title: "해안 도시의 두 얼굴",
        copy: "백 비치는 동쪽 바다로 열려 있고, 프론트 비치는 서쪽 만을 감싸고 있습니다. 두 해안의 산책로와 광장이 물과 만나는 방식을 비교하세요.",
      },
      heritage: {
        label: "해안 도시의 기억",
        title: "두 겹의 해안 유산",
        copy: "어촌 마을의 제례 공간에서 누이런 산비탈의 별장까지, 기와지붕과 마당, 흰 아치 창문의 차이를 살펴보세요.",
      },
    },
  },
  ja: {
    docTitle: "ブンタウ海辺の旅 — Dạo Việt",
    kicker: "ブンタウ · 海辺の旅",
    title: "ヌイニョの頂から<br>海へ",
    note: "一つの半島を三つの視点で読み解きます。山と海をつなぐ地形、二つの海岸の暮らし、そして港町の記憶。",
    ctaMap: "視点を選ぶ",
    ctaStart: "灯台から始める",
    geo: ["ヌイニョ山", "岩の岬", "フロントビーチ"],
    mapLink: "地図",
    mapKicker: "港町の空間を読む",
    mapTitle: "一つの半島、三つの視点",
    mapProse: "テーマを選ぶと地形図上のスポットが際立ちます。番号は読み進める順序であり、検証済みの移動ルートではありません。",
    themeGroupLabel: "視点を選ぶ",
    themeStart: "読み始める",
    mapFineprint: "地図上の位置はおおよそのもので、道案内には使えません。",
    mapSourceLink: "地形データの出典",
    mapSvgLabel: "ブンタウ8か所の参考位置",
    viewDetail: "詳細を見る",
    nextPrefix: "次へ：",
    nextTheme: "この視点を続ける",
    resetTheme: "別の視点を選ぶ",
    closingKicker: "Dạo Việt · ゆっくり歩き、じっくり見る",
    closingTitle: "旅の計画を立てましょう。",
    closingPlan: "旅程プランナーを開く",
    closingRegion: "ブンタウのページへ",
    creditsTitle: "写真と地図の出典",
    photoZoom: "写真を拡大",
    themes: {
      all: {
        label: "半島全体",
        title: "半島全体を読む",
        copy: "南部の丘陵、東の開けた海岸、西の穏やかな湾を見比べながら、建築と地形が出会う場所を探します。",
      },
      ridge: {
        label: "山と岩の岬",
        title: "高台から波打ち際へ",
        copy: "半島南部の3か所はヌイニョ山から岩の岬への連なりを伝えます。高台からの水平線と低い海岸線を比べてみてください。",
      },
      shore: {
        label: "二つの海岸",
        title: "海辺の街の二つの表情",
        copy: "バックビーチは東の海に開き、フロントビーチは西の湾を抱きます。両岸の広場や遊歩道と海との距離感を比べましょう。",
      },
      heritage: {
        label: "海辺の記憶",
        title: "港町の二層の記憶",
        copy: "漁村の信仰空間からヌイロン山腹の洋館まで。瓦屋根と中庭、白いアーチ窓の違いに注目してみてください。",
      },
    },
  },
};

const THEME_IDS = {
  all: ["hai-dang", "tuong-chua", "nghinh-phong", "bai-sau", "tam-thang", "thang-tam", "bai-truoc", "bach-dinh"],
  ridge: ["hai-dang", "tuong-chua", "nghinh-phong"],
  shore: ["bai-sau", "tam-thang", "bai-truoc"],
  heritage: ["thang-tam", "bach-dinh"],
};

const CHAPTERS = [
  {
    id: "hai-dang",
    placeId: "hai-dang-vung-tau",
    num: 1,
    cx: 151.86,
    cy: 430.71,
    layout: "split",
    img: "images/vung-tau/hai-dang-2012.webp",
    w: 1200,
    h: 1600,
    copy: {
      vi: {
        nav: "Hải đăng",
        kicker: "Trên cao · Núi Nhỏ",
        title: "Ngọn đèn trên núi",
        place: "Hải đăng Vũng Tàu",
        prose: "Từ chân tháp nhìn lên, thân tháp trắng nổi bật trên nền trời. Rời tầm mắt khỏi ngọn đèn, sườn Núi Nhỏ mở ra những khoảng nhìn xuống thành phố biển.",
        caption: "Hải đăng Vũng Tàu",
        alt: "Tháp trắng Hải đăng Vũng Tàu nhìn từ chân tháp; ảnh tư liệu năm 2012.",
      },
      en: {
        nav: "Lighthouse",
        kicker: "High ground · Nho Mountain",
        title: "A beacon on the hill",
        place: "Vung Tau Lighthouse",
        prose: "Standing at the base, the white tower rises sharply against the sky. Looking away from the lantern, the slopes of Nho Mountain open onto views across the coastal city.",
        caption: "Vung Tau Lighthouse",
        alt: "White tower of Vung Tau Lighthouse seen from its base; archive photo from 2012.",
      },
      zh: {
        nav: "灯塔",
        kicker: "高处 · 小山",
        title: "山巅灯塔",
        place: "头顿灯塔",
        prose: "从塔底仰望，白色塔身在天空映衬下格外醒目。移开目光，小山山坡向海滨城市铺展开层层视野。",
        caption: "头顿灯塔",
        alt: "从塔底仰望头顿白色灯塔；2012年资料照片。",
      },
      ko: {
        nav: "등대",
        kicker: "높은 곳 · 누이뇨 산",
        title: "산 위의 등불",
        place: "붕따우 등대",
        prose: "탑 아래에서 올려다보면 흰 탑신이 하늘 위로 선명히 솟아 있습니다. 시선을 돌리면 누이뇨 산비탈 너머로 해안 도시가 펼쳐집니다.",
        caption: "붕따우 등대",
        alt: "아래에서 올려다본 붕따우 흰 등대; 2012년 자료 사진.",
      },
      ja: {
        nav: "灯台",
        kicker: "高台 · ヌイニョ山",
        title: "山の灯り",
        place: "ブンタウ灯台",
        prose: "塔の足元から見上げると、白い塔身が空にくっきりと浮かびます。視線を移せば、ヌイニョ山の斜面から海辺の街並みが開けます。",
        caption: "ブンタウ灯台",
        alt: "足元から見上げたブンタウ灯台の白い塔、2012年撮影。",
      },
    },
  },
  {
    id: "tuong-chua",
    placeId: "tuong-chua-kito-vua",
    num: 2,
    cx: 234.25,
    cy: 521.98,
    layout: "flip",
    img: "images/vung-tau/tuong-chua-tu-lieu.webp",
    w: 800,
    h: 1200,
    copy: {
      vi: {
        nav: "Tượng Chúa",
        kicker: "Trên đỉnh Núi Nhỏ",
        title: "Tượng Chúa Kitô Vua",
        place: "Đỉnh Núi Nhỏ · Vũng Tàu",
        prose: "Từ những bậc đá trên sườn núi, góc nhìn dần mở ra về phía biển. Đây cũng là nơi hành hương: hãy giữ yên tĩnh và xem nội quy trước khi lên tượng.",
        caption: "Tượng Chúa Kitô Vua",
        alt: "Tượng Chúa Kitô Vua giữa cây cỏ trên đồi.",
      },
      en: {
        nav: "Christ Statue",
        kicker: "Summit of Nho Mountain",
        title: "Christ the King Statue",
        place: "Nho Mountain · Vung Tau",
        prose: "Stone steps climb the hillside as the view opens gradually toward the sea. This is also a pilgrimage site: keep quiet and check visitor guidelines before ascending.",
        caption: "Christ the King Statue",
        alt: "Christ the King Statue surrounded by greenery on the hill.",
      },
      zh: {
        nav: "基督山雕像",
        kicker: "小山之巅",
        title: "耶稣君王像",
        place: "小山山顶 · 头顿",
        prose: "沿着山坡石阶向上，面朝大海的视野逐渐开阔。此处亦为朝圣地，请保持安静并在登顶前留意参观规定。",
        caption: "耶稣君王像",
        alt: "小山草木间的耶稣君王像。",
      },
      ko: {
        nav: "예수상",
        kicker: "누이뇨 정상",
        title: "그리스도 왕 상",
        place: "누이뇨 산 · 붕따우",
        prose: "산비탈의 돌계단을 오를수록 바다를 향한 시야가 넓어집니다. 순례지이기도 하니 조용히 머물고 오르기 전 관람 규정을 확인하세요.",
        caption: "그리스도 왕 상",
        alt: "언덕의 수풀 사이에 선 그리스도 왕 상.",
      },
      ja: {
        nav: "キリスト像",
        kicker: "ヌイニョ山頂",
        title: "キリスト王像",
        place: "ヌイニョ山 · ブンタウ",
        prose: "斜面の石段を登るにつれて海への視界が開けます。巡礼の場でもあるため、静かに過ごし、上る前に見学の決まりを確認してください。",
        caption: "キリスト王像",
        alt: "丘の緑の中に立つキリスト王像。",
      },
    },
  },
  {
    id: "nghinh-phong",
    placeId: "mui-nghinh-phong",
    num: 3,
    cx: 224.65,
    cy: 594.41,
    layout: "wide",
    img: "images/vung-tau/mui-nghinh-phong-2026.webp",
    w: 1600,
    h: 900,
    copy: {
      vi: {
        nav: "Nghinh Phong",
        kicker: "Nơi đất gặp biển",
        title: "Mũi Nghinh Phong",
        place: "Mũi đá phía nam bán đảo",
        prose: "Tầm nhìn mở ra theo đường bờ: đất nhô về phía biển, sóng trắng đứt thành từng vệt trên dải đá. Đây là lúc nhìn đường nét của bờ, không chỉ nhìn ra chân trời.",
        caption: "Mũi Nghinh Phong",
        alt: "Đường bờ đá và bãi cát dưới chân Mũi Nghinh Phong nhìn từ trên cao.",
      },
      en: {
        nav: "Nghinh Phong",
        kicker: "Where land meets sea",
        title: "Nghinh Phong Cape",
        place: "Southern rocky headland",
        prose: "The view follows the coastline: rock juts into the water and white surf breaks in ribbons across the boulders. Look at the shape of the shore, not only the horizon.",
        caption: "Nghinh Phong Cape",
        alt: "Rocky shoreline and sandy cove below Nghinh Phong Cape seen from above.",
      },
      zh: {
        nav: "迎风海角",
        kicker: "陆海相接之处",
        title: "迎风海角",
        place: "半岛南端岩角",
        prose: "视野沿海岸展开：陆地探向海面，白色浪花在礁石带间碎成条纹。在这里不仅望向地平线，更能读出岸线的轮廓。",
        caption: "迎风海角",
        alt: "从高处俯瞰迎风海角脚下的礁石岸线与沙滩。",
      },
      ko: {
        nav: "응인퐁 곶",
        kicker: "땅과 바다가 만나는 곳",
        title: "응인퐁 곶",
        place: "반도 남단의 바위 곶",
        prose: "시야가 해안선을 따라 열립니다. 땅이 바다로 뻗고 흰 파도가 바위띠 위로 부서집니다. 수평선뿐 아니라 해안의 윤곽을 바라보는 순간입니다.",
        caption: "응인퐁 곶",
        alt: "위에서 내려다본 응인퐁 곶 아래의 바위 해안과 모래사장.",
      },
      ja: {
        nav: "ギンフォン岬",
        kicker: "陸と海の接点",
        title: "ギンフォン岬",
        place: "半島南端の岩岬",
        prose: "視界が海岸線に沿って開きます。陸が海へ突き出し、白波が岩場に筋を描きます。水平線だけでなく、岸の輪郭そのものを眺める場所です。",
        caption: "ギンフォン岬",
        alt: "上空から見たギンフォン岬の岩場と砂浜。",
      },
    },
  },
  {
    id: "bai-sau",
    placeId: "bai-sau",
    num: 4,
    cx: 371.84,
    cy: 327.9,
    layout: "wide",
    img: "images/vung-tau/bai-sau-2023.webp",
    w: 1280,
    h: 960,
    copy: {
      vi: {
        nav: "Bãi Sau",
        kicker: "Dọc bờ biển phía đông",
        title: "Bãi Sau",
        place: "Bờ biển Thùy Vân",
        prose: "Ở phía biển mở, bãi cát và những mỏm đá gần Hòn Bà tạo nên hai nhịp rất khác nhau. Ảnh tư liệu ghi lại một góc bờ trước đợt chỉnh trang Thùy Vân; xem thông tin điểm đến trước khi ghé.",
        caption: "Bãi Sau",
        alt: "Bờ biển Bãi Sau gần Hòn Bà, Vũng Tàu.",
      },
      en: {
        nav: "Back Beach",
        kicker: "Along the eastern shore",
        title: "Back Beach (Bãi Sau)",
        place: "Thuy Van shoreline",
        prose: "Facing the open eastern water, the sandy stretch and rocky outcrops near Hon Ba create two contrasting rhythms. This 2023 archive photo predates the Thuy Van waterfront renewal; check current conditions before visiting.",
        caption: "Back Beach",
        alt: "Back Beach shoreline near Hon Ba in Vung Tau.",
      },
      zh: {
        nav: "后滩",
        kicker: "东侧开阔海岸",
        title: "后滩",
        place: "垂云海岸",
        prose: "面向东侧开阔海域，长滩细沙与婆岛附近的礁石形成两种截然不同的节奏。资料照摄于垂云海滨整修前，出行前请查看最新信息。",
        caption: "后滩",
        alt: "头顿婆岛附近的后滩海岸。",
      },
      ko: {
        nav: "백 비치",
        kicker: "동쪽 해안을 따라",
        title: "백 비치 (바이사우)",
        place: "투이번 해안",
        prose: "열린 동쪽 바다를 마주한 모래사장과 혼바 인근 바위 지대가 서로 다른 리듬을 만듭니다. 2023년 자료 사진은 투이번 해변 정비 이전의 모습입니다.",
        caption: "백 비치",
        alt: "붕따우 혼바 인근 백 비치 해안.",
      },
      ja: {
        nav: "バックビーチ",
        kicker: "東側の海岸沿い",
        title: "バックビーチ（バイサウ）",
        place: "トゥイヴァン海岸",
        prose: "東の開けた海に向かい、砂浜とホンバー付近の岩場が異なる表情を見せます。2023年の記録写真はトゥイヴァン通り整備前の様子です。",
        caption: "バックビーチ",
        alt: "ブンタウのホンバー付近のバックビーチ海岸。",
      },
    },
  },
  {
    id: "tam-thang",
    placeId: "thap-quang-truong-tam-thang",
    num: 5,
    cx: 388.14,
    cy: 294.67,
    layout: "split",
    img: "images/vung-tau/tam-thang-2026.webp",
    w: 1600,
    h: 1200,
    copy: {
      vi: {
        nav: "Tam Thắng",
        kicker: "Phố gặp biển · Thùy Vân",
        title: "Tháp và Quảng trường Tam Thắng",
        place: "Quảng trường ven Bãi Sau",
        prose: "Những trụ trắng của Tháp Tam Thắng đứng giữa không gian quảng trường. Nhìn từ phía phố rồi từ phía biển sẽ thấy dáng công trình thay đổi theo góc nhìn.",
        caption: "Tháp và Quảng trường Tam Thắng",
        alt: "Tháp Tam Thắng nhìn từ phía quảng trường Vũng Tàu.",
      },
      en: {
        nav: "Tam Thang",
        kicker: "City meets sea · Thuy Van",
        title: "Tam Thang Tower & Square",
        place: "Waterfront plaza at Back Beach",
        prose: "The white columns of Tam Thang Tower anchor the open square. View it from the street side and then from the ocean side to see how its silhouette shifts.",
        caption: "Tam Thang Tower & Square",
        alt: "Tam Thang Tower viewed from the public square in Vung Tau.",
      },
      zh: {
        nav: "三胜塔广场",
        kicker: "街市入海 · 垂云",
        title: "三胜塔与广场",
        place: "后滩海滨广场",
        prose: "三胜塔的白色立柱伫立于开阔广场中央。先从街道一侧看，再绕到海边回望，建筑轮廓会随视角变换。",
        caption: "三胜塔与广场",
        alt: "从头顿广场一侧拍摄的三胜塔。",
      },
      ko: {
        nav: "땀탕 광장",
        kicker: "거리와 바다가 만나는 곳 · 투이번",
        title: "땀탕 탑과 광장",
        place: "백 비치 해변 광장",
        prose: "땀탕 탑의 흰 기둥들이 넓은 광장 한가운데 서 있습니다. 거리 쪽과 바다 쪽에서 번갈아 바라보면 건축의 윤곽이 다르게 보입니다.",
        caption: "땀탕 탑과 광장",
        alt: "붕따우 광장 쪽에서 바라본 땀탕 탑.",
      },
      ja: {
        nav: "タムタン広場",
        kicker: "街と海が出会う場所 · トゥイヴァン",
        title: "タムタン塔と広場",
        place: "バックビーチ海辺広場",
        prose: "タムタン塔の白い柱が広々とした広場に立ちます。街側からと海側から見比べると、角度によって造形が変化して見えます。",
        caption: "タムタン塔と広場",
        alt: "ブンタウの広場から見たタムタン塔。",
      },
    },
  },
  {
    id: "thang-tam",
    placeId: "dinh-than-thang-tam",
    num: 6,
    cx: 217.3,
    cy: 355.92,
    layout: "flip",
    img: "images/vung-tau/dinh-thang-tam-2016.webp",
    w: 1600,
    h: 901,
    copy: {
      vi: {
        nav: "Đình Thắng Tam",
        kicker: "Nhịp sống làng biển",
        title: "Đình thần Thắng Tam",
        place: "Không gian tín ngưỡng ven biển",
        prose: "Qua sân và những mái ngói, câu chuyện của cư dân làng biển hiện ra qua không gian tín ngưỡng. Đây là nơi thờ tự đang hoạt động; ghé với sự tôn trọng và giữ yên tĩnh.",
        caption: "Đình thần Thắng Tam",
        alt: "Sân và ngôi Tiền Hiền của Đình Thắng Tam, mái ngói đỏ và tượng sư đá, ảnh chụp năm 2016.",
      },
      en: {
        nav: "Thang Tam Temple",
        kicker: "Fishing village traditions",
        title: "Thang Tam Communal House",
        place: "Active coastal worship space",
        prose: "Across the courtyard and tiled roofs, the story of early coastal villagers lives on in local worship. This is an active shrine: visit quietly and respectfully.",
        caption: "Thang Tam Communal House",
        alt: "Courtyard and Tien Hien hall of Thang Tam Communal House with red tile roofs, photographed in 2016.",
      },
      zh: {
        nav: "胜三亭",
        kicker: "渔村生活脉络",
        title: "胜三神亭",
        place: "海滨信仰空间",
        prose: "穿过庭院与红瓦飞檐，海滨渔村先民的故事在祭祀空间中延续。此地仍在进行日常祭祀活动，到访请保持安静与尊重。",
        caption: "胜三神亭",
        alt: "胜三神亭庭院、红瓦殿宇与石狮，2016年拍摄。",
      },
      ko: {
        nav: "탕땀 사당",
        kicker: "어촌 마을의 리듬",
        title: "탕땀 신사당",
        place: "해안 신앙 공간",
        prose: "마당과 기와지붕을 지나면 어촌 공동체의 이야기가 신앙 공간 속에 살아 있습니다. 지금도 제례가 이어지는 곳이니 경건하고 조용히 방문하세요.",
        caption: "탕땀 신사당",
        alt: "붉은 기와지붕과 마당이 있는 탕땀 사당, 2016년 촬영.",
      },
      ja: {
        nav: "タンタム廟",
        kicker: "漁村の暮らしの記憶",
        title: "タンタム共同廟",
        place: "海辺の信仰空間",
        prose: "中庭と瓦屋根の奥に、漁村に暮らした人々の物語が信仰のかたちとして残ります。現在も祈りが捧げられる場なので、静かに敬意をもって訪れましょう。",
        caption: "タンタム共同廟",
        alt: "赤い瓦屋根と中庭が見えるタンタム共同廟、2016年撮影。",
      },
    },
  },
  {
    id: "bai-truoc",
    placeId: "bai-truoc",
    num: 7,
    cx: 108.89,
    cy: 313.0,
    layout: "wide",
    img: "images/vung-tau/bai-truoc-2022.webp",
    w: 1280,
    h: 853,
    copy: {
      vi: {
        nav: "Bãi Trước",
        kicker: "Vịnh phía tây",
        title: "Bãi Trước",
        place: "Vịnh Bãi Trước nhìn từ Núi Lớn",
        prose: "Nhìn từ Núi Lớn, bờ vịnh ôm sát những dãy phố và thuyền neo. Bức ảnh năm 2022 là một lát cắt của ký ức bờ biển, không phải thông báo hiện trạng công viên.",
        caption: "Bãi Trước",
        alt: "Vịnh Bãi Trước nhìn từ Núi Lớn, Vũng Tàu.",
      },
      en: {
        nav: "Front Beach",
        kicker: "The western bay",
        title: "Front Beach (Bãi Trước)",
        place: "Sheltered bay below Lon Mountain",
        prose: "Seen from Lon Mountain, the curved bay hugs city blocks and moored boats. This 2022 archive photograph captures a moment of the shoreline rather than current park conditions.",
        caption: "Front Beach",
        alt: "Front Beach bay seen from Lon Mountain in Vung Tau.",
      },
      zh: {
        nav: "前滩",
        kicker: "西侧海湾",
        title: "前滩",
        place: "从大山俯瞰前滩湾",
        prose: "从大山俯瞰，海湾轻柔环抱着街区与停泊的渔船。这张2022年的照片是海岸记忆的切片，并不代表公园最新现况。",
        caption: "前滩",
        alt: "从大山俯瞰头顿前滩海湾。",
      },
      ko: {
        nav: "프론트 비치",
        kicker: "서쪽 만",
        title: "프론트 비치 (바이쯔억)",
        place: "누이런 산에서 바라본 만",
        prose: "누이런 산에서 내려다보면 만이 거리와 정박한 배들을 감싸고 있습니다. 2022년 사진은 해안 기억의 한 단면이며 현재 공원 상태를 뜻하지 않습니다.",
        caption: "프론트 비치",
        alt: "누이런 산에서 바라본 붕따우 프론트 비치 만.",
      },
      ja: {
        nav: "フロントビーチ",
        kicker: "西側の湾",
        title: "フロントビーチ（バイチュオック）",
        place: "ヌイロン山から望む湾",
        prose: "ヌイロン山から見下ろすと、湾が街並みと停泊する船をやさしく抱えています。2022年の記録写真は海辺の記憶の一断面であり、現在の公園状況を示すものではありません。",
        caption: "フロントビーチ",
        alt: "ヌイロン山から望むブンタウのフロントビーチ湾。",
      },
    },
  },
  {
    id: "bach-dinh",
    placeId: "bach-dinh",
    num: 8,
    cx: 43.7,
    cy: 231.15,
    layout: "split",
    img: "images/vung-tau/bach-dinh-2013.webp",
    w: 1600,
    h: 1116,
    copy: {
      vi: {
        nav: "Bạch Dinh",
        kicker: "Dấu xưa bên vịnh · Núi Lớn",
        title: "Bạch Dinh",
        place: "Villa Blanche · Sườn Núi Lớn",
        prose: "Ở sườn Núi Lớn, nhịp khám phá chậm lại. Từ sân trước, có thể thấy hàng cửa vòm, lan can và các mặt của biệt thự trắng. Vịnh Bãi Trước nằm về phía dưới sườn đồi.",
        caption: "Bạch Dinh",
        alt: "Mặt tiền Bạch Dinh ba tầng với cửa vòm và lan can, ảnh chụp năm 2013.",
      },
      en: {
        nav: "White Palace",
        kicker: "Hillside heritage · Lon Mountain",
        title: "White Palace (Bạch Dinh)",
        place: "Villa Blanche · Lon Mountain slope",
        prose: "On the slope of Lon Mountain, the pace slows down. From the forecourt, take in the arched windows, balustrades and proportions of the white villa overlooking Front Beach below.",
        caption: "White Palace (Bạch Dinh)",
        alt: "Three-storey facade of White Palace with arched windows and balustrades, photographed in 2013.",
      },
      zh: {
        nav: "白宫",
        kicker: "湾畔旧迹 · 大山",
        title: "白宫（Villa Blanche）",
        place: "大山山坡历史别墅",
        prose: "在大山山坡上，脚步自然放慢。站在前院可以细看白色别墅的拱形窗、栏杆与立面，山坡下方即是前滩海湾。",
        caption: "白宫",
        alt: "带拱窗与栏杆的三层白宫正面，2013年拍摄。",
      },
      ko: {
        nav: "백궁",
        kicker: "만 옆의 옛 자취 · 누이런 산",
        title: "백궁 (빌라 블랑슈)",
        place: "누이런 산비탈 별장",
        prose: "누이런 산비탈에 이르면 걸음이 느려집니다. 앞뜰에서 흰 별장의 아치 창과 난간을 바라보면 언덕 아래로 프론트 비치 만이 펼쳐집니다.",
        caption: "백궁",
        alt: "아치 창과 난간이 있는 백궁 3층 정면, 2013년 촬영.",
      },
      ja: {
        nav: "白宮",
        kicker: "湾を見下ろす歴史 · ヌイロン山",
        title: "白宮（ヴィラ・ブランシュ）",
        place: "ヌイロン山腹の洋館",
        prose: "ヌイロン山の斜面では歩みがゆっくりになります。前庭から白い洋館のアーチ窓と手すりを眺めれば、丘の下にはフロントビーチの湾が広がります。",
        caption: "白宮",
        alt: "アーチ窓と手すりをもつ白宮の3階建て正面、2013年撮影。",
      },
    },
  },
];

const CREDITS_HTML = `
  <li><strong>Khung mở đầu / Hero:</strong> <a href="https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_ch%E1%BB%A5p_t%E1%BB%AB_tr%C3%AAn_cao_T%C6%B0%E1%BB%A3ng_Ch%C3%BAa_Kit%C3%B4_Vua_TPVT_05022026.jpg" target="_blank" rel="noreferrer">Chuhai07 / Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0 1.0</a> cho ảnh, không xác nhận riêng quyền đối với tượng. Chuyển WebP, có cắt khung khi hiển thị.</li>
  <li><strong>Hải đăng Vũng Tàu:</strong> <a href="https://commons.wikimedia.org/wiki/File:Vung_Tau_lighthouse.JPG" target="_blank" rel="noreferrer">BrightRaven · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">CC BY 3.0</a>. Ảnh tư liệu năm 2012. Bản WebP đã giảm kích thước.</li>
  <li><strong>Tượng Chúa Kitô Vua:</strong> <a href="https://commons.wikimedia.org/wiki/File:VN-vungtau-christus-statue.jpg" target="_blank" rel="noreferrer">Balou46 · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. Ảnh tư liệu Tượng Chúa Kitô Vua, chụp năm 2013. Bản WebP đã giảm kích thước. Giấy phép ảnh không xác nhận riêng quyền tác phẩm xuất hiện trong ảnh; chỉ dùng trong ngữ cảnh giới thiệu địa danh phi thương mại.</li>
  <li><strong>Mũi Nghinh Phong:</strong> <a href="https://commons.wikimedia.org/wiki/File:M%C5%A9i_Nghinh_Phong_05022026.jpg" target="_blank" rel="noreferrer">Chuhai07 · Wikimedia Commons</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noreferrer">CC0 1.0</a>. Ảnh chụp ngày 2/5/2026, nhìn từ trên cao. Bản WebP đã giảm kích thước.</li>
  <li><strong>Bãi Sau:</strong> <a href="https://commons.wikimedia.org/wiki/File:%E1%BA%A2nh_%C4%91%E1%BA%B9p_V%C5%A9ng_T%C3%A0u_-_Bi%E1%BB%83n_b%C3%A3i_sau_-_G%E1%BA%A7n_H%C3%B2n_B%C3%A0.jpg" target="_blank" rel="noreferrer">Willyvu · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Ảnh tư liệu Bãi Sau gần Hòn Bà, tháng 4/2023, trước đợt chỉnh trang đường Thùy Vân. Bản WebP đã giảm kích thước.</li>
  <li><strong>Tháp và Quảng trường Tam Thắng:</strong> <a href="https://commons.wikimedia.org/wiki/File:Th%C3%A1p_Tam_Th%E1%BA%AFng,_chi%E1%BB%81u_17-01-2026.png" target="_blank" rel="noreferrer">Hoang1708 · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>. Tháp Tam Thắng nhìn từ quảng trường, ảnh năm 2026. Bản WebP đã giảm kích thước. Giấy phép ảnh không xác nhận riêng quyền tác phẩm xuất hiện trong ảnh; chỉ dùng trong ngữ cảnh giới thiệu địa danh phi thương mại.</li>
  <li><strong>Đình thần Thắng Tam:</strong> <a href="https://commons.wikimedia.org/wiki/File:Thang_Tam_communal_house,_Vung_Tau_(31601786266).jpg" target="_blank" rel="noreferrer">ixmatex wu · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noreferrer">CC BY 2.0</a>. Ảnh chụp năm 2016. Bản WebP đã giảm kích thước.</li>
  <li><strong>Bãi Trước:</strong> <a href="https://commons.wikimedia.org/wiki/File:Bai_Truoc_Vung_Tau.jpg" target="_blank" rel="noreferrer">NDTK08 · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>. Ảnh tư liệu nhìn Bãi Trước từ Núi Lớn, tháng 5/2022. Bản WebP đã giảm kích thước.</li>
  <li><strong>Bạch Dinh:</strong> <a href="https://commons.wikimedia.org/wiki/File:VN-vungtau-bach-dinh-1.jpg" target="_blank" rel="noreferrer">Balou46 · Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. Ảnh chụp năm 2013. Bản WebP đã giảm kích thước.</li>
  <li>Bản đồ minh họa: <a href="https://registry.opendata.aws/copernicus-dem/" target="_blank" rel="noreferrer">Copernicus DEM GLO-30 Public, 2021</a> · <a href="https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf" target="_blank" rel="noreferrer">giấy phép</a>. Lưới lấy mẫu ~90 m, tô bóng tĩnh nhìn từ trên, không phóng đại hình học. Bờ biển xấp xỉ; các điểm tham khảo từ <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>.</li>
  <li lang="en">produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved</li>
  <li lang="en">The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30</li>
`;

// Ghi chú tiếng Việt trong phần nguồn ảnh → [en, zh, ko, ja]; câu dài đặt trước để không bị thay lẻ
const CREDIT_NOTES = [
  ["cho ảnh, không xác nhận riêng quyền đối với tượng. Chuyển WebP, có cắt khung khi hiển thị.", "for the photo; rights to the statue itself are not separately confirmed. Converted to WebP and cropped on screen.", "仅指照片，未另行确认雕像本身的权利。已转为 WebP，显示时有裁切。", "사진에 한하며, 조각상 자체의 권리는 따로 확인하지 않았습니다. WebP로 변환했고 화면에서는 일부가 잘려 보입니다.", "写真に対するもので、像自体の権利は別途確認していません。WebPに変換し、表示時に一部を切り取っています。"],
  ["Giấy phép ảnh không xác nhận riêng quyền tác phẩm xuất hiện trong ảnh; chỉ dùng trong ngữ cảnh giới thiệu địa danh phi thương mại.", "The photo license does not separately cover works shown in the photo; used only to introduce the place, non-commercially.", "照片许可不单独涵盖照片中出现的作品；仅用于非商业的景点介绍。", "사진 라이선스는 사진 속 작품의 권리까지 따로 보장하지 않으며, 비상업적인 장소 소개에만 사용합니다.", "写真のライセンスは写っている作品の権利までは保証しません。非営利の観光地紹介にのみ使用しています。"],
  ["Lưới lấy mẫu ~90 m, tô bóng tĩnh nhìn từ trên, không phóng đại hình học. Bờ biển xấp xỉ; các điểm tham khảo từ", "Grid sampled at about 90 m, static shading seen from above, no vertical exaggeration. The coastline is approximate; reference points from", "网格采样约90米，俯视静态阴影，未夸大地形。海岸线为近似；参考点来自", "약 90m 간격 격자, 위에서 본 고정 음영이며 지형을 과장하지 않았습니다. 해안선은 대략적이며, 기준점 출처:", "約90m間隔の格子、真上から見た固定の陰影で、地形の誇張はありません。海岸線はおおよその形です。参照点の出典："],
  ["Ảnh tư liệu Bãi Sau gần Hòn Bà, tháng 4/2023, trước đợt chỉnh trang đường Thùy Vân.", "Back Beach near Hon Ba, April 2023, before the Thuy Van Street renovation.", "后滩近 Hòn Bà 岛一带，摄于2023年4月，Thùy Vân 街整修之前。", "혼바섬 근처 바이사우 해변, 2023년 4월, 투이번 거리 정비 전 촬영.", "ホンバー島近くのバックビーチ、2023年4月、トゥイヴァン通りの改修前に撮影。"],
  ["Tháp Tam Thắng nhìn từ quảng trường, ảnh năm 2026.", "Tam Thang Tower seen from the square, 2026.", "从广场看 Tam Thắng 塔，摄于2026年。", "광장에서 본 땀탕 타워, 2026년 촬영.", "広場から見たタムタン塔、2026年撮影。"],
  ["Ảnh tư liệu Tượng Chúa Kitô Vua, chụp năm 2013.", "The Christ the King statue, photographed in 2013.", "基督君王像，摄于2013年。", "그리스도왕상, 2013년 촬영.", "キリスト像、2013年撮影。"],
  ["Ảnh tư liệu nhìn Bãi Trước từ Núi Lớn, tháng 5/2022.", "Front Beach seen from Nui Lon, May 2022.", "从大山（Núi Lớn）俯瞰前滩，摄于2022年5月。", "누이런산에서 본 바이쯔억 해변, 2022년 5월.", "ヌイロン山から見たフロントビーチ、2022年5月。"],
  ["Ảnh chụp ngày 2/5/2026, nhìn từ trên cao.", "Aerial view, taken on 2 May 2026.", "航拍，摄于2026年5月2日。", "2026년 5월 2일에 위에서 내려다본 사진.", "2026年5月2日、上空から撮影。"],
  ["Ảnh tư liệu năm 2012.", "Photo from 2012.", "摄于2012年。", "2012년 사진.", "2012年の写真。"],
  ["Ảnh chụp năm 2016.", "Photo from 2016.", "摄于2016年。", "2016년 사진.", "2016年の写真。"],
  ["Ảnh chụp năm 2013.", "Photo from 2013.", "摄于2013年。", "2013년 사진.", "2013年の写真。"],
  ["Bản WebP đã giảm kích thước.", "Resized and converted to WebP.", "已缩小并转为 WebP。", "크기를 줄여 WebP로 변환했습니다.", "縮小してWebPに変換しています。"],
  ["Bản đồ minh họa:", "Illustrated map:", "示意地图：", "안내 지도:", "イラスト地図："],
  ["Khung mở đầu / Hero:", "Opening photo:", "开篇照片：", "첫 화면 사진:", "冒頭の写真："],
  [">giấy phép</a>", ">license</a>", ">许可</a>", ">라이선스</a>", ">ライセンス</a>"],
];

function creditsHtml(lang) {
  const k = ["en", "zh", "ko", "ja"].indexOf(lang) + 1;
  if (!k) return CREDITS_HTML.replace("Khung mở đầu / Hero:", "Ảnh mở đầu:");
  return CREDIT_NOTES.reduce((html, row) => html.replaceAll(row[0], row[k]), CREDITS_HTML);
}

const params = new URLSearchParams(location.search);
let currentTheme = Object.hasOwn(THEME_IDS, params.get("theme") || "") ? params.get("theme") : "all";
const initialPlaceParam = params.get("place") || "";
let activeChapter = "";
let scrollBound = false;

function resolveChapterId(raw) {
  if (!raw) return "";
  const hit = CHAPTERS.find((c) => c.id === raw || c.placeId === raw);
  return hit ? hit.id : "";
}

function updateUrlParam(key, val) {
  const sp = new URLSearchParams(location.search);
  if (val && val !== "all") sp.set(key, val);
  else sp.delete(key);
  const qs = sp.toString();
  history.replaceState(null, "", location.pathname + (qs ? `?${qs}` : "") + location.hash);
}

function render() {
  const lang = langStore.get();
  const u = UI[lang] || UI.vi;
  document.title = u.docTitle;
  const skip = document.querySelector(".skip-link");
  if (skip) skip.textContent = t("nav.skip");

  const visibleIds = new Set(THEME_IDS[currentTheme]);
  const activeThemeCopy = u.themes[currentTheme];
  const seaLabel = SEA_LABELS[lang] || SEA_LABELS.vi;
  const root = document.getElementById("coastal-root");
  if (!root) return;

  const subnavHtml = CHAPTERS.map((ch) => {
    const c = ch.copy[lang] || ch.copy.vi;
    const hide = !visibleIds.has(ch.id) ? " hidden" : "";
    const act = activeChapter === ch.id ? " is-active" : "";
    return `<a class="coastal-subnav__link${act}" href="#${ch.id}" data-chapter="${ch.id}"${hide}>${esc(c.nav)}</a>`;
  }).join("");

  const mapListHtml = CHAPTERS.map((ch) => {
    const c = ch.copy[lang] || ch.copy.vi;
    const hide = !visibleIds.has(ch.id) ? " hidden" : "";
    return `<a class="coastal-map-item" href="#${ch.id}" data-chapter="${ch.id}"${hide}>
      <span class="coastal-map-num" aria-hidden="true">${ch.num}</span>
      <span>${esc(c.nav)}</span>
    </a>`;
  }).join("");

  const svgPinsHtml = CHAPTERS.map((ch) => {
    const c = ch.copy[lang] || ch.copy.vi;
    const dim = !visibleIds.has(ch.id) ? " is-dimmed" : "";
    const act = activeChapter === ch.id ? " is-active" : "";
    return `<a href="#${ch.id}" data-chapter="${ch.id}" class="${(dim + act).trim()}" aria-label="${esc(`${ch.num}. ${c.nav}`)}">
      <g>
        <circle class="coastal-pin" cx="${ch.cx}" cy="${ch.cy}" r="13"/>
        <text x="${ch.cx}" y="${(ch.cy + 5).toFixed(2)}" text-anchor="middle" class="coastal-pin-num" aria-hidden="true">${ch.num}</text>
      </g>
    </a>`;
  }).join("");

  const themeBtnsHtml = ["all", "ridge", "shore", "heritage"]
    .map((key) => `<button type="button" class="coastal-theme-btn" data-theme="${key}" aria-pressed="${key === currentTheme}">${esc(u.themes[key].label)}</button>`)
    .join("");

  const groupIds = THEME_IDS[currentTheme];
  const chaptersHtml = CHAPTERS.map((ch, idx) => {
    const c = ch.copy[lang] || ch.copy.vi;
    const show = visibleIds.has(ch.id);
    const altClass = idx % 2 === 1 ? " coastal-chapter--alt" : "";
    const gridMod = ch.layout === "wide" ? " coastal-chapter__grid--wide" : ch.layout === "flip" ? " coastal-chapter__grid--flip" : "";
    const posInGroup = groupIds.indexOf(ch.id);
    const nextId = posInGroup >= 0 ? groupIds[posInGroup + 1] : null;
    let nextHtml = "";
    if (nextId) {
      const nextCh = CHAPTERS.find((x) => x.id === nextId);
      const nextNav = nextCh ? (nextCh.copy[lang] || nextCh.copy.vi).nav : "";
      const nextText = currentTheme === "all" ? `${u.nextPrefix} ${nextNav}` : u.nextTheme;
      nextHtml = `<a class="coastal-chapter__next" href="#${nextId}">${esc(nextText)} <span aria-hidden="true">↓</span></a>`;
    } else if (currentTheme !== "all") {
      nextHtml = `<a class="coastal-chapter__next" href="#ban-do">${esc(u.resetTheme)} <span aria-hidden="true">↑</span></a>`;
    }

    const mediaHtml = `<figure class="coastal-chapter__media reveal">
      <button type="button" data-action="lightbox" data-src="./${esc(ch.img)}" data-cap="${esc(c.caption)}" aria-label="${esc(`${u.photoZoom}: ${c.place}`)}">
        <img src="./${esc(ch.img)}" width="${ch.w}" height="${ch.h}" loading="lazy" decoding="async" alt="${esc(c.alt)}">
      </button>
      <figcaption>${esc(c.caption)}</figcaption>
    </figure>`;

    const copyHtml = `<div class="coastal-chapter__copy reveal">
      <p class="coastal-chapter__num tabular">0${ch.num} / 08</p>
      <p class="eyebrow text-seal">${esc(c.kicker)}</p>
      <h2 id="${ch.id}-title" class="coastal-chapter__title balance">${esc(c.title)}</h2>
      <p class="coastal-chapter__place">${esc(c.place)}</p>
      <p class="coastal-chapter__prose pretty">${esc(c.prose)}</p>
      <div class="coastal-chapter__actions">
        <a class="btn btn-solid" href="./dia-danh.html?id=${encodeURIComponent(ch.placeId)}">${esc(u.viewDetail)} ${icon("arrow", 15)}</a>
        ${selectBtnHtml(ch.placeId, { label: true })}
        ${favBtnHtml(ch.placeId)}
      </div>
      ${nextHtml}
    </div>`;

    return `<article class="coastal-chapter${altClass}" id="${ch.id}" tabindex="-1" aria-labelledby="${ch.id}-title"${show ? "" : " hidden"}>
      <div class="wrap coastal-chapter__grid${gridMod}">
        ${ch.layout === "wide" ? mediaHtml + copyHtml : copyHtml + mediaHtml}
      </div>
    </article>`;
  }).join("");

  root.innerHTML = `
    <section class="coastal-hero on-dark" aria-labelledby="journey-title">
      <picture class="coastal-hero__media">
        <source media="(max-width:720px)" srcset="./images/coastal/ben-troi-bien-mobile.webp" width="620" height="639">
        <source media="(min-width:960px)" type="image/avif" srcset="./images/coastal/ben-troi-bien-1280.avif 1280w, ./images/coastal/ben-troi-bien-1600.avif 1600w" sizes="(max-width: 1440px) 92vw, 100vw">
        <img src="./images/coastal/ben-troi-bien-800.webp"
          srcset="./images/coastal/ben-troi-bien-480.webp 480w, ./images/coastal/ben-troi-bien-800.webp 800w, ./images/coastal/ben-troi-bien-1280.webp 1280w, ./images/coastal/ben-troi-bien-1600.webp 1600w"
          sizes="(max-width: 720px) 100vw, (max-width: 1440px) 92vw, 100vw"
          width="1600" height="900" fetchpriority="high"
          alt="${esc(u.kicker)}">
      </picture>
      <div class="coastal-hero__scrim" aria-hidden="true"></div>
      <div class="wrap coastal-hero__copy">
        <p class="eyebrow" style="color:rgba(255,255,255,.78);">${esc(u.kicker)}</p>
        <h1 id="journey-title" class="coastal-hero__title">${u.title}</h1>
        <p class="coastal-hero__note pretty">${esc(u.note)}</p>
        <div class="coastal-hero__actions">
          <a class="btn btn-seal" href="#ban-do">${esc(u.ctaMap)} <span aria-hidden="true">↓</span></a>
          <a class="btn btn-light" href="#hai-dang">${esc(u.ctaStart)}</a>
        </div>
        <p class="coastal-hero__geo" aria-hidden="true">${esc(u.geo[0])} <span></span> ${esc(u.geo[1])} <span></span> ${esc(u.geo[2])}</p>
      </div>
    </section>

    <nav class="coastal-subnav" aria-label="${esc(u.kicker)}">
      <div class="wrap coastal-subnav__inner no-scrollbar">
        <a class="coastal-subnav__link${activeChapter === "ban-do" ? " is-active" : ""}" href="#ban-do" data-chapter="ban-do">${esc(u.mapLink)}</a>
        ${subnavHtml}
      </div>
    </nav>

    <section class="coastal-map-sec" id="ban-do" tabindex="-1" aria-labelledby="map-title">
      <div class="wrap coastal-map-grid">
        <div>
          <p class="eyebrow text-seal">${esc(u.mapKicker)}</p>
          <h2 id="map-title" class="font-display balance" style="font-weight:400;font-size:clamp(1.9rem,3.6vw,2.75rem);line-height:1.1;margin-top:8px;">${esc(u.mapTitle)}</h2>
          <p class="pretty text-ink-2" style="margin-top:12px;max-width:56ch;">${esc(u.mapProse)}</p>

          <div class="coastal-themes" id="coastal-themes">
            <div class="coastal-theme-btns" role="group" aria-label="${esc(u.themeGroupLabel)}">
              ${themeBtnsHtml}
            </div>
            <div class="coastal-theme-reading" aria-live="polite">
              <h3 id="theme-title">${esc(activeThemeCopy.title)}</h3>
              <p id="theme-copy">${esc(activeThemeCopy.copy)}</p>
              <a id="theme-start" class="btn btn-solid btn-sm" style="margin-top:14px;" href="#${groupIds[0]}">${esc(u.themeStart)} ${icon("arrow", 14)}</a>
            </div>
          </div>

          <nav class="coastal-map-list" aria-label="${esc(u.mapSvgLabel)}">
            ${mapListHtml}
          </nav>

          <p class="text-mute" style="margin-top:16px;font-size:.84rem;">
            ${esc(u.mapFineprint)} <a href="#nguon" style="color:var(--seal);">${esc(u.mapSourceLink)}</a>
          </p>
        </div>

        <div class="coastal-map-frame">
          <img src="./images/coastal/ban-do-noi.webp" width="480" height="720" loading="lazy" decoding="async" alt="">
          <svg viewBox="0 0 480 720" role="group" aria-label="${esc(u.mapSvgLabel)}">
            <text class="coastal-water" x="335" y="675" text-anchor="middle">${esc(seaLabel)}</text>
            ${svgPinsHtml}
          </svg>
        </div>
      </div>
    </section>

    <div class="coastal-chapters">
      ${chaptersHtml}
    </div>

    <section class="coastal-closing wrap" aria-label="${esc(u.closingTitle)}">
      <p class="eyebrow text-seal">${esc(u.closingKicker)}</p>
      <h2 class="balance">${esc(u.closingTitle)}</h2>
      <div class="coastal-closing__actions">
        <a class="btn" href="#ban-do" data-reset-theme>${esc(u.resetTheme)}</a>
        <a class="btn btn-seal" href="./chuyen-di.html">${esc(u.closingPlan)} ${icon("arrow", 15)}</a>
        <a class="btn btn-solid" href="./vung-dat.html?r=vung-tau">${esc(u.closingRegion)}</a>
      </div>
    </section>

    <section class="coastal-credits wrap" id="nguon">
      <details>
        <summary>${esc(u.creditsTitle)}</summary>
        <ul>${creditsHtml(lang)}</ul>
      </details>
    </section>
  `;

  root.querySelectorAll("[data-theme]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = btn.dataset.theme;
      if (!Object.hasOwn(THEME_IDS, next)) return;
      currentTheme = next;
      updateUrlParam("theme", currentTheme);
      render();
    });
  });

  root.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href").slice(1);
      if (currentTheme !== "all" && CHAPTERS.some((c) => c.id === targetId) && !THEME_IDS[currentTheme].includes(targetId)) {
        currentTheme = "all";
        updateUrlParam("theme", "all");
        render();
        setTimeout(() => document.getElementById(targetId)?.scrollIntoView({ behavior: "smooth" }), 30);
      }
    });
  });

  observeReveals(root);
  updateScrollSpy();
}

function updateScrollSpy() {
  const sections = [document.getElementById("ban-do"), ...CHAPTERS.map((c) => document.getElementById(c.id))].filter((el) => el && !el.hidden);
  if (!sections.length) return;
  const marker = window.innerHeight * 0.36;
  let chosen = sections[0].id;
  for (const el of sections) {
    if (el.getBoundingClientRect().top <= marker) chosen = el.id;
  }
  if (chosen === activeChapter) return;
  activeChapter = chosen;
  scrollHint(document.querySelector(".coastal-subnav__inner"));
  document.querySelectorAll(".coastal-subnav__link").forEach((a) => {
    a.classList.toggle("is-active", a.dataset.chapter === chosen);
  });
  document.querySelectorAll(".coastal-map-frame a[data-chapter]").forEach((a) => {
    a.classList.toggle("is-active", a.dataset.chapter === chosen);
  });
}

function bindEvents() {
  if (scrollBound) return;
  scrollBound = true;
  let raf = 0;
  window.addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; updateScrollSpy(); });
  }, { passive: true });
  window.addEventListener("hashchange", () => {
    const id = resolveChapterId(location.hash.slice(1));
    if (id && !THEME_IDS[currentTheme].includes(id)) {
      currentTheme = "all";
      render();
      setTimeout(() => document.getElementById(id)?.scrollIntoView(), 30);
    }
  });
}

(async function boot() {
  try {
    await loadCoreData();
    setTheme(["#0c3557", "#ffc552", "#e0eef8"]); // bộ màu Vũng Tàu
    initShell({
      active: "",
      overlay: true,
      onLangChange: () => {
        if (new URLSearchParams(location.search).has("lang")) {
          const sp = new URLSearchParams(location.search);
          const l = langStore.get();
          sp.set("lang", l === "zh" ? "zh-Hans" : l);
          history.replaceState(null, "", `${location.pathname}?${sp.toString()}${location.hash}`);
        }
        render();
      },
    });

    const deepId = resolveChapterId(initialPlaceParam || location.hash.slice(1));
    if (deepId && !THEME_IDS[currentTheme].includes(deepId)) {
      currentTheme = "all";
    }
    render();
    bindEvents();

    if (deepId) {
      requestAnimationFrame(() => {
        const el = document.getElementById(deepId);
        if (el) {
          el.scrollIntoView({ behavior: "auto" });
          el.focus({ preventScroll: true });
        }
      });
    }
  } catch (err) {
    showLoadError("coastal-root", "", err);
  }
})();
