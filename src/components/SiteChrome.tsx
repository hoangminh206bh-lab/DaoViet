import { useEffect, useState } from "react";
import type { Locale } from "../lib/data";
import { localeOptions, t } from "../lib/i18n";
import { Icon } from "./Icon";

type HeaderProps = {
  locale: Locale;
  route: string;
  onNavigate: (route: string) => void;
  onJourney: () => void;
  onLocaleChange: (locale: Locale) => void;
};

const navigation = [
  { label: "nav.journey", route: "/", action: "journey" },
  { label: "nav.discover", route: "/kham-pha" },
  { label: "nav.map", route: "/ban-do" },
  { label: "nav.planner", route: "/lich-trinh" },
  { label: "nav.saved", route: "/da-luu" },
] as const;

const utilityNavigation = [
  { label: "nav.journal", route: "/nhat-ky" },
  { label: "nav.sources", route: "/nguon" },
  { label: "nav.feedback", route: "/gop-y" },
] as const;

export function SiteHeader({ locale, route, onNavigate, onJourney, onLocaleChange }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const solid = route !== "/" || scrolled;

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 28);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => setMenuOpen(false), [route]);

  const go = (item: (typeof navigation)[number] | (typeof utilityNavigation)[number]) => {
    if ("action" in item && item.action === "journey") onJourney();
    else onNavigate(item.route);
    setMenuOpen(false);
  };

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className={`site-header ${solid ? "site-header--solid" : ""}`}>
        <div className="site-header__inner">
          <button className="site-brand" onClick={() => onNavigate("/")} aria-label="Dạo Việt, trang chủ">
            <span className="site-brand__mark" aria-hidden="true">d.</span>
            <span>Dạo Việt</span>
          </button>
          <nav className="site-nav" aria-label={locale === "vi" ? "Điều hướng chính" : "Main navigation"}>
            {navigation.map((item) => {
              const active = item.route !== "/" && route === item.route;
              return (
                <button key={item.label} className={active ? "is-active" : ""} onClick={() => go(item)} aria-current={active ? "page" : undefined}>
                  {t(locale, item.label)}
                </button>
              );
            })}
          </nav>
          <div className="site-header__tools">
            <label className="language-select">
              <span className="sr-only">Language</span>
              <select value={locale} onChange={(event) => onLocaleChange(event.target.value as Locale)}>
                {localeOptions.map((option) => <option key={option.value} value={option.value}>{option.short}</option>)}
              </select>
              <Icon name="chevron-down" size={14} />
            </label>
            <button className="menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-label={menuOpen ? t(locale, "common.close") : t(locale, "nav.menu")}>
              <Icon name={menuOpen ? "close" : "menu"} size={22} />
            </button>
          </div>
        </div>
        {menuOpen ? (
          <nav className="mobile-nav" aria-label={locale === "vi" ? "Điều hướng" : "Navigation"}>
            {navigation.map((item) => <button key={item.label} onClick={() => go(item)}>{t(locale, item.label)}</button>)}
            {utilityNavigation.map((item) => <button key={item.label} onClick={() => go(item)}>{t(locale, item.label)}</button>)}
          </nav>
        ) : null}
      </header>
    </>
  );
}

type FooterProps = {
  locale: Locale;
  onNavigate: (route: string) => void;
};

export function SiteFooter({ locale, onNavigate }: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div>
          <button className="site-footer__brand" onClick={() => onNavigate("/")}>Dạo Việt<span>.</span></button>
          <p>{t(locale, "footer.note")}</p>
          <p className="site-footer__tagline">{t(locale, "footer.line")}</p>
        </div>
        <div className="site-footer__links">
          <button onClick={() => onNavigate("/nhat-ky")}>{t(locale, "nav.journal")}</button>
          <button onClick={() => onNavigate("/nguon")}>{t(locale, "footer.sources")}</button>
          <button onClick={() => onNavigate("/gop-y")}>{t(locale, "nav.feedback")}</button>
          <a href="https://github.com/hoangminh206bh-lab/DaoViet" target="_blank" rel="noreferrer">GitHub <Icon name="arrow-up-right" size={14} /></a>
        </div>
      </div>
      <div className="site-footer__bottom">
        <span>© Dạo Việt · Hoàng Văn Minh</span>
        <span>{t(locale, "sources.translations")}</span>
      </div>
    </footer>
  );
}