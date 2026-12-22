"use client";
import { useEffect, useRef } from "react";

export type AmbientKind = "mist" | "cloud" | "glint" | "sand";

/* Lớp chuyển động nhẹ bằng canvas 2D, mỗi vùng một tính cách:
   sương trôi (Đà Lạt), mây núi (Hà Giang), ánh nước lấp lánh (Vũng Tàu), cát bay (Phan Thiết).
   Tự dừng khi tab ẩn, khi ra khỏi màn hình hoặc khi người dùng chọn giảm chuyển động. */
export default function Ambient({ kind, className = "" }: { kind: AmbientKind; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let W = 0;
    let H = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);

    type P = { x: number; y: number; r: number; v: number; a: number; ph: number; s: number };
    let parts: P[] = [];
    const seed = () => {
      parts = [];
      const n = kind === "mist" ? 7 : kind === "cloud" ? 6 : kind === "glint" ? 46 : 80;
      for (let i = 0; i < n; i++) {
        if (kind === "mist") parts.push({ x: rnd(0, W), y: rnd(H * 0.35, H), r: rnd(0.22, 0.45) * W, v: rnd(5, 12), a: rnd(0.07, 0.14), ph: rnd(0, 6), s: 1 });
        else if (kind === "cloud") parts.push({ x: rnd(0, W), y: rnd(H * 0.05, H * 0.7), r: rnd(0.2, 0.4) * W, v: rnd(8, 18), a: rnd(0.06, 0.11), ph: rnd(0, 6), s: rnd(0.35, 0.55) });
        else if (kind === "glint") parts.push({ x: rnd(0, W), y: rnd(H * 0.45, H * 0.92), r: rnd(6, 22), v: rnd(2, 7), a: rnd(0.2, 0.55), ph: rnd(0, 6), s: rnd(0.6, 1.6) });
        else parts.push({ x: rnd(0, W), y: rnd(H * 0.3, H), r: rnd(0.8, 2), v: rnd(40, 110), a: rnd(0.25, 0.55), ph: rnd(0, 6), s: rnd(0.4, 1.2) });
      }
    };
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.max(1, Math.floor(W * dpr));
      cv.height = Math.max(1, Math.floor(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver((e) => (visible = e[0]?.isIntersecting ?? true));
    io.observe(cv);

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, W, H);
      const t = now / 1000;
      for (const p of parts) {
        p.x += p.v * dt;
        if (kind === "mist" || kind === "cloud") {
          if (p.x - p.r > W) p.x = -p.r;
          ctx.save();
          ctx.translate(p.x, p.y + Math.sin(t * 0.15 + p.ph) * 14);
          ctx.scale(1, p.s);
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.r);
          const c = kind === "mist" ? "255,255,255" : "238,240,242";
          g.addColorStop(0, `rgba(${c},${p.a})`);
          g.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (kind === "glint") {
          if (p.x - p.r > W) p.x = -p.r;
          const tw = 0.5 + 0.5 * Math.sin(t * p.s + p.ph);
          ctx.fillStyle = `rgba(255,244,226,${p.a * tw})`;
          ctx.fillRect(p.x, p.y, p.r, 1.4);
        } else {
          if (p.x > W + 10) {
            p.x = -10;
            p.y = rnd(H * 0.3, H);
          }
          const y = p.y + Math.sin(t * p.s + p.ph) * 6;
          ctx.strokeStyle = `rgba(246,226,186,${p.a})`;
          ctx.lineWidth = p.r;
          ctx.beginPath();
          ctx.moveTo(p.x - p.v * 0.12, y);
          ctx.lineTo(p.x, y);
          ctx.stroke();
        }
      }
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [kind]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />;
}
