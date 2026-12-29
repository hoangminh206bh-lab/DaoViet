// Dạo Việt — Xếp các nơi khách tự chọn vào từng buổi theo giờ mở cửa, quãng đường và hướng tuyến.
// Thuật toán độc lập với điểm đến (không viết cứng cho Đà Lạt), chỉ tính toán, không đụng tới DOM.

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

const EMPTY = 35; // buổi bỏ trống bị trừ điểm vừa phải để chia đều ngày, nhưng không ép tách đôi cùng hướng tuyến xa
const NOON = 11 * 60 + 30;
const FAR = 6; // km: xa hơn mức này thì tránh xếp ngay sau một đêm ngủ trên xe

/** Phạt đi vòng giữa hai hướng ngược nhau và thưởng gom các điểm nằm trên cùng một trục đường */
function routePenalty(prevUnit, nextUnit, base) {
  if (!prevUnit) return 0;
  const s1 = prevUnit.sector, s2 = nextUnit.sector;
  if (!s1 || !s2 || s1 === "center" || s2 === "center") return 0;
  if (s1 === s2) return -24; // cùng một hướng tuyến (vd: Linh Phước + Cầu Đất, Datanla + Thác Prenn)
  const d = km(prevUnit.at, nextUnit.at);
  return d > FAR ? 38 : 14; // tránh nhảy từ hướng Bắc sang hẳn Đông Nam trong cùng một buổi
}

/** Chạy thử một buổi theo đúng thứ tự; không kịp giờ thì trả về null. loose: khách tự xếp thì vẫn nhận, chỉ ghi lại phần quá giờ (over) và nơi đã đóng cửa (shut). */
function run(slot, list, base, legOf, loose) {
  let t = slot.from, pos = base, cost = 0, meal = slot.meal || 0;
  let prev = null;
  const shut = [];
  const lunch = () => { if (meal && t >= NOON) { t += meal; meal = 0; } }; // buổi đi luôn cả ngày thì ăn trưa dọc đường
  const rows = [];
  for (const u of list) {
    const leg = legOf(pos, u.at);
    t += leg;
    lunch();
    const open = u.open.find(([a, b]) => Math.max(t, a) + u.min <= b);
    if (!loose && (!open || open[0] - t > 30)) return null;
    if (!open) shut.push(u.id);
    const wait = open ? Math.max(0, open[0] - t) : 0;
    t += wait;
    rows.push({ unit: u, from: t, to: t + u.min, leg, waitOpen: wait });
    t += u.min;
    lunch();
    cost += leg + wait + routePenalty(prev, u, base)
      + (slot.tired && km(base, u.at) > FAR ? 100 : 0)
      + (u.early && slot.from > 720 ? 22 : 0);
    pos = u.at;
    prev = u;
  }
  const back = legOf(pos, base);
  const over = list.length ? Math.max(0, t + back + meal - slot.to) : 0;
  if (!loose && over > 10) return null;
  const span = Math.max(1, slot.to - slot.from);
  const load = (t - slot.from) / span;
  const farSectors = new Set(list.filter((u) => u.sector && u.sector !== "center" && km(base, u.at) >= 4.5).map((u) => u.sector));
  return {
    rows,
    back: list.length ? back : 0,
    cost: list.length ? cost + back + 40 * load * load : EMPTY,
    over,
    shut,
    farSectors,
  };
}

/** Tối ưu cục bộ thứ tự bên trong một buổi (đổi chỗ từng cặp nếu giảm quãng đường và vẫn hợp giờ mở cửa) */
function optimizeSlot(slot, list, res, base, legOf) {
  if (list.length < 2) return { list, res };
  let curList = list, curRes = res, improved = true;
  while (improved) {
    improved = false;
    for (let i = 0; i < curList.length - 1; i++) {
      for (let j = i + 1; j < curList.length; j++) {
        const next = [...curList];
        [next[i], next[j]] = [next[j], next[i]];
        const cand = run(slot, next, base, legOf, false);
        if (cand && cand.cost < curRes.cost - 1) {
          curList = next;
          curRes = cand;
          improved = true;
        }
      }
    }
  }
  return { list: curList, res: curRes };
}

/** Phạt nếu cùng một hướng xa (vd: Cầu Đất + Linh Phước) bị tách ra nhiều buổi khác nhau gây quay lại khu vực cũ */
function splitCorridorPenalty(slotResults) {
  const seen = new Map();
  let pen = 0;
  for (const s of slotResults) {
    if (!s.farSectors) continue;
    for (const sec of s.farSectors) {
      if (seen.has(sec)) pen += 68;
      else seen.set(sec, true);
    }
  }
  return pen;
}

