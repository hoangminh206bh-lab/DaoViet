// Dạo Việt — Trang trí theo mùa: Noel và Tết. Hai nút trên đầu trang, bật cái này thì cái kia tắt.
import { festNow, festStore, isReducedMotion, langStore, motionStore } from "./store.js";

const ICONS = {
  noel: '<path fill="#3f9464" d="M12 2.6l4.3 5.6h-2l3.6 4.6h-2.3l4 5.1H4.4l4-5.1H6.1l3.6-4.6h-2z"/><path fill="#7a4a2a" d="M10.7 17.9h2.6v3.3h-2.6z"/><circle cx="10.2" cy="12" r="1" fill="#ffcf4d"/><circle cx="14" cy="15.2" r="1.1" fill="#ff6a55"/><path fill="#ffcf4d" d="M12 .8l.8 1.5 1.7.2-1.2 1.2.3 1.7L12 4.6l-1.6.8.3-1.7L9.5 2.5l1.7-.2z"/>',
  tet: '<g fill="#ffcf33" stroke="#e39a08" stroke-width=".5">' + [0, 72, 144, 216, 288].map((a) => `<path transform="rotate(${a} 12 12)" d="M12 12C7.4 8.6 8 2.5 11.2 2.2Q12 3.2 12.8 2.2C16 2.5 16.6 8.6 12 12Z"/>`).join("") + '</g><circle cx="12" cy="12" r="2.2" fill="#c4481a"/>',
};

/** Hai nút Noel và Tết; `t` lấy từ shell.js để theo đúng ngôn ngữ đang chọn. */
export function festSwitchHtml(t, cls = "") {
  const now = festNow();
  return `<div class="fest-switch no-print${cls ? ` ${cls}` : ""}" role="group" aria-label="${t("fest.k")}">${["noel", "tet"].map((id) => `
    <button type="button" class="fest-btn" data-fest-btn="${id}" aria-pressed="${now === id}" title="${t(`fest.${id}.tip`)}">
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">${ICONS[id]}</svg><span>${t(`fest.${id}`)}</span>
    </button>`).join("")}</div>`;
}

