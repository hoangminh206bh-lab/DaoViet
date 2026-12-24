import { Link } from "react-router-dom";
import { useT } from "@/lib/i18n";

export default function NotFound() {
  const t = useT();
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-5 pt-24 sm:px-8">
      <p className="eyebrow text-seal">404</p>
      <h1 className="font-display mt-3 text-5xl font-light leading-none sm:text-7xl">{t("nf.title")}</h1>
      <p className="mt-4 text-lg text-ink-2">{t("nf.d")}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/" className="btn btn-solid">{t("nav.home")}</Link>
        <Link to="/dia-danh" className="btn">{t("nav.explore")}</Link>
      </div>
    </section>
  );
}
