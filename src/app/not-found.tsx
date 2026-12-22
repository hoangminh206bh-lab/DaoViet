import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="display mt-2 text-[48px]">Con đường này chưa có trên bản đồ</h1>
      <p className="mt-3 text-muted">Trang bạn tìm không tồn tại hoặc đã được chuyển đi.</p>
      <Link href="/" className="btn mt-6">Về trang chủ</Link>
    </div>
  );
}
