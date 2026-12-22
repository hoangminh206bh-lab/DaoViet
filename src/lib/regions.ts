import type { InterestId, RegionId } from "./types";

export type Chapter = { title: string; line: string; ids: string[] };
export type Region = {
  id: RegionId;
  name: string;
  mood: string;
  tagline: string;
  intro: string;
  note?: string;
  hero: string;
  heroMobile?: string;
  heroPosition: string;
  heroAlt: string;
  credit: { author: string; work: string; url: string; license: string; licenseUrl: string };
  ink: string;
  tint: string;
  ambient: "mist" | "cloud" | "glint" | "sand";
  center: [number, number];
  zoom: number;
  featured: string[];
  chapters: Chapter[];
  journeyTitle: string;
  journeyLine: string;
};

export const REGIONS: Region[] = [
  {
    id: "da-lat",
    name: "Đà Lạt",
    mood: "sương",
    tagline: "Sương, rừng thông và mặt hồ",
    intro:
      "Phố núi Lâm Đồng, nơi sáng sớm còn sương trên mặt hồ, rừng thông ôm lấy những con dốc và kiến trúc cũ nằm xen giữa vườn hoa. Đà Lạt hợp với những ngày đi chậm: một vòng hồ, một ly cà phê, một buổi chiều nhìn đồi chè.",
    hero: "/images/final/dalat-mist-desktop.webp",
    heroMobile: "/images/final/dalat-mist-mobile.webp",
    heroPosition: "55% 50%",
    heroAlt: "Rừng thông trong sương ở Đà Lạt",
    credit: {
      author: "Nguyên Đoàn",
      work: "Misty pine forest in Đà Lạt (Pexels)",
      url: "https://www.pexels.com/photo/misty-pine-forest-in-da-l-t-vietnam-31013295/",
      license: "Pexels License",
      licenseUrl: "https://www.pexels.com/license/",
    },
    ink: "#2B5646",
    tint: "#DCE6DD",
    ambient: "mist",
    center: [11.94, 108.45],
    zoom: 11,
    featured: ["xuanhuong", "langbiang", "caudat", "ga"],
    journeyTitle: "Qua sương, thông và mặt hồ",
    journeyLine: "Từ đồi cao còn sương đến phố núi lên đèn.",
    chapters: [
      { title: "Sương và đồi cao", line: "Những điểm nhìn rộng, nơi sương buổi sớm tan chậm trên đồi chè và triền núi.", ids: ["caudat", "bao-tang-tra-long-dinh", "langbiang", "thung-lung-vang"] },
      { title: "Rừng thông và thác", line: "Xuống phía nam thành phố: hồ rừng, thiền viện và những dòng thác trong tán thông.", ids: ["cap-treo-da-lat", "tuyenlam", "truclam", "datanla", "thac-prenn"] },
      { title: "Mặt hồ", line: "Những mặt nước làm chậm nhịp bước, từ hồ rừng đến hồ giữa phố.", ids: ["ho-than-tho", "thunglungtinhyeu", "xuanhuong", "vuonhoa"] },
      { title: "Phố núi", line: "Quảng trường, nhà ga, nhà thờ và chợ đêm: lớp kiến trúc và đời sống của phố núi.", ids: ["lamvien", "ga", "chodem", "ca-phe-tung", "nhathotho", "dinh", "bao-tang-lam-dong", "domainemarie", "chua-linh-son", "linhphuoc"] },
    ],
  },
  {
    id: "vung-tau",
    name: "Vũng Tàu",
    mood: "biển",
    tagline: "Biển, mũi núi và hoàng hôn",
    intro:
      "Thành phố nằm trên bán đảo giữa núi và biển, nơi vịnh, đường dạo và những công trình cũ đứng sát nhau. Đi từ Bãi Trước đến mũi Nghinh Phong, cảnh đổi rất nhanh: lúc là phố ven vịnh, lúc là vách đá nhìn ra khơi.",
    hero: "/images/final/vung-tau-sunset-desktop.webp",
    heroMobile: "/images/final/vung-tau-sunset-mobile.webp",
    heroPosition: "48% 55%",
    heroAlt: "Hoàng hôn trên biển Vũng Tàu",
    credit: {
      author: "Duy Quang",
      work: "Sunset over the ocean in Vũng Tàu (Pexels)",
      url: "https://www.pexels.com/photo/sunset-over-the-ocean-in-vung-tau-vietnam-35372427/",
      license: "Pexels License",
      licenseUrl: "https://www.pexels.com/license/",
    },
    ink: "#1D5A75",
    tint: "#D9E7EC",
    ambient: "glint",
    center: [10.35, 107.08],
    zoom: 12,
    featured: ["bach-dinh", "hai-dang-vung-tau", "mui-nghinh-phong", "tuong-chua-kito-vua"],
    journeyTitle: "Dọc bờ vịnh, lên mũi núi",
    journeyLine: "Từ bãi biển giữa phố đến mũi đá nhìn ra khơi.",
    chapters: [
      { title: "Bãi và phố biển", line: "Bờ vịnh, quảng trường và những buổi chiều đi bộ sát biển.", ids: ["bai-truoc", "bai-sau", "thap-quang-truong-tam-thang", "cho-xom-luoi"] },
      { title: "Mũi núi nhìn ra khơi", line: "Đường lên núi, hải đăng và các mỏm đá ôm lấy biển.", ids: ["hai-dang-vung-tau", "mui-nghinh-phong", "hon-ba", "tuong-chua-kito-vua"] },
      { title: "Di sản trong phố", line: "Dinh thự, đình làng, bảo tàng và chùa: phần lịch sử nằm ngay trong phố biển.", ids: ["bach-dinh", "dinh-than-thang-tam", "bao-tang-ba-ria-vung-tau", "thich-ca-phat-dai"] },
      { title: "Xa hơn một chút", line: "Công viên giải trí và làng chài ngoài trung tâm, cho ngày dài hơn.", ids: ["ho-may-park", "aqua-adventure", "nha-lon-long-son", "xom-chai-long-son"] },
    ],
  },
  {
    id: "ha-giang",
    name: "Hà Giang",
    mood: "đá",
    tagline: "Qua miền đá",
    intro:
      "Cao nguyên đá nơi cực Bắc, nơi con đường uốn dọc vách núi, những thung lũng xanh nằm giữa đá xám và mỗi phiên chợ còn giữ nhịp riêng của từng bản. Hà Giang là hành trình của đường đèo, tầm nhìn xa và những lần dừng lại.",
    note: "Theo dữ liệu hiện có, trên bản đồ hành chính hiện hành nhiều điểm thuộc tỉnh Tuyên Quang; tên vùng du lịch Hà Giang vẫn được giữ để tiện tra cứu.",
    hero: "/images/ha-giang/hero.webp",
    heroPosition: "50% 55%",
    heroAlt: "Dãy núi đá vôi ở khu vực đèo Mã Pí Lèng",
    credit: {
      author: "NKSTTSSHNVN",
      work: "Mapileng mountains.jpg (Wikimedia Commons)",
      url: "https://commons.wikimedia.org/wiki/File:Mapileng_mountains.jpg",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
    ink: "#6E5336",
    tint: "#E7DDCE",
    ambient: "cloud",
    center: [23.05, 105.2],
    zoom: 9,
    featured: ["deo-ma-pi-leng", "cot-co-lung-cu", "pho-co-dong-van", "song-nho-que"],
    journeyTitle: "Theo cung đường lên cao nguyên đá",
    journeyLine: "Từ cột mốc Km0 đến đèo, hẻm vực và những phiên chợ.",
    chapters: [
      { title: "Cửa ngõ phía Nam", line: "Khởi đầu từ thành phố, qua dốc, núi đôi và những thửa ruộng ở thung lũng.", ids: ["cot-moc-km0-ha-giang", "doc-bac-sum", "nui-doi-quan-ba", "thung-lung-du-gia", "ruong-bac-thang-yen-minh"] },
      { title: "Qua miền đá", line: "Cao nguyên đá, dinh thự, phố cổ và cột cờ nơi địa đầu.", ids: ["doc-tham-ma", "cao-nguyen-sa-phin", "dinh-vua-meo", "pho-co-dong-van", "bai-da-mat-trang", "cot-co-lung-cu"] },
      { title: "Đèo và hẻm vực", line: "Con đèo nhìn xuống sông Nho Quế, các bản làng và phiên chợ Mèo Vạc.", ids: ["deo-ma-pi-leng", "song-nho-que", "thung-lung-pa-vi", "giang-chu-phin", "cho-phien-meo-vac", "cho-tinh-khau-vai"] },
      { title: "Ruộng bậc thang phía Tây", line: "Nhánh đi riêng về phía Hoàng Su Phì, nơi núi được vẽ thành từng bậc.", ids: ["hoang-su-phi", "cau-treo-ban-nhung"] },
    ],
  },
  {
    id: "phan-thiet",
    name: "Phan Thiết",
    mood: "cát",
    tagline: "Miền nắng gió",
    intro:
      "Từ đồi cát và mặt hồ trắng đến làng chài, tháp Chăm và những bãi đá ven biển, Phan Thiết là miền nắng gió. Hợp với người thích nhìn ánh sáng đổi màu suốt ngày: sáng sớm trên đồi cát, trưa gió biển, chiều ở làng chài.",
    hero: "/images/phan-thiet/hero.webp",
    heroPosition: "50% 60%",
    heroAlt: "Đồi cát trắng Mũi Né",
    credit: {
      author: "Chris Blackhead",
      work: "Mui Ne - White sanddunes.JPG (Wikimedia Commons)",
      url: "https://commons.wikimedia.org/wiki/File:Mui_Ne_-_White_sanddunes.JPG",
      license: "CC BY-SA 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    },
    ink: "#865019",
    tint: "#F0E1C8",
    ambient: "sand",
    center: [10.98, 108.25],
    zoom: 9,
    featured: ["doi-cat-bay", "bau-trang", "mui-ne", "lang-chai-mui-ne"],
    journeyTitle: "Từ đồi cát ra biển",
    journeyLine: "Một ngày đi từ cát, gió, làng chài đến tháp và đảo.",
    chapters: [
      { title: "Đồi cát", line: "Cát trắng, cát vàng và mặt hồ giữa cát, đẹp nhất khi nắng còn thấp.", ids: ["bau-trang", "doi-cat-bay", "suoi-tien-mui-ne", "thac-ta-pua"] },
      { title: "Biển và gió", line: "Những bãi biển, bãi đá và cánh đồng điện gió của vùng nhiều nắng.", ids: ["mui-ne", "bai-da-ong-dia", "bai-bien-co-thach", "bai-ca-duoc", "canh-dong-dien-gio-tuy-phong"] },
      { title: "Làng chài và phố biển", line: "Bến thuyền, nhà ga, nhà thờ và những nơi gắn với đời sống Phan Thiết.", ids: ["lang-chai-mui-ne", "toan-canh-phan-thiet", "ga-phan-thiet", "nha-tho-phan-thiet", "dinh-van-thuy-tu", "truong-duc-thanh"] },
      { title: "Tháp, núi và đảo", line: "Dấu tích Chăm, hải đăng, núi và hòn đảo ngoài khơi.", ids: ["thap-po-sah-inu", "hai-dang-ke-ga", "nui-ta-cu", "dao-phu-quy"] },
    ],
  },
];

export const REGION_MAP: Record<RegionId, Region> = Object.fromEntries(REGIONS.map((r) => [r.id, r])) as Record<RegionId, Region>;

export const INTERESTS: { id: InterestId; name: string; hint: string }[] = [
  { id: "thien-nhien", name: "Thiên nhiên và cảnh quan", hint: "Núi, rừng, biển, hồ, thác" },
  { id: "chup-anh", name: "Chụp ảnh và ánh sáng đẹp", hint: "Góc nhìn, giờ vàng, khung cảnh" },
  { id: "yen-tinh", name: "Yên tĩnh và đi chậm", hint: "Ít ồn ào, hợp ngồi và nhìn" },
  { id: "phieu-luu", name: "Phiêu lưu và cung đường", hint: "Đèo, đường dài, vận động" },
  { id: "van-hoa", name: "Văn hóa và di sản", hint: "Kiến trúc, lịch sử, tín ngưỡng" },
  { id: "am-thuc", name: "Ẩm thực và đời sống", hint: "Chợ, quán, nhịp sống địa phương" },
  { id: "vui-choi", name: "Vui chơi và giải trí", hint: "Hoạt động, công viên, trải nghiệm" },
];
export const INTEREST_MAP = Object.fromEntries(INTERESTS.map((i) => [i.id, i])) as Record<InterestId, (typeof INTERESTS)[number]>;

export const HOME_FEATURED = ["caudat", "hai-dang-vung-tau", "deo-ma-pi-leng", "doi-cat-bay", "xuanhuong"];
