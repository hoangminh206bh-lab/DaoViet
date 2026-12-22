"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon, ToastHost, Pic } from "./ui";
import { useI18n } from "@/lib/i18n";
import { useStore, setLang, LANGS, storageStatus } from "@/lib/store";
import { search } from "@/lib/search";
import { REGIONS, PLACES, regionById, placeImage } from "@/lib/data";

export function SearchBox({ variant = "bar", onDone }: { variant?: "bar" | "hero"; onDone?: () => void }) {
  const { t, rn } = useI18n(); const router = useRouter();
  const [q, setQ] = useState(""); const [open, setOpen] = useState(false); const [idx, setIdx] = useState(-1);
  const ref = useRef<HTMLDivElement>(null);
  const res = q.trim().length >= 1 ? search(q, 7) : null;
  const flat: { href: string }[] = res ? [...res.regions.map((r) => ({ href: `/vung-dat/${r.id}` })), ...res.places.map((p) => ({ href: `/dia-danh/${p.id}` })), ...res.concepts.map((c) => ({ href: `/kham-pha?i=${c.interest}` }))] : [];
  useEffect(() => { const f = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener("mousedown", f); return () => document.removeEventListener("mousedown", f); }, []);
  const go = (href: string) => { setOpen(false); setQ(""); onDone?.(); router.push(href); };
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (idx >= 0 && flat[idx]) go(flat[idx].href); else if (q.trim()) go(`/kham-pha?q=${encodeURIComponent(q.trim())}`); };
  const key = (e: React.KeyboardEvent) => { if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(flat.length - 1, i + 1)); } else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(-1, i - 1)); } else if (e.key === "Escape") setOpen(false); };
  let n = -1;
  return (
    <div className={"sbox " + variant} ref={ref}>
      <form onSubmit={submit} role="search"><Icon n="search" /><input value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); setIdx(-1); }} onFocus={() => setOpen(true)} onKeyDown={key} placeholder={t("Tìm vùng đất, địa danh, hoặc “săn mây”, “đi cùng người yêu”…")} aria-label={t("Tìm kiếm")} enterKeyHint="search" autoComplete="off" /></form>
      {open && res && (
        <div className="sres" role="listbox">
          {res.regions.length > 0 && <div><h4>{t("Vùng đất")}</h4>{res.regions.map((r) => { n++; return <button key={r.id} role="option" aria-selected={idx === n} className={idx === n ? "act" : ""} onClick={() => go(`/vung-dat/${r.id}`)}><b>{rn(r)}</b><small>{t("Vùng đất")}</small></button>; })}</div>}
          {res.places.length > 0 && <div><h4>{t("Địa danh")}</h4>{res.places.map((p) => { n++; return <button key={p.id} role="option" aria-selected={idx === n} className={idx === n ? "act" : ""} onClick={() => go(`/dia-danh/${p.id}`)}><b>{p.n}</b><small>{rn(regionById[p.r])}</small></button>; })}</div>}
          {res.concepts.length > 0 && <div><h4>{t("Bộ sưu tập trải nghiệm")}</h4>{res.concepts.map((c) => { n++; return <button key={c.interest} role="option" aria-selected={idx === n} className={idx === n ? "act" : ""} onClick={() => go(`/kham-pha?i=${c.interest}`)}><b>{t(c.name)}</b><small>{t("Xem tất cả")}</small></button>; })}</div>}
          {!res.regions.length && !res.places.length && !res.concepts.length && (
            <div className="sres-none"><p>{t("Chưa tìm thấy kết quả cho “{q}”.", { q })}</p><p className="muted">{t("Thử gõ không dấu, tên vùng đất, hoặc một nhu cầu như “biển”, “chụp ảnh”, “trong nhà”. Hoặc xem vài nơi nổi bật:")}</p>
              {res.suggestions.map((p) => <button key={p.id} onClick={() => go(`/dia-danh/${p.id}`)}><b>{p.n}</b><small>{rn(regionById[p.r])}</small></button>)}</div>
          )}
        </div>
      )}
    </div>
  );
}

