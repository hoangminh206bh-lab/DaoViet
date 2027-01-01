// Dạo Việt — Dữ liệu điểm đến, giá tham khảo, giờ mở cửa và chính sách dịch vụ cho Đà Lạt.
// Kiến trúc cấu hình theo điểm đến (DALAT_CONFIG) để tái sử dụng khi nhân rộng sang các vùng khác.
// Muốn sửa giá: đổi số ở đây rồi cập nhật CHECKED. Giá chưa có nguồn xác minh thì để null, không đoán.

export const CHECKED = "30/12/2026";

const MP = "https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/";
/* Nơi lấy giá: [tên hiện trên trang, link, mức nguồn: "official" (đơn vị vận hành công bố trực tiếp) | "secondary" (bài tổng hợp tham khảo)] */
export const SRC = {
  futa: ["Phương Trang, chuyến ngày 17/12/2026", "https://futabus.vn/", "official"],
  larita: ["LaRita Dalat, trang đặt phòng", "https://laritadalat.com/dat-phong/", "official"],
  laritaRule: ["LaRita Dalat, điều khoản", "https://laritadalat.com/chinh-sach/dieu-khoan/", "official"],
  pine: ["Pine Hill, trang phòng", "https://pinehillhoteldalat.com.vn/phong/", "official"],
  minhchien: ["Minh Chiến Hotel, quy định lưu trú", "https://minhchienhotel.com/quy-dinh-chinh-sach-dat-phong-bid41.html", "official"],
  cap: ["Dalattourist, trang cáp treo", "https://dalattourist.com.vn/hoat-dong/cap-treo-da-lat", "official"],
  ve: ["Dalattourist, trang đặt vé", "https://dalattourist.com.vn/dat-ve/buoc1", "official"],
  xe: ["MerPerle, bài tổng hợp thuê xe máy", `${MP}thue-xe-may-da-lat`, "secondary"],
  oto: ["Lâm Đồng Tours, bảng giá xe có tài xế, cập nhật 3/6/2026", "https://lamdongtours.com/thue-o-to-da-lat/", "official"],
  tlty: ["MerPerle, bài tham khảo Thung lũng Tình Yêu", `${MP}thung-lung-tinh-yeu-da-lat`, "secondary"],
  dinh: ["MerPerle, bài tham khảo Dinh Bảo Đại", `${MP}dinh-bao-dai-da-lat`, "secondary"],
  ga: ["MerPerle, bài tham khảo ga Đà Lạt", `${MP}ga-da-lat`, "secondary"],
  hoa: ["MerPerle, bài tham khảo vườn hoa", `${MP}vuon-hoa-thanh-pho-da-lat`, "secondary"],
  prenn: ["MerPerle, bài tham khảo đèo Prenn", `${MP}deo-prenn-da-lat`, "secondary"],
  datanla: ["MerPerle, bài tham khảo thác Datanla", `${MP}thac-datanla-da-lat`, "secondary"],
  mon: ["MerPerle, bài tham khảo đặc sản", `${MP}dac-san-da-lat`, "secondary"],
  cho: ["MerPerle, bài tham khảo chợ đêm", `${MP}cho-dem-da-lat`, "secondary"],
  xekhach: ["MerPerle, bài tham khảo xe đi Đà Lạt", `${MP}xe-di-da-lat`, "secondary"],
  sanbay: ["MerPerle, bài tham khảo sân bay Liên Khương", `${MP}san-bay-lien-khuong-di-da-lat`, "secondary"],
  puppy: ["Lâm Đồng Tours, vé ban ngày và giờ mở cửa Puppy Farm", "https://lamdongtours.com/dia-diem-du-lich-da-lat/check-in/nong-trai-cho-puppy-farm-da-lat/", "secondary"],
  culan: ["Làng Cù Lần, vé tham quan và giờ đón khách", "https://langculan.vn/activity/hoat-dong-hang-ngay/ve-tham-quan", "official"],
  tre: ["MerPerle, bài tổng hợp chiều cao miễn vé", `${MP}bo-tui-nhung-kinh-nghiem-du-lich-da-lat-co-tre-em`, "secondary"],
};

