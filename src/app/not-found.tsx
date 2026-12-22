import Link from "next/link";
export default function NotFound() {
  return <div className="narrow sec center"><span className="kicker">404</span><h1>Không tìm thấy trang này</h1><p className="muted">Đường dẫn có thể đã đổi hoặc địa danh chưa có trong Dạo Việt. Bạn có thể thử tìm kiếm hoặc quay về trang chủ.</p><p className="cta-row" style={{ justifyContent: "center" }}><Link href="/" className="btn">Về trang chủ</Link><Link href="/kham-pha" className="btn ghost">Khám phá</Link></p></div>;
}
