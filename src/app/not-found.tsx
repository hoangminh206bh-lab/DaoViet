import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap-narrow section" style={{ textAlign: "center", paddingTop: 80 }}>
      <h1 className="h-display">404</h1>
      <p className="lead" style={{ margin: "12px auto 24px" }}>Trang này không tồn tại hoặc đã được chuyển. · This page could not be found.</p>
      <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}><Link className="btn" href="/">Về trang chủ</Link><Link className="btn btn-ghost" href="/kham-pha">Khám phá</Link></div>
    </div>
  );
}