/* Nơi xuất phát phổ biến: không mặc định mọi khách đi từ TP.HCM.
   roadHours: ngồi xe một chiều cỡ mấy tiếng vào ngày thường. Giờ tới, giờ về của xe sáng và xe nhà tính từ số này; null là chưa rõ.
   TP.HCM, Nha Trang, Đà Nẵng theo nguồn xekhach (cập nhật 08/12/2026); Cần Thơ theo vietnamtourism.com (10/12/2026: 9 giờ 15 đến 12 giờ 10).
   overDay: đường bộ mất hơn một ngày, xe đêm hay xe sáng đều không tới kịp như lịch. preferFly: quá xa, nhắc đổi sang máy bay. */
export const ORIGINS = {
  hcm: { name: "TP.HCM", roadHours: 7 },
  hn: { name: "Hà Nội", roadHours: null, overDay: true, preferFly: true },
  dn: { name: "Đà Nẵng", roadHours: 13, preferFly: true },
  nt: { name: "Nha Trang", roadHours: 4 },
  ct: { name: "Cần Thơ", roadHours: 10 },
  khac: { name: "Tỉnh, thành khác", roadHours: null },
};

/* Các mức chiều cao và nhóm tuổi trẻ em để áp đúng chính sách từng dịch vụ */
export const CHILD_HEIGHTS = {
  u100: { name: "Dưới 1m", cm: 95 },
  h100_120: { name: "1m – dưới 1m2", cm: 110 },
  h120_132: { name: "1m2 – dưới 1m32", cm: 125 },
  h132_140: { name: "1m32 – dưới 1m4", cm: 135 },
  o140: { name: "Từ 1m4 trở lên", cm: 145 },
};
export const CHILD_AGES = {
  u2: { name: "Dưới 2 tuổi", slow: 15, seatOwn: false },
  a2_5: { name: "2 – 5 tuổi", slow: 10, seatOwn: true },
  a6_11: { name: "6 – 11 tuổi", slow: 0, seatOwn: true },
};

/* Đi ngày nào. jam: phần kẹt xe [ít, nhiều] cộng vào mỗi chặng; bus: xe đêm tới nơi cỡ mấy giờ; day: xe sáng, xe nhà rời TP.HCM lúc 6 giờ thì tới nơi cỡ mấy giờ (phút), nơi khác co giãn theo roadHours.
   Chưa có nơi nào đo kẹt xe hay xếp hàng ở Đà Lạt, nên jam ở đây và wait ở PLACES là ước tính của Dạo Việt. */
export const WHEN = {
  thuong: { name: "Ngày thường", jam: [0, 0.3], bus: "5–7 giờ", late: 0, day: 13 * 60 + 30 },
  cuoi: { name: "Cuối tuần", jam: [0.2, 0.8], bus: "5–7 giờ", late: 15, day: 14 * 60 + 30 },
  le: { name: "Lễ, Tết", jam: [0.5, 1.6], bus: "5–9 giờ", late: 30, day: 16 * 60 },
};

/* Ngày nghỉ lễ, để chọn ngày đi là trang biết ngày thường hay ngày lễ. Mỗi năm thêm lịch mới vào đây.
   Năm 2027 tính theo ngày lễ trong luật và tin báo, chưa đọc được văn bản gốc; khách vẫn đổi loại ngày bằng tay được. */
export const HOLIDAYS = [
  ["2027-01-01", "2027-01-03", "Tết Dương lịch"],
  ["2027-02-04", "2027-02-10", "Tết Nguyên đán"],
  ["2027-04-16", "2027-04-18", "Giỗ Tổ Hùng Vương"],
  ["2027-04-30", "2027-05-03", "lễ 30/4 và 1/5"],
  ["2027-09-02", "2027-09-05", "Quốc khánh"],
  ["2027-11-24", "2027-11-24", "Ngày Văn hóa Việt Nam"],
];

