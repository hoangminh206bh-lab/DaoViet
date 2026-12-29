// Dạo Việt — Xếp các nơi khách tự chọn vào từng buổi, theo giờ mở cửa và quãng đường. Chỉ tính toán, không đụng tới trang.

const rad = Math.PI / 180;
export const km = (a, b) => 12742 * Math.asin(Math.sqrt(Math.sin((b[0] - a[0]) * rad / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin((b[1] - a[1]) * rad / 2) ** 2));

/** Số phút giữa hai điểm lúc đường thoáng: đường núi vòng hơn đường chim bay, cộng lúc lấy xe và gửi xe. */
export function legMin(a, b) {
  const d = km(a, b) * 1.35;
  return Math.max(5, Math.ceil((d / (d < 5 ? 20 : 28) * 60 + 5) / 5) * 5);
}

/** Khoảng phút [nhanh, chậm] tính cả kẹt xe. jam: phần cộng thêm, tính trên 20 phút đầu vì kẹt chủ yếu ở trong phố và chân đèo. */
export function legRange(a, b, jam) {
  const min = legMin(a, b), town = Math.min(min, 20);
  return [Math.round((min + town * jam[0]) / 5) * 5, Math.ceil((min + town * jam[1]) / 5) * 5];
}

const EMPTY = 60; // buổi bỏ trống bị trừ điểm, để hai ngày chia đều thay vì dồn một buổi
const NOON = 11 * 60 + 30;
const FAR = 6; // km: xa hơn mức này thì tránh xếp ngay sau một đêm ngủ trên xe

/** Chạy thử một buổi theo đúng thứ tự; không kịp giờ thì trả về null. */
function run(slot, list, base, legOf) {
  let t = slot.from, pos = base, cost = 0, meal = slot.meal || 0;
  const lunch = () => { if (meal && t >= NOON) { t += meal; meal = 0; } }; // buổi đi luôn cả ngày thì ăn trưa dọc đường
  const rows = [];
  for (const u of list) {
    const leg = legOf(pos, u.at);
    t += leg;
    lunch();
    const open = u.open.find(([a, b]) => Math.max(t, a) + u.min <= b);
    if (!open || open[0] - t > 30) return null;
    const wait = Math.max(0, open[0] - t);
    t += wait;
    rows.push({ unit: u, from: t, to: t + u.min, leg });
    t += u.min;
    lunch();
    cost += leg + wait + (slot.tired && km(base, u.at) > FAR ? 100 : 0) + (u.early && slot.from > 720 ? 20 : 0);
    pos = u.at;
  }
  const back = legOf(pos, base);
  if (list.length && t + back + meal > slot.to + 10) return null;
  const load = (t - slot.from) / (slot.to - slot.from);
  return { rows, back: list.length ? back : 0, cost: list.length ? cost + back + 40 * load * load : EMPTY };
}

/**
 * units: [{ id, at: [lat, lng], min, open: [[từ, đến]], early? }], slots: [{ from, to, tired?, meal? }] (phút tính từ 0 giờ).
 * legOf(a, b): số phút đi đường dùng để xếp. Trả về { slots: [{ rows: [{ unit, from, to, leg }], back }], left: [unit không đủ giờ] }.
 */
export function arrange(units, slots, base, legOf = legMin) {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const orders = [
    [...units].sort((a, b) => b.min - a.min),
    [...units].sort((a, b) => km(base, b.at) - km(base, a.at)),
    [...units].sort((a, b) => a.min - b.min),
  ];
  while (units.length > 1 && orders.length < 90) {
    orders.push(units.map((u) => [rand(), u]).sort((a, b) => a[0] - b[0]).map(([, u]) => u));
  }
  let best = null;
  for (const order of orders) {
    const lists = slots.map(() => []);
    const now = slots.map(() => ({ rows: [], back: 0, cost: EMPTY }));
    const left = [];
    for (const u of order) {
      let pick = null;
      slots.forEach((slot, s) => {
        for (let i = 0; i <= lists[s].length; i++) {
          const list = [...lists[s].slice(0, i), u, ...lists[s].slice(i)];
          const res = run(slot, list, base, legOf);
          if (res && (!pick || res.cost - now[s].cost < pick.add)) pick = { s, list, res, add: res.cost - now[s].cost };
        }
      });
      if (pick) { lists[pick.s] = pick.list; now[pick.s] = pick.res; } else left.push(u);
    }
    const score = left.length * 1000 + now.reduce((n, x) => n + x.cost, 0);
    if (!best || score < best.score) best = { score, slots: now, left };
  }
  return best;
}
