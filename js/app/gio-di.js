// Dạo Việt — Xếp giờ cho một ngày trong lịch trình: ăn sáng, đi đường, tham quan, ăn trưa, nghỉ trưa, về chỗ ở, ăn tối.
// Dữ liệu lịch trình chỉ ghi nơi ghé, cách đi và món ăn; giờ giấc tính ở đây để ngày nào cũng có chỗ ăn, chỗ nghỉ.

/* Nơi ngủ của từng vùng (trung tâm, nơi nhiều chỗ ở nhất), để ước đường về cuối ngày */
const NGU = {
  "ha-noi": [21.0285, 105.8522], "ha-giang": [22.8233, 104.9836], "sa-pa": [22.3364, 103.8438], "ninh-binh": [20.2300, 105.9400], "ha-long": [20.9560, 107.0450],
  "cao-bang": [22.6657, 106.2570], "moc-chau": [20.8440, 104.6380], "mai-chau": [20.6600, 105.0790], "cat-ba": [20.7270, 107.0480], "hue": [16.4637, 107.5909],
  "da-nang": [16.0610, 108.2330], "hoi-an": [15.8794, 108.3300], "phong-nha": [17.6090, 106.3090], "quy-nhon": [13.7700, 109.2280], "phu-yen": [13.0880, 109.3050],
  "nha-trang": [12.2430, 109.1940], "da-lat": [11.9404, 108.4380], "buon-ma-thuot": [12.6797, 108.0440], "phan-thiet": [10.9280, 108.1010], "mui-ne": [10.9480, 108.2050],
  "tp-ho-chi-minh": [10.7757, 106.7004], "vung-tau": [10.3460, 107.0843], "can-tho": [10.0340, 105.7880], "ben-tre": [10.2415, 106.3759], "chau-doc": [10.7070, 105.1170],
  "sa-dec": [10.2930, 105.7560], "ca-mau": [9.1770, 105.1520], "ha-tien": [10.3830, 104.4870], "soc-trang-bac-lieu": [9.6030, 105.9800], "phu-quoc": [10.2170, 103.9590],
  "con-dao": [8.6830, 106.6070], "tay-ninh": [11.3100, 106.0980], "dong-nai": [10.9470, 106.8240], "mu-cang-chai": [21.8500, 104.0890], "ly-son": [15.3780, 109.1170],
};
/* Nơi ngủ dọc đường, không trùng trung tâm vùng: tọa độ và tên bằng năm thứ tiếng (Việt, Anh, Trung, Hàn, Nhật). r: thuộc vùng nào; here: ngủ ngay tại nơi đang chơi */
export const NGU_DOC_DUONG = {
  "dong-van": { r: "ha-giang", at: [23.2790, 105.3620], n: ["Đồng Văn", "Dong Van", "同文", "동반", "ドンヴァン"] },
  "meo-vac": { r: "ha-giang", at: [23.1620, 105.4100], n: ["Mèo Vạc", "Meo Vac", "苗旺", "메오박", "メオヴァック"] },
  "du-gia": { r: "ha-giang", at: [22.9070, 105.2380], n: ["Du Già", "Du Gia", "游家", "주지아", "ズーザー"] },
  "hoang-su-phi": { r: "ha-giang", at: [22.7450, 104.6800], n: ["Hoàng Su Phì", "Hoang Su Phi", "黄树皮", "황수피", "ホアンスーフィー"] },
  "bao-lac": { r: "cao-bang", at: [22.9500, 105.6700], n: ["Bảo Lạc", "Bao Lac", "保乐", "바오락", "バオラック"] },
  "ban-gioc": { r: "cao-bang", at: [22.8500, 106.7100], n: ["Bản Giốc", "Ban Gioc", "板约", "반족", "バンゾック"] },
  "du-thuyen": { r: "ha-long", here: true, at: [20.8450, 107.0900], n: ["du thuyền trên vịnh", "the cruise boat on the bay", "海湾游船", "만 위의 크루즈", "湾のクルーズ船"] },
  "ben-ha-long": { r: "ha-long", at: [20.9560, 107.0450], n: ["bến tàu Hạ Long", "the Ha Long pier", "下龙码头", "하롱 선착장", "ハロン湾の船着き場"] },
  "lang-co": { r: "hue", at: [16.2330, 108.0800], n: ["Lăng Cô", "Lang Co", "陵姑", "랑꼬", "ランコー"] },
  "bac-lieu": { r: "soc-trang-bac-lieu", at: [9.2850, 105.7240], n: ["Bạc Liêu", "Bac Lieu", "薄辽", "박리에우", "バクリエウ"] },
  "nam-cat-tien": { r: "dong-nai", at: [11.4200, 107.4300], n: ["Nam Cát Tiên", "Nam Cat Tien", "南吉仙", "남깟띠엔", "ナムカットティエン"] },
  "hang-en": { r: "phong-nha", here: true, at: [17.4900, 106.2900], n: ["lều trong hang Én", "the camp inside Hang En", "燕洞内的营地", "항엔 동굴 안 캠프", "ハンエン洞内のテント"] },
  "pu-luong": { r: "mai-chau", at: [20.4600, 105.2300], n: ["Pù Luông", "Pu Luong", "普龙", "푸루옹", "プールオン"] },
  "nam-can": { r: "ca-mau", at: [8.7560, 104.9930], n: ["Năm Căn", "Nam Can", "南根", "남깐", "ナムカン"] },
  "ba-lua": { r: "ha-tien", here: true, at: [10.2350, 104.5700], n: ["đảo Ba Lụa", "the Ba Lua Islands", "巴鲁群岛", "바루아 군도", "バールア諸島"] },
  "con-tan-phong": { r: "ben-tre", here: true, at: [10.2900, 106.0700], n: ["cồn Tân Phong", "Tan Phong Islet", "新丰洲", "떤퐁섬", "タンフォン中州"] },
};