/* Đi kiểu nào: thư thả thì ở mỗi nơi lâu nhất và mỗi buổi chừa nửa tiếng nghỉ, đi nhiều thì ghé nhanh nhất */
export const PACES = {
  cham: { name: "Thư thả", rest: 30 },
  vua: { name: "Cân bằng", rest: 0 },
  nhieu: { name: "Khám phá nhiều", rest: 0 },
};

/** Khu chợ và hồ Xuân Hương, điểm mốc mặc định ở trung tâm Đà Lạt */
export const BASE = [11.9404, 108.4380];

/* Khu vực lưu trú tại Đà Lạt để tính khoảng cách di chuyển sát thực tế hơn */
export const STAY_AREAS = {
  "trung-tam": { name: "Trung tâm / Hồ Xuân Hương", at: BASE },
  "tuyen-lam": { name: "Khu Hồ Tuyền Lâm", at: [11.8940, 108.4310] },
  "trai-mat": { name: "Trại Mát / hướng Cầu Đất", at: [11.9430, 108.4980] },
  "bac": { name: "Hướng Thung lũng Tình Yêu / Langbiang", at: [11.9780, 108.4480] },
};

const H = (h, m = 0) => h * 60 + m;
const ALL_DAY = [[H(5), H(22)]];

/* Chính sách chiều cao theo từng điểm (tham khảo bảng chiều cao miễn vé và trang bán vé Dalattourist/MerPerle).
   freeUnder: dưới mức cm này miễn vé; kidUnder: dưới mức cm này tính giá trẻ em; null = chưa xác minh ngưỡng.
   freeAges: nhóm tuổi được miễn vé dù cao bao nhiêu; freeText: câu ghi trên bảng tiền.
   Trang đặt vé Dalattourist (Datanla, Langbiang, cáp treo) ghi: dưới 1m miễn vé, từ 1m đến dưới 1m4 giá trẻ em. */
const KID_120 = { freeUnder: 100, kidUnder: 120, note: "dưới 1m miễn vé, 1m–dưới 1m2 giá trẻ em, từ 1m2 giá người lớn" };
const KID_140 = { freeUnder: 100, kidUnder: 140, note: "dưới 1m miễn vé, 1m–dưới 1m4 giá trẻ em, từ 1m4 giá người lớn" };
const KID_DINH = { freeUnder: 0, kidUnder: 120, note: "dưới 1m2 giá trẻ em, từ 1m2 giá người lớn" };
const KID_GA = { freeUnder: 132, kidUnder: 132, freeAges: ["u2", "a2_5"], freeText: "bé dưới 6 tuổi hoặc dưới 1m32", note: "dưới 6 tuổi hoặc dưới 1m32 miễn vé vào ga" };
const KID_UNKNOWN = { freeUnder: null, kidUnder: null, note: "chưa xác minh giá trẻ em, tạm tính như người lớn" };

/* Vé một người: adult và kid là số tiền, hoặc [thấp, cao]. free: không bán vé. Không có adult lẫn free nghĩa là chưa rõ giá.
   le: giá khác trong ngày lễ. go: ở chơi [nhanh, thong thả] mấy phút. wait: xếp hàng nhiều nhất mấy phút vào [ngày thường, cuối tuần, lễ].
   sector: hướng địa lý (center/south/north/east/west) để gom điểm cùng tuyến, hạn chế đi vòng. */