function LangMenu() {
  const { lang, t } = useI18n(); const [open, setOpen] = useState(false);
  return (
    <div className="menu-wrap">
      <button className="icon-btn" aria-haspopup="menu" aria-expanded={open} aria-label={t("Ngôn ngữ")} onClick={() => setOpen(!open)}><Icon n="globe" /><span className="lg">{lang.toUpperCase()}</span></button>
      {open && <div className="menu" role="menu" onMouseLeave={() => setOpen(false)}>{LANGS.map((l) => <button key={l.id} role="menuitemradio" aria-checked={lang === l.id} className={lang === l.id ? "on" : ""} onClick={() => { setLang(l.id); setOpen(false); }}>{l.label}</button>)}</div>}
    </div>
  );
}
const MORE = [
  { href: "/", label: "Trang chủ" }, { href: "/vung-dat", label: "Vùng đất" }, { href: "/ban-do", label: "Bản đồ" }, { href: "/mua", label: "Việt Nam theo mùa" }, { href: "/bo-suu-tap", label: "Bộ sưu tập và chuyến đi ngắn" },
  { href: "/so-sanh", label: "So sánh vùng đất" }, { href: "/nhat-ky", label: "Nhật ký và Hộ chiếu" }, { href: "/lien-he", label: "Liên hệ và góp ý" }, { href: "/nguon", label: "Nguồn dữ liệu và ghi công ảnh" },
];
function Brand() { const { t } = useI18n(); return <Link href="/" className="brand" aria-label={t("Dạo Việt — trang chủ")}><svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M3 24c5-1 7-9 13-9s7 7 13 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /><circle cx="22" cy="9" r="3.2" fill="var(--bronze)" /></svg><span>Dạo Việt</span></Link>; }