/** Tọa độ nơi ngủ và vùng chứa nơi đó */
export const nightSpot = (n) => NGU[n] || NGU_DOC_DUONG[n]?.at;
export const nightRegion = (n) => NGU_DOC_DUONG[n]?.r || n;

const H = (h, m = 0) => h * 60 + m;
const up5 = (n) => Math.ceil(n / 5) * 5;
const rad = Math.PI / 180;
const km = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((b[0] - a[0]) * rad / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2));
/** Một chặng mất bao lâu ngoài đời: cộng lúc lấy xe, gửi xe; tàu biển và máy bay cộng giờ chờ; đường dài cộng một lần dừng nghỉ. */
export function legMinutes({ by, min, note }) {
  if (!by || !min) return 0;
  if (by === "y") return up5(min + 150);
  if (by === "r") return up5(min + 20);
  if (by === "f" && min >= 30 && note) return up5(min + 45);
  if ("wbh".includes(by)) return up5(min);
  return up5(min + 5 + (min >= 150 ? 15 : 0));
}

/** Giờ ghi cho khách là cỡ chừng, tròn nửa tiếng. Luôn về mốc gần nhất nên hai buổi liền nhau không bao giờ chồng giờ. */
export const half = (min) => Math.round(min / 30) * 30;
const PARTS = ["am", "noon", "pm", "eve"];
/** Kéo dài quá mốc này thì gọi thêm tên buổi sau: "Sáng tới trưa", "Trưa tới chiều" */
const PART_END = { am: H(12, 30), noon: H(14, 30), pm: H(18, 30) };
/**
 * Gom một ngày của clockOf thành từng buổi { part, last, from, to, rows }; from và to đã tròn nửa tiếng, last là buổi cuối mà nó kéo tới.
 * Sáng tới 11 giờ, trưa tới 13 giờ 30, chiều tới 17 giờ 30; bữa tối trở đi là buổi tối.
 */
export function partsOf(rows) {
  const out = [];
  rows.forEach((e) => {
    // Ăn trưa ngay tại chỗ thì nằm chung buổi với nơi đang chơi
    const part = e.inside ? out.at(-1).part
      : (e.kind === "eat" && e.x.slot === "eve") || e.from >= H(17, 30) ? "eve" : e.from < H(11) ? "am" : e.from < H(13, 30) ? "noon" : "pm";
    if (out.at(-1)?.part !== part) out.push({ part, from: half(e.from), to: 0, rows: [] });
    const now = out.at(-1);
    now.rows.push(e);
    now.to = Math.max(now.to, half(e.to));
  });
  // Buổi chỉ gói trong một mốc giờ (nghỉ chân 15 phút, về tới nơi) thì nhập vào buổi trước
  const parts = out.filter((p, i) => {
    if (!i || p.to > p.from) return true;
    let k = i - 1;
    while (k && out[k].to === out[k].from) k -= 1;
    out[k].rows.push(...p.rows);
    out[k].to = Math.max(out[k].to, p.to);
    return false;
  });
  parts.forEach((p) => {
    let i = PARTS.indexOf(p.part);
    while (p.to > PART_END[PARTS[i]]) i += 1;
    p.last = PARTS[i];
  });
  return parts;
}