export const PLACES = {
  xuanhuong: { free: true, open: ALL_DAY, go: [45, 90], sector: "center" },
  lamvien: { free: true, open: ALL_DAY, go: [30, 45], sector: "center" },
  nhathotho: { free: true, open: [[H(6), H(18)]], go: [20, 40], sector: "center" },
  "cap-treo-da-lat": { adult: 150000, kid: 120000, kidRule: KID_140, src: "cap", how: "vé khứ hồi", open: [[H(7, 30), H(11, 45)], [H(13), H(16, 45)]], weekend: [[H(7, 30), H(16, 45)]], go: [40, 60], wait: [5, 25, 60], sector: "south" },
  truclam: { free: true, open: [[H(7), H(17)]], go: [60, 90], sector: "south" },
  langbiang: { adult: 50000, kid: 25000, kidRule: KID_140, src: "ve", open: [[H(7, 30), H(17)]], early: true, go: [60, 120], wait: [0, 10, 20], sector: "north" },
  linhphuoc: { free: true, open: [[H(7), H(17)]], go: [60, 90], wait: [0, 0, 15], sector: "east" },
  chodem: { free: true, night: true, go: [60, 120], sector: "center" },
  datanla: { adult: 80000, kid: 50000, kidRule: KID_140, src: "ve", how: "thác 1", open: [[H(7, 30), H(16, 30)]], go: [60, 90], wait: [0, 10, 20], sector: "south" },
  vuonhoa: { adult: 100000, kid: 50000, kidRule: KID_120, src: "hoa", open: [[H(6, 30), H(18)]], go: [60, 90], wait: [0, 10, 20], sector: "center" },
  dinh: { adult: 60000, kid: 40000, kidRule: KID_DINH, src: "dinh", open: [[H(7), H(17, 30)]], go: [60, 90], wait: [0, 10, 20], sector: "center" },
  thunglungtinhyeu: { adult: 250000, kid: [125000, 150000], kidRule: KID_140, le: { adult: 270000 }, src: "tlty", how: "gồm xe điện, đạp vịt", open: [[H(7), H(17)]], go: [150, 240], wait: [0, 10, 25], sector: "north" },
  tuyenlam: { free: true, open: [[H(6), H(17, 30)]], go: [60, 120], sector: "south" },
  ga: { adult: 50000, kid: 0, kidRule: KID_GA, src: "ga", how: "vào ga, chưa gồm vé tàu", open: [[H(7), H(17)]], go: [30, 60], wait: [0, 10, 20], sector: "center" },
  caudat: { free: true, open: [[H(7, 30), H(17)]], early: true, go: [60, 120], sector: "east" },
  domainemarie: { free: true, open: [[H(7), H(17, 30)]], go: [20, 40], sector: "center" },
  "thac-prenn": { adult: 220000, kid: null, kidRule: KID_UNKNOWN, le: { adult: 255000 }, src: "prenn", open: [[H(7, 30), H(17)]], go: [120, 180], wait: [0, 10, 25], sector: "south" },
  "ca-phe-tung": { free: true, how: "chỉ trả tiền nước", open: [[H(7), H(21, 30)]], go: [30, 60], wait: [0, 10, 20], sector: "center" },
  "ho-than-tho": { open: [[H(8), H(17)]], go: [45, 75], sector: "east" },
  "chua-linh-son": { free: true, open: [[H(6), H(18)]], go: [20, 40], sector: "center" },
  "bao-tang-lam-dong": { open: [[H(7, 30), H(11, 30)], [H(13, 30), H(17)]], go: [45, 75], sector: "center" },
  "thung-lung-vang": { open: [[H(7), H(16, 30)]], go: [120, 180], sector: "north" },
  "bao-tang-tra-long-dinh": { open: [[H(8), H(16, 30)]], go: [45, 75], sector: "east" },
  "cho-da-lat": { free: true, open: [[H(6), H(18)]], go: [40, 75], wait: [0, 0, 10], sector: "center" },
  "lang-cu-lan": {
    adult: 200000, kid: null, kidRule: KID_UNKNOWN, src: "culan", how: "vé tham quan, chưa gồm xe Jeep",
    open: [[H(7, 30), H(17)]], weekend: [[H(7, 30), H(17, 30)]], holidayOpen: [[H(7, 30), H(17, 30)]],
    go: [60, 90], sector: "north",
  },
  "thien-vien-van-hanh": { free: true, open: [[H(7), H(19)]], go: [40, 75], sector: "north" },
  "puppy-farm": {
    adult: 120000, kid: 70000, src: "puppy", how: "vé ban ngày cho cả hai khu",
    kidRule: {
      freeUnder: 90, kidUnder: 131, note: "dưới 90 cm miễn vé, 90–130 cm giá trẻ em, trên 130 cm giá người lớn",
      // Hai nhóm chiều cao trên biểu mẫu nằm giữa hai mức vé.
      split: { u100: ["free", "kid"], h120_132: ["kid", "adult"] },
    },
    open: [[H(7, 30), H(17, 30)]], go: [150, 240], sector: "west",
  },
};