export function Header() {
  const { t } = useI18n(); const path = usePathname(); const fav = useStore((s) => s.fav.length); const q = useStore((s) => s.queue.length);
  const [more, setMore] = useState(false); const [msearch, setMsearch] = useState(false);
  useEffect(() => { setMore(false); setMsearch(false); }, [path]);
  const L = [{ href: "/kham-pha", l: "Khám phá" }, { href: "/vung-dat", l: "Vùng đất" }, { href: "/goi-y", l: "Gợi ý" }, { href: "/ban-do", l: "Bản đồ" }, { href: "/lich-trinh", l: "Lịch trình" }];
  const act = (h: string) => path === h || path.startsWith(h + "/");
  return (
    <header className="hdr">
      <div className="hdr-in">
        <Brand />
        <nav className="dnav" aria-label={t("Điều hướng chính")}>{L.map((x) => <Link key={x.href} href={x.href} className={act(x.href) ? "on" : ""}>{t(x.l)}</Link>)}</nav>
        <div className="hdr-search"><SearchBox /></div>
        <div className="hdr-right">
          <Link href="/yeu-thich" className="icon-btn" aria-label={t("Yêu thích")}><Icon n="heart" />{fav > 0 && <b className="badge">{fav}</b>}</Link>
          <Link href="/da-chon" className="icon-btn" aria-label={t("Danh sách đã chọn")}><Icon n="check" />{q > 0 && <b className="badge">{q}</b>}</Link>
          <button className="icon-btn msearch" aria-label={t("Tìm kiếm")} onClick={() => setMsearch(!msearch)}><Icon n="search" /></button>
          <LangMenu />
          <div className="menu-wrap"><button className="icon-btn" aria-haspopup="menu" aria-expanded={more} aria-label={t("Thêm")} onClick={() => setMore(!more)}><Icon n={more ? "x" : "menu"} /></button>
            {more && <div className="menu wide" role="menu">{MORE.map((m) => <Link key={m.href} href={m.href} role="menuitem">{t(m.label)}</Link>)}</div>}</div>
        </div>
      </div>
      {msearch && <div className="msearch-bar"><SearchBox onDone={() => setMsearch(false)} /></div>}
    </header>
  );
}
export function BottomNav() {
  const { t } = useI18n(); const path = usePathname(); const fav = useStore((s) => s.fav.length); const q = useStore((s) => s.queue.length);
  const L = [{ href: "/kham-pha", l: "Khám phá", i: "compass" }, { href: "/goi-y", l: "Gợi ý", i: "spark" }, { href: "/da-chon", l: "Đã chọn", i: "check", n: q }, { href: "/lich-trinh", l: "Lịch trình", i: "cal" }, { href: "/yeu-thich", l: "Yêu thích", i: "heart", n: fav }];
  return <nav className="bnav" aria-label={t("Điều hướng nhanh")}>{L.map((x) => <Link key={x.href} href={x.href} className={path.startsWith(x.href) ? "on" : ""}><span className="bi"><Icon n={x.i} size={22} />{!!x.n && <b className="badge">{x.n}</b>}</span><span>{t(x.l)}</span></Link>)}</nav>;
}
export function Footer() {
  const { t } = useI18n(); const ok = useStore(() => true); void ok;
  return (
    <footer className="ftr">
      <div className="ftr-in">
        <div><Brand /><p className="slogan">{t("Đi chậm, nhìn kỹ.")}</p><p className="muted">{t("Dạo Việt là dự án cá nhân của Hoàng Văn Minh: cẩm nang khám phá du lịch Việt Nam kết hợp hành trình hình ảnh và công cụ chuẩn bị chuyến đi.")}</p></div>
        <div><h4>{t("Khám phá")}</h4><Link href="/vung-dat">{t("Vùng đất")}</Link><Link href="/goi-y">{t("Gợi ý cho bạn")}</Link><Link href="/mua">{t("Việt Nam theo mùa")}</Link><Link href="/bo-suu-tap">{t("Bộ sưu tập")}</Link></div>
        <div><h4>{t("Dự án")}</h4><Link href="/lien-he">{t("Liên hệ và góp ý")}</Link><Link href="/nguon">{t("Nguồn dữ liệu và ghi công ảnh")}</Link><Link href="/nhat-ky">{t("Nhật ký cá nhân")}</Link></div>
        <div><h4>{t("Quyền riêng tư")}</h4><p className="muted">{t("Yêu thích, danh sách chọn, lịch trình và nhật ký chỉ được lưu trong trình duyệt của bạn (localStorage). Dạo Việt không có tài khoản và không gửi dữ liệu này lên máy chủ.")}</p></div>
      </div>
      <p className="ftr-note">{t("Dữ liệu và ảnh đang được rà soát dần. Mỗi địa danh ghi rõ trạng thái xác minh ảnh và tọa độ; giá vé, giờ mở cửa cần kiểm tra lại tại nguồn chính thức trước khi đi.")} · © Dạo Việt — Hoàng Văn Minh</p>
    </footer>
  );
}
export function Shell({ children }: { children: React.ReactNode }) {
  const { lang, t } = useI18n(); const path = usePathname(); const [warn, setWarn] = useState(false);
  useEffect(() => { document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang; }, [lang]);
  useEffect(() => { setWarn(!storageStatus()); }, [path]);
  const immersive = path.startsWith("/hanh-trinh/");
  if (immersive) return <>{children}<ToastHost /></>;
  return (
    <>
      <a href="#main" className="skip">{t("Bỏ qua đến nội dung")}</a>
      <Header />
      {warn && <div className="warnbar">{t("Trình duyệt không cho lưu dữ liệu cục bộ; thay đổi của bạn sẽ mất khi tải lại trang.")}</div>}
      <main id="main">{children}</main>
      <Footer /><BottomNav /><ToastHost />
    </>
  );
}
export { REGIONS, PLACES, Pic, placeImage };