let wired = false;
export function initFestive(headerEl, t) {
  if (wired) return;
  wired = true;
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = "./css/festive.css";
  document.head.append(css);

  const add = (cls, html = "") => {
    const el = document.createElement("div");
    el.className = `${cls} no-print`;
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = html;
    return el;
  };
  const words = (s) => s.split(" ").map((w) => `<span>${w}</span>`).join("");
  const garland = add("fest-garland");
  const drip = add("fest-drip");
  const sideL = add("fest-side fest-side--l", `<div class="fest-couplet">${words("Vạn sự như ý")}</div>`);
  const sideR = add("fest-side fest-side--r", `<div class="fest-couplet">${words("Cung chúc tân xuân")}</div>`);
  const fall = document.createElement("canvas");
  fall.className = "fest-fall no-print";
  fall.setAttribute("aria-hidden", "true");
  headerEl.after(garland, drip, sideL, sideR, fall);

  // Cảnh Noel, Tết đứng trên chân trang, có ở mọi trang
  const scene = add("fest-scene", '<p class="fest-scene__wish font-display"></p><div class="fest-scene__art"></div>');
  document.getElementById("dv-footer")?.before(scene);
  const wish = () => {
    const now = festNow();
    scene.firstElementChild.textContent = now === "off" ? "" : t(`fest.${now}.wish`);
  };

  const apply = () => {
    const now = festNow();
    document.documentElement.dataset.fest = now;
    document.querySelectorAll("[data-fest-btn]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.festBtn === now)));
    wish();
  };

  const measureFall = mountFall(fall);
  // Nội dung trang dựng sau và dựng lại khi đổi ngôn ngữ, nên theo dõi để đo lại
  let queued = 0;
  const dress = () => {
    queued = 0;
    measureFall();
    onScroll();
  };
  // Dây treo hai bên lề chỉ hiện khi đã qua ảnh lớn đầu trang và chưa tới chân trang
  const onScroll = () => {
    const y = window.scrollY;
    drip.classList.toggle("is-on", y > 40);
    const top = document.querySelector(".detail-hero, .page-head");
    const show = !!top && y > top.offsetHeight - 60 && scene.getBoundingClientRect().top > window.innerHeight * 0.92;
    sideL.classList.toggle("is-on", show);
    sideR.classList.toggle("is-on", show);
  };
  document.addEventListener("click", (e) => {
    const btn = e.target.closest?.("[data-fest-btn]");
    if (btn) festStore.set(festNow() === btn.dataset.festBtn ? "off" : btn.dataset.festBtn);
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  new MutationObserver(() => { if (!queued) queued = requestAnimationFrame(dress); })
    .observe(document.querySelector("main") || document.body, { childList: true, subtree: true });
  festStore.subscribe(apply);
  langStore.subscribe(wish);
  apply();
  dress();
}

/** Cành thông, cành mai ở góc phải, cành đào ở góc trái và đồ treo trên ảnh mở đầu trang chủ. */
export function mountCorner(heroEl) {
  if (!heroEl || heroEl.querySelector(".fest-corner")) return;
  heroEl.insertAdjacentHTML("beforeend", '<div class="fest-corner" aria-hidden="true"></div><div class="fest-corner fest-corner--l" aria-hidden="true"></div><div class="fest-treo" aria-hidden="true"></div>');
}

/* ---- Tuyết, cánh mai, cánh đào rơi khắp màn hình ---- */
const S = 64; // cỡ hình vẽ sẵn, mỗi loại chỉ vẽ một lần rồi dùng lại
function sprite(paint) {
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  g.translate(S / 2, S / 2);
  g.lineCap = g.lineJoin = "round";
  paint(g);
  return c;
}
function petalPath(g, r) {
  g.beginPath(); g.moveTo(0, r);
  g.bezierCurveTo(-r * 1.05, r * 0.3, -r * 0.8, -r, -r * 0.16, -r);
  g.lineTo(0, -r * 0.74); g.lineTo(r * 0.16, -r);
  g.bezierCurveTo(r * 0.8, -r, r * 1.05, r * 0.3, 0, r);
}
const petal = (light, dark) => sprite((g) => {
  const grd = g.createLinearGradient(0, -28, 0, 28);
  grd.addColorStop(0, light); grd.addColorStop(1, dark);
  petalPath(g, 28); g.fillStyle = grd; g.fill();
  g.globalAlpha = 0.55; g.strokeStyle = dark; g.lineWidth = 2.4;
  g.beginPath(); g.moveTo(0, 24); g.lineTo(0, -8); g.stroke();
});
// Mai: năm cánh tròn vàng, nhụy nâu. Đào: cánh nhọn hai lớp, hồng đậm, nhụy trắng.
const mai = () => sprite((g) => {
  for (let i = 0; i < 5; i++) {
    g.save(); g.rotate((i * Math.PI * 2) / 5);
    g.beginPath(); g.ellipse(0, -17, 11.5, 13, 0, 0, 7); g.fillStyle = "#ffdc3a"; g.fill();
    g.strokeStyle = "#e39a08"; g.lineWidth = 1.5; g.stroke(); g.restore();
  }
  g.strokeStyle = "#b5541a"; g.fillStyle = "#a3410f"; g.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9, x = Math.cos(a) * 10, y = Math.sin(a) * 10;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke();
    g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill();
  }
});
const dao = () => sprite((g) => {
  for (const [r, w, color, turn] of [[30, 15, "#f2598b", 0], [20, 10, "#ff96b5", Math.PI / 5]]) {
    for (let i = 0; i < 5; i++) {
      g.save(); g.rotate((i * Math.PI * 2) / 5 + turn);
      g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -r * 0.28, -w, -r * 0.74, 0, -r); g.bezierCurveTo(w, -r * 0.74, w, -r * 0.28, 0, 0);
      g.fillStyle = color; g.fill(); g.strokeStyle = "#cf2f68"; g.lineWidth = 1.3; g.stroke(); g.restore();
    }
  }
  g.beginPath(); g.arc(0, 0, 4, 0, 7); g.fillStyle = "#a01147"; g.fill();
  g.fillStyle = "#fff0c2";
  for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(Math.cos(i * 0.9) * 9, Math.sin(i * 0.9) * 9, 1.6, 0, 7); g.fill(); }
});
// Lõi trắng, viền xanh băng: trên ảnh tối thấy trắng, trên nền giấy sáng vẫn thấy rõ
const snow = () => sprite((g) => {
  const grd = g.createRadialGradient(0, 0, 3, 0, 0, 31);
  grd.addColorStop(0, "#fff"); grd.addColorStop(0.5, "rgba(255,255,255,.95)");
  grd.addColorStop(0.72, "rgba(142,190,216,.75)"); grd.addColorStop(1, "rgba(142,190,216,0)");
  g.fillStyle = grd; g.fillRect(-32, -32, 64, 64);
});
const crystal = () => sprite((g) => {
  for (const [color, width] of [["#5f9fc4", 6.5], ["#eaf6fc", 2]]) {
    g.strokeStyle = color; g.lineWidth = width;
    for (let i = 0; i < 6; i++) {
      g.save(); g.rotate((i * Math.PI) / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -27);
      g.moveTo(-8, -23); g.lineTo(0, -15); g.lineTo(8, -23); g.stroke(); g.restore();
    }
  }
});
const star = () => sprite((g) => {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5, r = i % 2 ? 11 : 27;
    g[i ? "lineTo" : "moveTo"](Math.sin(a) * r, -Math.cos(a) * r);
  }
  g.closePath(); g.fillStyle = "#ffcb3d"; g.fill(); g.strokeStyle = "#dc9a10"; g.lineWidth = 2.4; g.stroke();
});
// Mỗi loại: [tỉ lệ cộng dồn, cách vẽ, cỡ nhỏ nhất, cỡ thêm khi ở gần, có lật như cánh hoa không]
const KINDS = {
  noel: [[0.6, snow, 3.2, 5.6, 0], [0.9, crystal, 7.5, 6.5, 0], [1, star, 5.5, 4, 0]],
  tet: [[0.33, () => petal("#ffe05a", "#f0a800"), 6.5, 5.5, 1], [0.66, () => petal("#ff9dba", "#e8447a"), 6.5, 5.5, 1], [0.83, mai, 9.5, 5.5, 0], [1, dao, 9.5, 5.5, 0]],
};
const drawn = new Map();
const picture = (make) => drawn.get(make) || drawn.set(make, make()).get(make);