/* Chơi thêm ở nơi đã chọn, go và wait thay cho số của nơi đó */
export const EXTRAS = {
  radar: {
    at: "langbiang", name: "Xe lên đỉnh Radar", note: "ghép đủ 6 khách mới chạy",
    adult: 120000, kid: 120000,
    kidRule: { freeUnder: null, kidUnder: null, note: "tính theo chỗ ngồi xe Jeep (hỏi trực tiếp nếu bé nhỏ ngồi chung)" },
    src: "ve", go: [120, 180], wait: [15, 25, 60],
  },
  truot: {
    at: "datanla", name: "Xe trượt máng thác 1", note: "khứ hồi",
    adult: 130000, kid: 90000,
    kidRule: KID_140,
    src: "datanla", go: [90, 120], wait: [5, 20, 45],
  },
};

/* Phân loại lưu trú */
export const STAY_TYPES = {
  all: "Tất cả",
  khachsan: "Khách sạn",
  homestay: "Homestay",
  villa: "Villa",
  resort: "Resort",
};

/* Chỗ ngủ. rooms: [tên phòng, mấy khách, giá một đêm] (null nếu chưa công bố giá cố định để tránh bịa giá).
   inAt, outAt: giờ nhận, trả phòng (phút). early: phụ thu khi vào phòng lúc 6 giờ sáng, tính theo phần tiền phòng; null là không công bố.
   sourceType: "recommended" (Dạo Việt đề xuất có bảng giá công bố) | "category" (nhóm loại hình cần nhập giá thực tế). */
export const STAYS = {
  larita: {
    name: "LaRita Dalat", type: "khachsan", sourceType: "recommended", area: "trung-tam",
    where: "Sát hồ Xuân Hương, cách chợ 1 km", src: "larita", rule: "laritaRule",
    rooms: [["phòng áp mái", 2, 600000], ["phòng ba người", 3, 850000], ["phòng gia đình", 4, 1150000]],
    inAt: H(13), outAt: H(11), early: 0.5, bag: "Nhận giữ đồ từ 7:00",
    kidPolicy: "Hỏi trực tiếp lễ tân về phụ thu trẻ em theo độ tuổi.",
  },
  pine: {
    name: "Pine Hill, có cửa sổ", type: "khachsan", sourceType: "recommended", area: "trung-tam",
    where: "Gần trung tâm", src: "pine",
    rooms: [["phòng đôi", 2, 600000], ["phòng gia đình", 4, 990000]],
    inAt: H(14), outAt: H(12), early: null, ask: "0981 393 039",
    kidPolicy: "Hỏi trực tiếp số 0981 393 039 về phụ thu trẻ em.",
  },
  pine0: {
    name: "Pine Hill, không cửa sổ", type: "khachsan", sourceType: "recommended", area: "trung-tam",
    where: "Cùng khách sạn, phòng rẻ hơn", src: "pine",
    rooms: [["phòng đôi", 2, 500000], ["phòng gia đình", 4, 900000]],
    inAt: H(14), outAt: H(12), early: null, ask: "0981 393 039",
    kidPolicy: "Hỏi trực tiếp số 0981 393 039 về phụ thu trẻ em.",
  },
  homestay: {
    name: "Homestay", type: "homestay", sourceType: "category", area: "trung-tam",
    where: "",
    rooms: null, unitCap: 2, unitName: "phòng homestay",
    inAt: H(14), outAt: H(12), early: null,
    bag: "",
    kidPolicy: "",
    priceNote: "",
  },
  villa: {
    name: "Villa nguyên căn", type: "villa", sourceType: "category", area: "bac",
    where: "",
    rooms: null, unitCap: 8, unitName: "căn villa",
    inAt: H(14), outAt: H(12), early: null,
    bag: "",
    kidPolicy: "",
    priceNote: "",
  },
  resort: {
    name: "Resort", type: "resort", sourceType: "category", area: "tuyen-lam",
    where: "",
    rooms: null, unitCap: 2, unitName: "phòng resort",
    inAt: H(14), outAt: H(12), early: null,
    bag: "",
    kidPolicy: "",
    priceNote: "",
  },
};

