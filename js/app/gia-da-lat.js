// Dạo Việt — Giá và giờ giấc dùng cho trang "Đà Lạt 2 ngày 1 đêm hết bao nhiêu".
// Muốn sửa giá: đổi số ở đây rồi đổi ngày trong CHECKED, trang tự cộng lại. Giá chưa chắc thì để null, đừng đoán.

export const CHECKED = "29/12/2026";

const MP = "https://merperle.vn/vi/properties/merperle-dalat-hotel/articles/";
/* Nơi lấy giá: [tên hiện trên trang, link] */
export const SRC = {
  futa: ["Phương Trang, chuyến ngày 17/12/2026", "https://futabus.vn/"],
  larita: ["LaRita Dalat, trang đặt phòng", "https://laritadalat.com/dat-phong/"],
  laritaRule: ["LaRita Dalat, điều khoản", "https://laritadalat.com/chinh-sach/dieu-khoan/"],
  pine: ["Pine Hill, trang phòng", "https://pinehillhoteldalat.com.vn/phong/"],
  minhchien: ["Minh Chiến Hotel, quy định lưu trú", "https://minhchienhotel.com/quy-dinh-chinh-sach-dat-phong-bid41.html"],
  cap: ["Dalattourist, trang cáp treo", "https://dalattourist.com.vn/hoat-dong/cap-treo-da-lat"],
  ve: ["Dalattourist, trang đặt vé", "https://dalattourist.com.vn/dat-ve/buoc1"],
  xe: ["MerPerle, bài thuê xe máy", `${MP}thue-xe-may-da-lat`],
  tlty: ["MerPerle, bài Thung lũng Tình Yêu", `${MP}thung-lung-tinh-yeu-da-lat`],
  dinh: ["MerPerle, bài Dinh Bảo Đại", `${MP}dinh-bao-dai-da-lat`],
  ga: ["MerPerle, bài ga Đà Lạt", `${MP}ga-da-lat`],
  hoa: ["MerPerle, bài vườn hoa", `${MP}vuon-hoa-thanh-pho-da-lat`],
  prenn: ["MerPerle, bài đèo Prenn", `${MP}deo-prenn-da-lat`],
  datanla: ["MerPerle, bài thác Datanla", `${MP}thac-datanla-da-lat`],
  mon: ["MerPerle, bài đặc sản", `${MP}dac-san-da-lat`],
  cho: ["MerPerle, bài chợ đêm", `${MP}cho-dem-da-lat`],
};

/* Đi ngày nào. jam: phần kẹt xe [ít, nhiều] cộng vào mỗi chặng; bus: xe đêm tới nơi cỡ mấy giờ; day: xe sáng và xe nhà tới nơi cỡ mấy giờ (phút).
   Chưa có nơi nào đo kẹt xe hay xếp hàng ở Đà Lạt, nên jam ở đây và wait ở PLACES là ước tính. Đi thực tế thấy khác thì sửa. */
export const WHEN = {
  thuong: { name: "Ngày thường", line: "Đường thoáng, ít xếp hàng", jam: [0, .3], bus: "5–7 giờ", late: 0, day: 13 * 60 + 30 },
  cuoi: { name: "Cuối tuần", line: "Đông, chờ cáp treo lâu", jam: [.2, .8], bus: "5–7 giờ", late: 15, day: 14 * 60 + 30 },
  le: { name: "Lễ, Tết", line: "Kẹt xe, việc gì cũng chậm", jam: [.5, 1.6], bus: "5–9 giờ", late: 30, day: 16 * 60 },
};

/** Khu chợ và hồ Xuân Hương, nơi tính đường đi và về */
export const BASE = [11.9404, 108.4380];

const H = (h, m = 0) => h * 60 + m;
const ALL_DAY = [[H(5), H(22)]];

/* Vé một người: adult và kid là số tiền, hoặc [thấp, cao]. free: không bán vé. Không có adult lẫn free nghĩa là chưa rõ giá.
   le: giá khác trong ngày lễ. go: ở chơi [nhanh, thong thả] mấy phút. wait: xếp hàng nhiều nhất mấy phút vào [ngày thường, cuối tuần, lễ]. */
