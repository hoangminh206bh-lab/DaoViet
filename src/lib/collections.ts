import type { IPlace } from "./data";

export interface Collection { id: string; vi: string; en: string; descVi: string; descEn: string; intents?: string[]; test: (p: IPlace) => boolean }
const has = (p: IPlace, ...x: string[]) => x.some((k) => p.i.includes(k));
const tag = (p: IPlace, ...x: string[]) => x.some((k) => p.t.includes(k));
/** Bộ sưu tập theo chủ đề: mỗi địa danh vẫn chỉ có một ID gốc, bộ sưu tập chỉ là phép lọc. */
export const COLLECTIONS: Collection[] = [
  { id: "di-cham", vi: "Những nơi để đi chậm", en: "Places to slow down", descVi: "Không gian yên, đường đi dễ, đủ lý do để ngồi lại lâu.", descEn: "Quiet places with easy walking and reasons to stay.", intents: ["nhe"], test: (p) => has(p, "yen-tinh") && p.w <= 2 },
  { id: "mot-ngay", vi: "Một ngày không cần vội", en: "A day without hurry", descVi: "Điểm dừng nhẹ, ngắn, hợp để ghép thành một ngày thong thả.", descEn: "Short, gentle stops that add up to a relaxed day.", test: (p) => has(p, "yen-tinh", "nghi-duong") && p.w === 1 && p.d <= 120 },
  { id: "cung-duong", vi: "Những cung đường đáng nhớ", en: "Memorable roads", descVi: "Đèo, ghềnh và đường ven biển nơi chặng đi cũng là điểm đến.", descEn: "Passes, headlands and coast roads where the journey is the point.", test: (p) => tag(p, "cao") && has(p, "phieu-luu") },
  { id: "tren-cao", vi: "Việt Nam nhìn từ trên cao", en: "Vietnam from above", descVi: "Đỉnh núi, đèo, hải đăng và đài ngắm cảnh.", descEn: "Peaks, passes, lighthouses and viewpoints.", intents: ["may"], test: (p) => tag(p, "cao") },
  { id: "sau-hoang-hon", vi: "Thành phố sau khi mặt trời lặn", en: "Cities after sunset", descVi: "Phố đi bộ, chợ đêm, cầu đèn và những bờ sông về tối.", descEn: "Night markets, lit bridges and riverfronts.", intents: ["dem"], test: (p) => tag(p, "dem") || has(p, "ve-dem") },
  { id: "hai-nguoi", vi: "Những nơi dành cho hai người", en: "For two", descVi: "Hồ, hoàng hôn, đường đi chậm và những góc yên.", descEn: "Lakes, sunsets and quiet corners.", intents: ["doi"], test: (p) => has(p, "lang-man") },
  { id: "ben-ho", vi: "Những buổi sáng bên mặt hồ", en: "Mornings by the water", descVi: "Hồ và mặt nước, đẹp nhất lúc sáng sớm.", descEn: "Lakes and waterways at their best at dawn.", test: (p) => tag(p, "ho", "sang-ho") },
  { id: "it-di-bo", vi: "Một chuyến đi ít phải đi bộ", en: "A low-walking trip", descVi: "Điểm tham quan có thể đi xe đến sát và đi bộ rất ít.", descEn: "Places you can reach by vehicle with minimal walking.", test: (p) => p.w === 1 && !!p.img },
  { id: "am-thuc", vi: "Khám phá Việt Nam qua ẩm thực", en: "Vietnam through food", descVi: "Chợ, phố ăn, làng chài và quán gắn với món địa phương.", descEn: "Markets, street food and fishing villages.", intents: ["an"], test: (p) => tag(p, "an") || has(p, "am-thuc") },
  { id: "trong-nha", vi: "Ngày mưa vẫn có chỗ đi", en: "Rainy-day places", descVi: "Bảo tàng, nhà cổ, hang động và các điểm trong nhà.", descEn: "Museums, old houses and caves.", intents: ["nha"], test: (p) => tag(p, "trongnha") || has(p, "trong-nha") },
];