/** Đường từ nơi cuối cùng về chỗ ngủ */
function wayHome(last, lastLeg, home, out) {
  if (!last?.at || !home) return lastLeg?.min && out ? { by: lastLeg.by, min: lastLeg.min } : { by: "m", min: 15 };
  // Ngày chỉ đi một nơi thì đường về bằng đường đi
  if (out && lastLeg?.min) return { by: lastLeg.by, min: lastLeg.min };
  const d = km(last.at, home) * 1.35;
  if (lastLeg && "pf".includes(lastLeg.by)) return { by: lastLeg.by, min: Math.max(15, up5(d / (lastLeg.by === "p" ? 18 : 40) * 60)) };
  if (d < 1.3) return { by: "w", min: Math.max(5, up5(d / 4.5 * 60)) };
  const v = d < 8 ? 24 : d < 30 ? 36 : 46;
  return { by: d > 25 ? "c" : "m", min: Math.max(10, up5(d / v * 60)) };
}

/**
 * Chuyến chuyển chỗ ngủ trong ngày: lên đường lúc nào, bao nhiêu phút trên đường, có ghé chơi dọc đường không.
 * Tính từ chặng đầu tiên rời hẳn nơi ngủ cũ về phía nơi ngủ mới, tới khi đã ở gần đó.
 */
function moveOf(rows, before, night, info) {
  const a = nightSpot(before), b = nightSpot(night);
  if (before === night || !a || !b) return null;
  const far = km(a, b);
  // Các chặng nối nhau không ghé đâu (xe ra bến rồi lên tàu, xe ra sân bay rồi bay) gộp làm một
  const trips = [];
  let open = null, ate = false;
  rows.forEach((e, i) => {
    if (e.kind === "stop") { if (open) open.at = info(e.x.id).at; open = null; }
    else if (e.kind === "eat" || e.kind === "meal") ate = true;
    else if (e.kind === "go" || e.kind === "home") {
      const min = e.by === "y" ? e.to - e.from : e.min;
      if (open && (!ate || "yf".includes(e.by))) { open.min += min; open.end = i; }
      else { open = { from: e.from, i, end: i, min }; trips.push(open); }
      ate = false;
      if (e.by === "y") open.fly = true;
      if (e.dest || e.kind === "home") { open.at = b; open = null; }
    }
  });
  // Chặng tới quán ăn không có tọa độ: đi lâu thì lấy nơi ghé kế tiếp làm mốc, đi ngắn thì bỏ qua
  trips.forEach((x, n) => { if (!x.at) x.at = x.min >= 40 ? trips.slice(n + 1).find((y) => y.at)?.at || b : a; });
  // Đêm trên thuyền, trong hang, ngoài đảo: chặng đầu tiên đã là đường tới đó
  const here = NGU_DOC_DUONG[night]?.here;
  const away = far * (nightRegion(before) === nightRegion(night) ? .15 : .3);
  const first = here ? 0 : trips.findIndex(({ at }) => km(at, b) <= far * .7 || (km(a, at) >= away && far - km(at, b) >= far * .12));
  if (first < 0 || !trips.length) return null;
  const last = here ? 0 : first + trips.slice(first).findIndex(({ at }) => km(at, b) <= Math.max(12, far * .15));
  const way = trips.slice(first, Math.max(first, last) + 1);
  return {
    from: way[0].from,
    min: up5(way.reduce((n, x) => n + x.min, 0)),
    via: rows.slice(way[0].i, way.at(-1).end).some((e) => e.kind === "stop"),
    later: rows.slice(0, way[0].i).some((e) => e.kind === "stop"),
    fly: way.some((x) => x.fly),
  };
}

/**
 * Giờ giấc của cả lịch: mỗi ngày một danh sách { from, to, kind, x?, by?, min?, place?, inside? }.
 * kind: go (đi đường), stop, note, eat (có món), meal (bữa tự xếp: am | noon | eve), rest (noon | pause | free | nap | room), home
 * Mỗi danh sách kèm before (đêm trước ngủ ở đâu), night (tối nay ngủ ở đâu) và move (chuyến đi giữa hai nơi đó, nếu có).
 * info(id) trả về { r, d, at: [lat, lng] | null }.
 */
