import { useEffect, useState } from "react";
import type { PhotoCredit } from "../data/visuals";
import { t } from "../lib/i18n";
import type { Locale } from "../lib/data";

type Props = {
  photo: PhotoCredit | null;
  className?: string;
  locale: Locale;
  priority?: boolean;
  showCaption?: boolean;
};

export function ImageWithCredit({ photo, className = "", locale, priority = false, showCaption = false }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => setFailed(false), [photo?.src]);

  return (
    <figure className={`image-frame ${className}`}>
      {photo && !failed ? (
        <picture>
          {photo.mobileSrc ? <source media="(max-width: 767px)" srcSet={photo.mobileSrc} /> : null}
          <img
            src={photo.src}
            alt={photo.alt}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priority ? "high" : "auto"}
            onError={() => setFailed(true)}
          />
        </picture>
      ) : (
        <div className="image-fallback" role="img" aria-label={photo?.alt || t(locale, "common.noPhoto")}>
          <span>{photo ? t(locale, "common.photoUnavailable") : t(locale, "common.noPhoto")}</span>
          {photo && showCaption ? <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{t(locale, "common.openSource")}</a> : null}
        </div>
      )}
      {showCaption && photo ? (
        <figcaption className="image-credit">
          <span>{photo.caption}</span>
          <span>
            {photo.author} / {photo.sourceLabel} · {photo.license} · {" "}
            <a href={photo.sourceUrl} target="_blank" rel="noreferrer">{t(locale, "common.openSource")}</a>
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}