export interface SeasonEvent { id: string; months: number[]; vi: string; en: string; region: string; ids?: string[]; q: string }
/** Mốc theo mùa chỉ mang tính tham khảo biên tập; thời điểm thật thay đổi theo năm và thời tiết. */
export const SEASONS: SeasonEvent[] = [
  { id: "mai-dao", months: [1, 2, 3], vi: "Hoa mận, hoa đào trên cao nguyên Mộc Châu", en: "Plum and peach blossom on the Mộc Châu plateau", region: "moc-chau", q: "Mộc Châu hoa mận" },
  { id: "anh-dao", months: [1, 2], vi: "Mai anh đào Đà Lạt thường nở vào đầu năm", en: "Cherry blossom in Đà Lạt, usually early in the year", region: "da-lat", q: "Đà Lạt mai anh đào" },
  { id: "hoa-ca-phe", months: [2, 3], vi: "Hoa cà phê nở trắng quanh Buôn Ma Thuột", en: "Coffee blossom around Buôn Ma Thuột", region: "buon-ma-thuot", q: "Buôn Ma Thuột hoa cà phê" },
  { id: "bien-trung", months: [3, 4, 5, 6, 7, 8], vi: "Mùa biển đẹp ở Quy Nhơn, Phú Yên, Nha Trang", en: "Beach season in Quy Nhơn, Phú Yên and Nha Trang", region: "quy-nhon", ids: [], q: "mùa biển miền Trung" },
  { id: "lua-chiem", months: [5, 6], vi: "Lúa chín vụ chiêm ở Tràng An – Tam Cốc", en: "Ripening rice at Tràng An – Tam Cốc", region: "ninh-binh", ids: ["tam-coc-bich-dong", "trang-an"], q: "Tam Cốc lúa chín" },
  { id: "rua", months: [5, 6, 7, 8, 9], vi: "Mùa rùa biển lên bờ đẻ trứng ở Côn Đảo (theo quy định bảo tồn)", en: "Turtle nesting season on Côn Đảo, under conservation rules", region: "con-dao", ids: ["vuon-quoc-gia-con-dao"], q: "Côn Đảo rùa biển" },
  { id: "thac", months: [7, 8, 9], vi: "Thác Bản Giốc nhiều nước nhất", en: "Ban Gioc waterfall at full flow", region: "cao-bang", ids: ["thac-ban-gioc", "dong-nguom-ngao"], q: "thác Bản Giốc mùa nước" },
  { id: "lua-chin", months: [9, 10], vi: "Lúa chín ở Hoàng Su Phì, Sa Pa, Mai Châu", en: "Ripe terraced rice in Hoàng Su Phì, Sa Pa and Mai Châu", region: "sa-pa", ids: ["hoang-su-phi", "thung-lung-muong-hoa", "ban-lac"], q: "ruộng bậc thang lúa chín" },
  { id: "nuoc-noi", months: [9, 10, 11], vi: "Mùa nước nổi ở rừng tràm Trà Sư và miền Tây", en: "Flood season in Trà Sư cajuput forest", region: "chau-doc", ids: ["rung-tram-tra-su"], q: "Trà Sư mùa nước nổi" },
  { id: "tam-giac-mach", months: [10, 11], vi: "Hoa tam giác mạch trên cao nguyên đá Hà Giang", en: "Buckwheat flowers on Hà Giang’s rocky plateau", region: "ha-giang", ids: ["cao-nguyen-sa-phin", "thung-lung-pa-vi"], q: "Hà Giang tam giác mạch" },
  { id: "da-quy", months: [11, 12], vi: "Hoa dã quỳ vàng ở Đà Lạt", en: "Yellow wild sunflowers in Đà Lạt", region: "da-lat", q: "Đà Lạt hoa dã quỳ" },
  { id: "bien-nam", months: [11, 12, 1, 2, 3, 4], vi: "Biển Phú Quốc, Vũng Tàu, Mũi Né ít mưa", en: "Dry-season sea at Phú Quốc, Vũng Tàu and Mũi Né", region: "phu-quoc", q: "Phú Quốc mùa khô" },
  { id: "mua-hue", months: [2, 3, 4], vi: "Huế dịu thời tiết, hợp thăm lăng tẩm", en: "Milder weather in Huế for the royal tombs", region: "hue", ids: ["lang-tu-duc", "lang-khai-dinh", "dai-noi-hue"], q: "Huế du lịch mùa nào" },
];

export interface ShortTrip { id: string; days: number; nights: number; key: string; label: string }
export const SHORT_TRIPS: ShortTrip[] = [
  { id: "half", days: 1, nights: 0, key: "trip.half", label: "half" },
  { id: "one", days: 1, nights: 0, key: "trip.one", label: "one" },
  { id: "2n1d", days: 2, nights: 1, key: "trip.2n1d", label: "2n1d" },
  { id: "3n2d", days: 3, nights: 2, key: "trip.3n2d", label: "3n2d" },
  { id: "weekend", days: 2, nights: 1, key: "trip.weekend", label: "weekend" },
];