export function clockOf(days, info) {
  const nights = days.map((day, di) => {
    if (day.night) return day.night;
    const at = day.findLastIndex((x) => x.id);
    // Cuối ngày còn chạy sang nơi khác thì ngủ ở vùng của ngày hôm sau
    const movedOn = day.slice(at + 1).some((x) => x.note && x.by);
    const id = (movedOn && days[di + 1]?.find((x) => x.id)?.id) || day[at]?.id;
    return id ? info(id).r : null;
  });
  nights.forEach((n, i) => { if (!n) nights[i] = nights[i - 1] || nights.find(Boolean); });

  return days.map((raw, di) => {
    // Buổi tối: tới nơi, ăn tối, rồi mới dạo phố hay ngắm đèn
    const rank = (x) => (x.slot !== "eve" ? 0 : x.note && x.by ? 1 : x.eat ? 2 : 3);
    const day = [...raw].sort((a, b) => rank(a) - rank(b));
    const start = raw.start || H(7);
    const isLast = di === days.length - 1;
    const night = nights[di];
    // Sáng ngày đầu còn ở vùng của nơi ghé đầu tiên, dù tối ngủ nơi khác
    const first = day.find((x) => x.id);
    const before = nights[di - 1] || raw.from || (first ? info(first.id).r : night);
    // Chặng tự do cuối cùng đưa thẳng tới chỗ ngủ (trừ khi còn phải lên tàu, lên thuyền) thì ghi rõ tới đâu
    const ride = day.findLastIndex((x) => x.note && x.by);
    const toNight = (night !== before || !isLast) && ride >= 0
      && day.slice(ride + 1).every((x) => !x.id || (info(x.id).r === nightRegion(night) && !"pf".includes(x.by || " "))) ? day[ride] : null;
    const onSite = NGU_DOC_DUONG[night]?.here;
    const out = [];
    let t = start;
    let busy = 0;          // số phút đi và chơi liền nhau từ lần nghỉ gần nhất
    let last = null;       // nơi vừa ghé; "moved" là vừa chạy xe tới chỗ ngủ mới; null là đang ở chỗ ngủ
    let lastLeg = null;
    let phase = "am";      // am → pm → eve → ate
    let ateAm = start >= H(9), ateNoon = start >= H(13);

    const add = (kind, min, more = {}) => { out.push({ from: t, to: t + min, kind, ...more }); t += min; };
    const rest = (what, until) => { if (until - t >= 15) add("rest", until - t, { what }); busy = 0; };
    const go = (x) => { const m = legMinutes(x); if (!m) return; add("go", m, { by: x.by, min: x.min, wait: m - x.min >= 20, ...(x === toNight && { dest: night }) }); busy += m; lastLeg = x; };
    const goHome = () => {
      if (onSite) { last = null; return; }
      // Ngủ lại ngay nơi vừa tới thì không tính quãng quay về
      const oneLeg = !(night in NGU_DOC_DUONG) && day.filter((x) => x.id).length === 1 && day.filter((x) => x.by).length === 1;
      let w = raw.home || wayHome(last, lastLeg, nightSpot(night), oneLeg);
      if (night !== before && w.by === "w") w = { by: "m", min: 10 }; // còn hành lý
      add("home", legMinutes(w), { ...w, night, moved: night !== before && !out.some((e) => e.kind === "home") });
      last = null;
    };
    const lunch = (x) => {
      if (x?.by) go(x);
      if (t < H(10, 45)) rest(start < H(6) && t < H(10, 15) ? "nap" : "free", H(11));
      else if (t < H(11)) t = H(11);
      if (x) add("eat", 60, { x }); else add("meal", 60, { what: "noon" });
      ateNoon = true;
      busy = 0;
    };
    /** Sau buổi chiều: về chỗ ở tắm rửa, nghỉ một lúc rồi mới đi ăn tối */
    const toEvening = () => {
      if (phase === "eve" || phase === "ate") return;
      if (!ateNoon && t >= H(10, 30)) lunch(null);
      phase = "eve";
      if (last && last !== "moved") goHome();
      last = null;
      rest("room", Math.max(H(18, 30), t + 30));
    };
    const dinner = (x) => {
      if (x?.there) {
        if (!ateNoon && t >= H(10, 30)) lunch(null);
        rest("free", H(17));
        add("eat", 75, { x });
      } else {
        toEvening();
        if (x) add("eat", 75, { x }); else add("meal", 75, { what: "eve" });
      }
      busy = 0;
      phase = "ate";
    };
    /** Nghỉ trưa tới 13:30 cho qua lúc nắng; chiều còn nhiều nơi thì nghỉ ngắn hơn, ít nhất nửa tiếng */
    const siesta = (i) => {
      const left = day.slice(i).filter((x) => x.slot === "pm" && !x.eat);
      const load = left.reduce((n, x) => n + legMinutes(x) + (x.stay || (x.id ? info(x.id).d || 60 : 0)), 0);
      const riding = legMinutes(day[i]) >= 90 || "pf".includes(day[i].by || " ");
      rest("noon", Math.max(t + (riding ? 20 : 30), riding ? 0 : Math.min(H(13, 30), H(17, 15) - load)));
    };

    if (!ateAm && start >= H(6) && !day.some((x) => x.eat && x.slot === "am")) {
      const near = legMinutes(day.find((x) => x.by) || {}) < 60;
      add("meal", 45, { what: "am", night: before, moved: night !== before, near });
      ateAm = true;
    }

    day.forEach((x, i) => {
      if (x.eat) {
        if (x.slot === "am") { add("eat", 45, { x }); ateAm = true; busy = 0; return; }
        if (x.slot === "pm") { add("eat", 30, { x }); busy = 0; return; }
        if (x.slot === "eve") { dinner(x); return; }
        const had = out.find((e) => e.kind === "meal" && e.what === "noon");
        if (had) { had.kind = "eat"; had.x = x; } else lunch(x);
        return;
      }
      if (x.slot === "pm" && !ateNoon && t >= H(10, 30)) lunch(null);
      if (x.slot === "pm" && phase === "am") {
        if (ateNoon && start < H(13)) siesta(i);
        phase = "pm";
      }
      if (x.slot === "eve" && phase !== "ate") {
        if (x.note && x.by) phase = phase === "am" ? "pm" : phase; else dinner(null);
      }
      if (busy >= 165 && phase !== "ate") rest("pause", t + 15);
      if (x.by) go(x); else if (x.id && !out.some((e) => e.kind === "stop")) go({ by: "m", min: 10 });
      if (x.note) {
        out.push({ from: t, to: t, kind: "note", x });
        if (x.stay) { t += x.stay; out.at(-1).to = t; busy += x.stay; }
        if (x.by) last = "moved";
        return;
      }
      const p = info(x.id);
      if (!ateNoon && t >= H(11, 45) && (x.stay || p.d) >= 120) lunch(null);
      let stay = x.stay || p.d || 60;
      if (stay > H(9)) stay = Math.max(60, H(17, 30) - t); // ngủ lại tại chỗ
      if (x.slot === "eve") stay = Math.min(stay, 75);
      const end = t + stay;
      if (!ateNoon && t < H(11, 30) && (stay >= 300 ? end > H(12, 30) : stay >= 240 && end > H(13, 15))) {
        // Chơi vắt qua trưa thì ăn ngay tại chỗ: tour cả ngày đã tính bữa trưa, còn lại cộng thêm một tiếng
        const at = Math.max(H(11, 45), t + 60);
        add("stop", stay >= 300 ? stay : stay + 60, { x, stay });
        out.push({ from: at, to: at + 60, kind: "meal", what: "noon", inside: true });
        ateNoon = true;
        busy = Math.max(0, t - at - 60);
      } else { add("stop", stay, { x, stay }); busy += stay; }
      last = p;
      if (!ateAm && !(day[i + 1]?.eat && day[i + 1].slot === "am")) { add("meal", 45, { what: "am", late: true }); ateAm = true; busy = 0; }
    });

    if (phase !== "ate") {
      if (!ateNoon && t >= H(10, 30)) lunch(null);
      if (last && last !== "moved") goHome();
      if (!isLast) { phase = "eve"; rest("room", Math.max(H(18, 30), t + 30)); add("meal", 75, { what: "eve" }); }
    } else if (last && last !== "moved") goHome();
    Object.assign(out, { before, night, move: moveOf(out, before, night, info) });
    if (onSite) return out;
    if (phase === "eve" || (phase === "ate" && !out.some((e, i) => e.kind === "home" && i > out.findLastIndex((y) => y.kind === "eat" || y.kind === "meal")))) add("home", 15, { by: "w", min: 10, night, late: true });
    return out;
  });
}