/* price: vé TP.HCM đi Đà Lạt. back: vé Đà Lạt về TP.HCM, chưa xem được giá thì để 0 (trang ghi "chưa có giá"). usual: giá các nhà xe, khách nhập lệch xa thì trang nhắc xem lại */
export const BUS = { price: 320000, back: 0, src: "futa", usual: [200000, 550000], usualSrc: "xekhach" };
/* Xe buýt sân bay Liên Khương về phố, một người một lượt */
export const AIRPORT = { price: 50000, src: "sanbay" };
/* Khoảng đệm ước tính khi đi máy bay qua sân bay Liên Khương (28 km):
   landToCityMin: ~30 phút nhận hành lý + 45–60 phút đi xe về trung tâm.
   cityToFlightMin: ~45–60 phút ra sân bay + 75–90 phút làm thủ tục, ký gửi và an ninh trước giờ cất cánh. */
export const FLIGHT_BUFFERS = { landToCityMin: 90, cityToFlightMin: 135, holidayAddMin: 15 };
/* Đi lại trong phố, giá một ngày. le: ngày lễ nhân thêm [ít, nhiều] */
export const RIDES = {
  may: { name: "Thuê xe máy", unit: "xe máy", seats: 2, day: [120000, 150000], le: [1.3, 1.5], src: "xe", need: "phải có bằng lái" },
  oto: { name: "Ô tô có tài xế" },
  khong: { name: "Taxi, hoặc có xe sẵn", line: "Không tính tiền thuê xe" },
};
/* Ô tô có tài xế: totalSeats là tổng số ghế kể cả tài xế, passengers là số khách tối đa.
   "Xe 4 chỗ" là cách gọi theo số khách: xe có 5 ghế, chở được 4 khách. Xe 7 và 16 chỗ thì gọi theo tổng số ghế.
   day: giá một ngày [nội thành, ngoại thành], đã gồm tài xế và xăng, chạy 7 giờ 30 tới 17 giờ 30. */
export const CARS = {
  4: { totalSeats: 5, passengers: 4, seats: 4, day: [900000, 1100000], src: "oto" },
  7: { totalSeats: 7, passengers: 6, seats: 6, day: [1000000, 1200000], src: "oto" },
  16: { totalSeats: 16, passengers: 15, seats: 15, day: [1500000, 1700000], src: "oto" },
};