function makePiece(kind, w, h, anywhere) {
  const near = Math.random(), pick = Math.random();
  const [, make, min, more, flips] = KINDS[kind].find(([to]) => pick < to);
  return {
    img: picture(make), flips, near, thin: Math.random(),
    r: min + near * near * more, a: 0.72 + near * 0.28, see: 0,
    x: Math.random() * (w + 60) - 30, y: anywhere ? Math.random() * h : -24 - Math.random() * 40,
    v: (kind === "noel" ? 26 : 34) + near * 44, drift: kind === "noel" ? 5 : 16 + near * 14,
    sway: Math.random() * 6.28, swaySpeed: 0.5 + Math.random() * 0.8, swaySize: 10 + near * 22,
    turn: Math.random() * 6.28, spin: (Math.random() - 0.5) * 1.8, flip: Math.random() * 6.28,
  };
}

/** Bản đồ ô nhỏ của những chỗ đang có chữ hoặc ô bấm, để tuyết và cánh hoa bay tới đó thì mờ đi, qua khỏi lại hiện. */
const CELL = 12, PAD = 7;
function textShield() {
  let cols = 0, rows = 0, grid = new Uint8Array(0), queued = true;
  const watched = new WeakSet(), shown = new Set(), range = document.createRange();
  const io = new IntersectionObserver((list) => list.forEach((e) => shown[e.isIntersecting ? "add" : "delete"](e.target)), { rootMargin: "25% 0px" });
  const watch = (el) => { if (el && !watched.has(el) && !el.closest(".fest-side, .fest-garland, script, style")) { watched.add(el); io.observe(el); } };
  const collect = () => {
    queued = false;
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (walk.currentNode.data.trim()) watch(walk.currentNode.parentElement);
    document.querySelectorAll("input, select, textarea, button, .btn").forEach(watch);
  };
  const mark = (b) => {
    if (b.width < 2 || b.height < 2) return;
    const x0 = Math.max(0, Math.floor((b.left - PAD) / CELL)), x1 = Math.min(cols - 1, Math.floor((b.right + PAD) / CELL));
    const y0 = Math.max(0, Math.floor((b.top - PAD) / CELL)), y1 = Math.min(rows - 1, Math.floor((b.bottom + PAD) / CELL));
    for (let y = y0; y <= y1; y++) grid.fill(1, y * cols + x0, y * cols + Math.max(x0, x1 + 1));
  };
  return {
    changed() { queued = true; },
    measure(w, h) {
      if (queued) collect();
      cols = Math.ceil(w / CELL); rows = Math.ceil(h / CELL);
      if (grid.length !== cols * rows) grid = new Uint8Array(cols * rows); else grid.fill(0);
      shown.forEach((el) => {
        if (!el.isConnected) { shown.delete(el); return; }
        if (el.matches("input, select, textarea, button, .btn")) { mark(el.getBoundingClientRect()); return; }
        for (const n of el.childNodes) if (n.nodeType === 3 && n.data.trim()) { range.selectNode(n); for (const b of range.getClientRects()) mark(b); }
      });
    },
    /** Phần màn hình đang bị chữ chiếm, 0 đến 1 */
    share: () => grid.reduce((n, v) => n + v, 0) / (grid.length || 1),
    covers: (x, y) => x >= 0 && y >= 0 && x < cols * CELL && y < rows * CELL && grid[Math.floor(y / CELL) * cols + Math.floor(x / CELL)] === 1,
  };
}