export const PLACES = {
  xuanhuong: { free: true, open: ALL_DAY, go: [45, 90] },
  lamvien: { free: true, open: ALL_DAY, go: [30, 45] },
  nhathotho: { free: true, open: [[H(6), H(18)]], go: [20, 40] },
  "cap-treo-da-lat": { adult: 150000, kid: 120000, src: "cap", how: "vé khứ hồi", open: [[H(7, 30), H(12)], [H(13), H(16, 45)]], weekend: [[H(7, 30), H(16, 45)]], go: [40, 60], wait: [5, 25, 60] },
  truclam: { free: true, open: [[H(7), H(17)]], go: [60, 90] },
  langbiang: { adult: 50000, kid: 25000, src: "ve", open: [[H(7, 30), H(17)]], early: true, go: [60, 120], wait: [0, 10, 20] },
  linhphuoc: { free: true, open: [[H(7), H(17)]], go: [60, 90], wait: [0, 0, 15] },
  chodem: { free: true, night: true, go: [60, 120] },
  datanla: { adult: 80000, kid: 50000, src: "ve", how: "thác 1", open: [[H(7, 30), H(16, 30)]], go: [60, 90], wait: [0, 10, 20] },
  vuonhoa: { adult: 100000, kid: 50000, src: "hoa", open: [[H(6, 30), H(18)]], go: [60, 90], wait: [0, 10, 20] },
  dinh: { adult: 60000, kid: 40000, src: "dinh", open: [[H(7), H(17, 30)]], go: [60, 90], wait: [0, 10, 20] },
  thunglungtinhyeu: { adult: 250000, kid: [125000, 150000], le: { adult: 270000 }, src: "tlty", how: "gồm xe điện, đạp vịt", open: [[H(7), H(17)]], go: [150, 240], wait: [0, 10, 25] },
  tuyenlam: { free: true, open: [[H(6), H(17, 30)]], go: [60, 120] },
  ga: { adult: 50000, kid: 0, src: "ga", how: "vào ga, chưa gồm vé tàu", open: [[H(7), H(17)]], go: [30, 60], wait: [0, 10, 20] },
  caudat: { free: true, open: [[H(7, 30), H(17)]], early: true, go: [60, 120] },
  domainemarie: { free: true, open: [[H(7), H(17, 30)]], go: [20, 40] },
  "thac-prenn": { adult: 220000, kid: null, le: { adult: 255000 }, src: "prenn", open: [[H(7, 30), H(17)]], go: [120, 180], wait: [0, 10, 25] },
  "ca-phe-tung": { free: true, how: "chỉ trả tiền nước", open: [[H(7), H(21, 30)]], go: [30, 60], wait: [0, 10, 20] },
  "ho-than-tho": { open: [[H(8), H(17)]], go: [45, 75] },
  "chua-linh-son": { free: true, open: [[H(6), H(18)]], go: [20, 40] },
  "bao-tang-lam-dong": { open: [[H(7, 30), H(11, 30)], [H(13, 30), H(17)]], go: [45, 75] },
  "thung-lung-vang": { open: [[H(7), H(16, 30)]], go: [120, 180] },
  "bao-tang-tra-long-dinh": { open: [[H(8), H(16, 30)]], go: [45, 75] },
};

/* Chơi thêm ở nơi đã chọn, go và wait thay cho số của nơi đó */
export const EXTRAS = {
  radar: { at: "langbiang", name: "Xe lên đỉnh Radar", note: "ghép đủ 6 khách mới chạy", adult: 120000, kid: 120000, src: "ve", go: [120, 180], wait: [15, 25, 60] },
  truot: { at: "datanla", name: "Xe trượt máng thác 1", note: "khứ hồi", adult: 130000, kid: 90000, src: "datanla", go: [90, 120], wait: [5, 20, 45] },
};

/* Chỗ ngủ. rooms: [tên phòng, mấy khách, giá một đêm]. inAt, outAt: giờ nhận, trả phòng (phút).
   early: phụ thu khi vào phòng lúc 6 giờ sáng, tính theo phần tiền phòng; null là khách sạn không công bố. */
export const STAYS = {
  larita: {
    name: "LaRita Dalat", where: "Sát hồ Xuân Hương, cách chợ 1 km", src: "larita", rule: "laritaRule",
    rooms: [["phòng áp mái", 2, 600000], ["phòng ba người", 3, 850000], ["phòng gia đình", 4, 1150000]],
    inAt: H(13), outAt: H(11), early: .5, bag: "Nhận giữ đồ từ 7:00",
  },
  pine: {
    name: "Pine Hill, có cửa sổ", where: "Gần trung tâm", src: "pine",
    rooms: [["phòng đôi", 2, 600000], ["phòng gia đình", 4, 990000]],
    inAt: H(14), outAt: H(12), early: null, ask: "0981 393 039",
  },
  pine0: {
    name: "Pine Hill, không cửa sổ", where: "Cùng khách sạn, phòng rẻ hơn", src: "pine",
    rooms: [["phòng đôi", 2, 500000], ["phòng gia đình", 4, 900000]],
    inAt: H(14), outAt: H(12), early: null, ask: "0981 393 039",
  },
};

export const BUS = { price: 320000, src: "futa" };
/* Đi lại trong phố, giá một ngày. le: ngày lễ nhân thêm [ít, nhiều] */
export const RIDES = {
  may: { name: "Thuê xe máy", unit: "xe máy", seats: 2, day: [120000, 150000], le: [1.3, 1.5], src: "xe", need: "phải có bằng lái" },
  oto: { name: "Ô tô có tài xế", unit: "ô tô", seats: 4, day: [500000, 850000], src: "tlty" },
};

/* Bữa ăn: when là các kiểu đi có bữa đó. per: mấy người một phần. */
const NIGHT = ["dem"], BUSES = ["dem", "sang"], EVERY = ["dem", "sang", "rieng"];
export const FOODS = [
  { name: "Bánh mì xíu mại", meal: "sáng ngày 1", price: [15000, 40000], src: "mon", when: NIGHT },
  { name: "Bánh ướt lòng gà", meal: "trưa ngày 1", price: [35000, 35000], src: "mon", when: NIGHT },
  { name: "Lẩu gà lá é", meal: "tối ngày 1", price: [200000, 200000], per: 2, unit: "nồi nửa con", src: "mon", when: EVERY },
  { name: "Bánh tráng nướng", meal: "chợ đêm", price: [15000, 35000], src: "mon", when: EVERY, at: "chodem" },
  { name: "Sữa đậu nành nóng", meal: "chợ đêm", price: [10000, 15000], src: "mon", when: EVERY, at: "chodem" },
  { name: "Bánh căn", meal: "sáng ngày 2", price: [20000, 20000], src: "mon", when: EVERY },
  { name: "Nem nướng", meal: "trưa ngày 2", price: [45000, 45000], src: "mon", when: EVERY },
  { name: "Bún hoặc cơm trong chợ", meal: "tối ngày 2", price: [35000, 60000], src: "cho", when: BUSES },
];
export const PARKING = { price: [10000, 20000], src: "cho" };