/**
 * units: [{ id, at: [lat, lng], min, open: [[từ, đến]], early?, must?, sector? }]
 * slots: [{ from, to, tired?, meal? }] (phút tính từ 0 giờ).
 * legOf(a, b): số phút đi đường dùng để xếp.
 * start: thứ tự khách tự xếp, mỗi buổi một danh sách unit; các nơi còn lại chỉ chen vào chỗ còn trống.
 * tries: số thứ tự đem thử.
 * Trả về { slots: [{ rows: [{ unit, from, to, leg, waitOpen }], back, over, shut }], left: [unit không đủ giờ] }.
 */
export function arrange(all, slots, base, legOf = legMin, { start = null, tries = 90 } = {}) {
  const locked = start ? new Set(start.flat()) : null;
  const units = locked ? all.filter((u) => !locked.has(u)) : all;
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  // Ưu tiên nhóm các thứ tự đưa địa danh bắt buộc (must) lên trước để luôn được giữ
  const mustFirst = (cmp) => [...units].sort((a, b) => (b.must ? 1 : 0) - (a.must ? 1 : 0) || cmp(a, b));
  const tightWindow = (u) => u.open.reduce((n, [a, b]) => n + (b - a), 0);
  const sectorKey = (u) => `${u.sector || "z"}_${String(Math.round(km(base, u.at))).padStart(3, "0")}`;

  const orders = [
    mustFirst((a, b) => b.min - a.min),
    mustFirst((a, b) => km(base, b.at) - km(base, a.at)),
    mustFirst((a, b) => tightWindow(a) - tightWindow(b)),
    mustFirst((a, b) => sectorKey(a).localeCompare(sectorKey(b))),
    [...units].sort((a, b) => b.min - a.min),
    [...units].sort((a, b) => a.min - b.min),
  ];

  const mustList = units.filter((u) => u.must);
  const optList = units.filter((u) => !u.must);
  while (units.length > 1 && orders.length < tries) {
    // 2/3 lượt giữ các nơi bắt buộc lên đầu, xáo ngẫu nhiên trong từng nhóm để tìm phương án ít đi vòng nhất
    if (mustList.length && orders.length % 3 !== 0) {
      const mShuf = mustList.map((u) => [rand(), u]).sort((a, b) => a[0] - b[0]).map(([, u]) => u);
      const oShuf = optList.map((u) => [rand(), u]).sort((a, b) => a[0] - b[0]).map(([, u]) => u);
      orders.push([...mShuf, ...oShuf]);
    } else {
      orders.push(units.map((u) => [rand(), u]).sort((a, b) => a[0] - b[0]).map(([, u]) => u));
    }
  }

  let best = null;
  for (const order of orders) {
    const lists = slots.map((_, i) => [...(start?.[i] || [])]);
    const now = slots.map((slot, i) => run(slot, lists[i], base, legOf, true));
    const left = [];
    for (const u of order) {
      let pick = null;
      const uFarSec = u.sector && u.sector !== "center" && km(base, u.at) >= 4.5 ? u.sector : null;
      slots.forEach((slot, s) => {
        const otherHasSec = uFarSec ? now.some((ns, idx) => idx !== s && ns.farSectors?.has(uFarSec)) : false;
        const splitAdd = otherHasSec && !now[s].farSectors?.has(uFarSec) ? 68 : 0;
        for (let i = 0; i <= lists[s].length; i++) {
          const list = [...lists[s].slice(0, i), u, ...lists[s].slice(i)];
          const res = run(slot, list, base, legOf, false);
          if (res) {
            const delta = res.cost - now[s].cost + splitAdd;
            if (!pick || delta < pick.add) pick = { s, list, res, add: delta };
          }
        }
      });
      if (pick) { lists[pick.s] = pick.list; now[pick.s] = pick.res; } else left.push(u);
    }

    // Tối ưu 2-opt trong từng buổi khi không bị khóa thứ tự bởi người dùng
    if (!start) {
      for (let s = 0; s < slots.length; s++) {
        const opt = optimizeSlot(slots[s], lists[s], now[s], base, legOf);
        lists[s] = opt.list;
        now[s] = opt.res;
      }
    }

    const score = left.reduce((n, u) => n + (u.must ? 50000 : 1000), 0)
      + now.reduce((n, x) => n + x.cost, 0)
      + splitCorridorPenalty(now);
    if (!best || score < best.score) best = { score, slots: now, left };
  }
  return best;
}