/** Một lớp phủ cả màn hình, có ở mọi trang và rơi tiếp khi cuộn; không chặn bấm hay kéo. */
function mountFall(canvas) {
  const g = canvas.getContext("2d");
  let w = 0, h = 0, kind = "", items = [], raf = 0, last = 0, scrolled = 0, looked = 0, base = 0, want = 0, y0 = window.scrollY, photoEnd = 0, maps = [];

  const text = textShield();
  // Trên ảnh lớn của địa danh, vùng đất thì rơi thưa để không che cảnh; trên bản đồ cũng rơi thưa để còn đọc tên
  const measure = () => {
    const photo = document.querySelector(".detail-hero, .stage");
    photoEnd = photo ? photo.getBoundingClientRect().bottom : 0;
    maps = [...document.querySelectorAll(".leaflet-container")].map((m) => m.getBoundingClientRect());
  };
  const run = () => { if (!raf && kind && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } };
  const reset = () => {
    const now = festNow();
    kind = isReducedMotion() || now === "off" ? "" : now;
    const area = w * h;
    base = kind === "noel" ? Math.min(150, Math.max(38, area / 10500)) : Math.min(100, Math.max(24, area / 16500));
    want = Math.round(base);
    items = kind ? Array.from({ length: want }, () => makePiece(kind, w, h, true)) : [];
    g.clearRect(0, 0, w, h);
    measure();
    run();
  };
  const size = () => {
    const nw = document.documentElement.clientWidth, nh = window.innerHeight;
    if (nw === w && Math.abs(nh - h) < 130) return; // thanh địa chỉ trên điện thoại co giãn thì không dựng lại
    w = nw; h = nh + (nw < 768 ? 90 : 0);
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    reset();
  };
  function draw(now) {
    raf = 0;
    if (!kind || document.hidden) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const lift = Math.max(-60, Math.min(60, scrolled)) * 0.22;
    if (now - looked > (scrolled ? 50 : 350)) {
      looked = now;
      text.measure(w, h);
      // Chữ nhiều thì thả thêm, để những khoảng trống vẫn đủ tuyết và hoa
      want = Math.round(base / Math.max(0.45, 1 - text.share()));
      while (items.length < want) items.push(makePiece(kind, w, h, true));
    }
    const fade = Math.min(1, dt * (scrolled ? 22 : 7));
    scrolled = 0;
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < items.length; i++) {
      const o = items[i];
      o.y += o.v * dt - lift * (0.3 + o.near); o.x += o.drift * dt; o.sway += o.swaySpeed * dt; o.turn += o.spin * dt; o.flip += dt * 1.4;
      if (o.y > h + 26) {
        if (items.length > want) items.splice(i--, 1); else items[i] = makePiece(kind, w, h, false);
        continue;
      }
      if (o.y < -70) o.y += h + 90;
      if (o.x > w + 40) o.x -= w + 80;
      const thin = o.thin > 0.4 ? Math.max(0, Math.min(1, (o.y - photoEnd + 40) / 80)) : 1;
      if (!thin || (o.thin > 0.22 && maps.some((m) => o.x > m.left - 12 && o.x < m.right + 12 && o.y > m.top - 12 && o.y < m.bottom + 12))) continue;
      const x = o.x + Math.sin(o.sway) * o.swaySize;
      const edge = Math.max(0, o.r - PAD);
      const hides = text.covers(x, o.y) || (edge > 0 && (text.covers(x - edge, o.y) || text.covers(x + edge, o.y) || text.covers(x, o.y + edge) || text.covers(x, o.y - edge)));
      o.see += ((hides ? 0 : 1) - o.see) * fade;
      if (o.see < 0.03) continue;
      g.save();
      g.globalAlpha = o.a * thin * o.see;
      g.translate(x, o.y); g.rotate(o.turn);
      if (o.flips) g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(o.flip)));
      g.drawImage(o.img, -o.r, -o.r, o.r * 2, o.r * 2);
      g.restore();
    }
    raf = requestAnimationFrame(draw);
  }
  window.addEventListener("scroll", () => { scrolled += window.scrollY - y0; y0 = window.scrollY; measure(); }, { passive: true });
  window.addEventListener("resize", size);
  document.addEventListener("visibilitychange", run);
  festStore.subscribe(reset);
  motionStore.subscribe(reset);
  size();
  return () => { measure(); text.changed(); };
}