/* Bữa ăn mẫu Đà Lạt có nguồn giá: part là bữa nào (chuyến nhiều ngày xoay vòng hợp lý). per: mấy người một phần. */
export const FOODS = [
  { name: "Bánh mì xíu mại", meal: "sáng ngày 1", part: "sang1", price: [15000, 40000], src: "mon" },
  { name: "Bánh ướt lòng gà", meal: "trưa ngày 1", part: "trua1", price: [35000, 35000], src: "mon" },
  { name: "Lẩu gà lá é", meal: "tối ngày 1", part: "toi1", price: [200000, 200000], per: 2, unit: "nồi nửa con", src: "mon" },
  { name: "Bánh tráng nướng", meal: "chợ đêm", part: "cho", price: [15000, 35000], src: "mon" },
  { name: "Sữa đậu nành nóng", meal: "chợ đêm", part: "cho", price: [10000, 15000], src: "mon" },
  { name: "Bánh căn", meal: "sáng ngày 2", part: "sang2", price: [20000, 20000], src: "mon" },
  { name: "Nem nướng", meal: "trưa ngày 2", part: "trua2", price: [45000, 45000], src: "mon" },
  { name: "Bún hoặc cơm trong chợ", meal: "tối ngày 2", part: "toi2", price: [35000, 60000], src: "cho" },
];
/* Bữa ăn bổ sung khi chuyến đi từ 3 ngày trở lên (tái dùng cùng bảng giá đã có nguồn, không bịa giá mới) */
export const EXTRA_DAY_MEALS = {
  sang: { name: "Bánh căn hoặc bánh mì xíu mại", price: [15000, 40000], src: "mon" },
  trua: { name: "Bánh ướt lòng gà hoặc nem nướng", price: [35000, 45000], src: "mon" },
  toi: { name: "Bún, cơm hoặc lẩu tối", price: [35000, 60000], src: "cho" },
};
export const PARKING = { price: [10000, 20000], src: "cho" };

/* Gói gợi ý điểm đến theo sở thích, ngân sách và đối tượng khách */
export const PRESETS = {
  tieuchuan: {
    name: "Lần đầu",
    ids: ["xuanhuong", "lamvien", "nhathotho", "cap-treo-da-lat", "truclam", "chodem", "langbiang", "linhphuoc"],
  },
  tietkiem: {
    name: "Miễn phí vé",
    ids: ["xuanhuong", "lamvien", "nhathotho", "truclam", "tuyenlam", "linhphuoc", "caudat", "domainemarie", "chodem"],
  },
  giadinh: {
    name: "Có trẻ em",
    ids: ["xuanhuong", "lamvien", "vuonhoa", "ga", "cap-treo-da-lat", "truclam", "thunglungtinhyeu", "chodem"],
  },
  thiennhien: {
    name: "Thiên nhiên",
    ids: ["caudat", "linhphuoc", "tuyenlam", "datanla", "langbiang", "xuanhuong", "chodem"],
  },
  vanhoa: {
    name: "Nhà cổ, kiến trúc",
    ids: ["ga", "dinh", "nhathotho", "domainemarie", "bao-tang-lam-dong", "ca-phe-tung", "xuanhuong", "chodem"],
  },
};

/** Cấu hình đầy đủ cho điểm đến Đà Lạt — mẫu chuẩn để nhân rộng cho các vùng khác */
export const DALAT_CONFIG = {
  regionId: "da-lat",
  name: "Đà Lạt",
  airportName: "Liên Khương",
  airportDistKm: 28,
  checked: CHECKED,
  base: BASE,
  pairIds: ["cap-treo-da-lat", "truclam"],
  pairRideMin: 25,
  nightId: "chodem",
  defaultPlaces: PRESETS.tieuchuan.ids,
  defaultExtras: ["radar"],
  defaultStay: "larita",
  origins: ORIGINS,
  roadBase: ORIGINS.hcm.roadHours, // WHEN.day tính cho chặng dài mấy tiếng
  when: WHEN,
  holidays: HOLIDAYS,
  paces: PACES,
  stayAreas: STAY_AREAS,
  stayTypes: STAY_TYPES,
  stays: STAYS,
  places: PLACES,
  extras: EXTRAS,
  bus: BUS,
  airport: AIRPORT,
  flightBuffers: FLIGHT_BUFFERS,
  rides: RIDES,
  cars: CARS,
  foods: FOODS,
  extraDayMeals: EXTRA_DAY_MEALS,
  parking: PARKING,
  presets: PRESETS,
  src: SRC,
};
