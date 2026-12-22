import { useEffect, useRef } from "react";
import type { Locale } from "../lib/data";
import { t } from "../lib/i18n";
import { regionPhotos } from "../data/visuals";
import { Icon } from "./Icon";

type Props = {
  locale: Locale;
  onStart: () => void;
  onDiscover: () => void;
};

export function HeroSection({ locale, onStart, onDiscover }: Props) {
  const heroRef = useRef<HTMLElement>(null);
  const photo = regionPhotos["ha-giang"];

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight * 0.85);
        hero.style.setProperty("--hero-shift", `${Math.round(y * 0.17)}px`);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="hero" ref={heroRef} aria-labelledby="hero-title">
      <picture className="hero__media">
        {photo.mobileSrc ? <source media="(max-width: 767px)" srcSet={photo.mobileSrc} /> : null}
        <img src={photo.src} alt={photo.alt} fetchPriority="high" decoding="async" />
      </picture>
      <div className="hero__shade" />
      <div className="hero__content">
        <h1 id="hero-title" className="hero__brand">
          <span>Dạo</span> <em>Việt</em>
        </h1>
        <p className="hero__tagline">{t(locale, "home.tagline")}</p>
        <div className="hero__actions">
          <button className="button button--light" onClick={onStart}>
            {t(locale, "home.start")} <Icon name="arrow-right" size={19} />
          </button>
          <button className="button button--line-light" onClick={onDiscover}>
            {t(locale, "home.discover")} <Icon name="arrow-up-right" size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}