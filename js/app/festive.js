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
  headerEl.after(garland, drip, sideL, sideR);

  // Cảnh Noel, Tết đứng trên chân trang, có ở mọi trang
  const scene = add("fest-scene", '<p class="fest-scene__wish font-display"></p><div class="fest-scene__art"></div>');
  document.getElementById("dv-footer")?.before(scene);
  mountFall(scene);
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

  // Đầu trang con (Khám phá, Bản đồ...) dựng sau và dựng lại khi đổi ngôn ngữ, nên theo dõi để gắn tuyết, hoa
  let queued = 0;
  const dress = () => {
    queued = 0;
    const head = document.querySelector(".page-head");
    if (head && !head.querySelector(".fest-fall")) mountFall(head);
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

const PETALS = [["#ffd84a", "#f2a900"], ["#ffc2d0", "#ee7f9c"], ["#ffe27a", "#f5b301"]];

let flakeImg = null;
/** Một bông tuyết mềm viền, vẽ sẵn một lần rồi dùng lại. */
function softFlake() {
  if (flakeImg) return flakeImg;
  flakeImg = document.createElement("canvas");
  flakeImg.width = flakeImg.height = 32;
  const c = flakeImg.getContext("2d");
  const grd = c.createRadialGradient(16, 16, 2, 16, 16, 16);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.45, "rgba(255,255,255,.85)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = grd;
  c.fillRect(0, 0, 32, 32);
  return flakeImg;
}

function makeFlake(kind, w, h, anywhere) {
  const near = Math.random();
  const o = {
    near, x: Math.random() * w, y: anywhere ? Math.random() * h : -20,
    sway: Math.random() * 6.28, swaySpeed: 0.5 + Math.random() * 0.8, swaySize: 8 + near * 18,
  };
  if (kind === "noel") return Object.assign(o, { r: 2.4 + near * near * 6.5, v: 16 + near * 34, a: 0.5 + near * 0.45 });
  return Object.assign(o, {
    r: 5 + near * 5.5, v: 20 + near * 26, a: 0.75 + near * 0.25, drift: -6 - near * 12,
    turn: Math.random() * 6.28, spin: (Math.random() - 0.5) * 1.5, flip: Math.random() * 6.28, col: PETALS[Math.floor(Math.random() * PETALS.length)],
  });
}

/** Tuyết hoặc cánh hoa rơi trong một khung; `corner` thêm cành thông, cành mai và đồ treo. Trả về hàm dọn dẹp. */
export function mountFall(heroEl, corner = false) {
  if (!heroEl) return () => {};
  const canvas = document.createElement("canvas");
  canvas.className = "fest-fall";
  canvas.setAttribute("aria-hidden", "true");
  heroEl.append(canvas);
  if (corner) heroEl.insertAdjacentHTML("beforeend", '<div class="fest-corner" aria-hidden="true"></div><div class="fest-treo" aria-hidden="true"></div>');
  const g = canvas.getContext("2d");
  let w = 0, h = 0, kind = "", items = [], raf = 0, last = 0, seen = true;

  const reset = () => {
    const now = festNow();
    kind = isReducedMotion() ? "" : now === "off" ? "" : now;
    const count = kind === "noel" ? Math.min(130, (w * h) / 6500) : Math.min(46, (w * h) / 16000);
    items = kind ? Array.from({ length: Math.round(count) }, () => makeFlake(kind, w, h, true)) : [];
    if (!kind) g.clearRect(0, 0, w, h);
    run();
  };
  const size = () => {
    const nw = heroEl.clientWidth, nh = heroEl.clientHeight;
    if (nw === w && Math.abs(nh - h) < (corner ? 120 : 2)) return; // thanh địa chỉ trên điện thoại co giãn thì không dựng lại
    w = nw; h = nh;
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    reset();
  };
  const draw = (now) => {
    raf = 0;
    if (!heroEl.isConnected) return cleanup();
    if (!kind || !seen || document.hidden) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < items.length; i++) {
      const o = items[i];
      o.y += o.v * dt; o.sway += o.swaySpeed * dt; o.x += (o.drift || 0) * dt;
      if (o.y > h + 20 || o.x < -40) { items[i] = makeFlake(kind, w, h, false); continue; }
      const x = o.x + Math.sin(o.sway) * o.swaySize;
      g.globalAlpha = o.a * Math.min(1, (h - o.y) / 120); // tan dần trước khi chạm mép dưới
      if (g.globalAlpha <= 0 || o.y > h) continue;
      if (kind === "noel") {
        g.drawImage(softFlake(), x - o.r, o.y - o.r, o.r * 2, o.r * 2);
      } else {
        o.turn += o.spin * dt; o.flip += dt * 1.3;
        g.save();
        g.translate(x, o.y); g.rotate(o.turn); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(o.flip)));
        g.fillStyle = o.col[0];
        g.beginPath(); g.moveTo(0, o.r);
        g.bezierCurveTo(-o.r, o.r * 0.3, -o.r * 0.8, -o.r, -o.r * 0.15, -o.r);
        g.lineTo(0, -o.r * 0.75); g.lineTo(o.r * 0.15, -o.r);
        g.bezierCurveTo(o.r * 0.8, -o.r, o.r, o.r * 0.3, 0, o.r); g.fill();
        g.globalAlpha *= 0.7; g.strokeStyle = o.col[1]; g.lineWidth = 0.9;
        g.beginPath(); g.moveTo(0, o.r * 0.9); g.lineTo(0, -o.r * 0.3); g.stroke();
        g.restore();
      }
    }
    g.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  };
  function run() { if (!raf && kind && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(draw); } }

  const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); });
  io.observe(heroEl);
  const ro = new ResizeObserver(size);
  ro.observe(heroEl);
  const offs = [festStore.subscribe(reset), motionStore.subscribe(reset)];
  document.addEventListener("visibilitychange", run);
  size();
  function cleanup() {
    kind = "";
    if (raf) cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    offs.forEach((off) => off());
    document.removeEventListener("visibilitychange", run);
  }
  return cleanup;
}
