// Dạo Việt không phụ thuộc cơ sở dữ liệu: điểm kiểm tra sức khỏe tĩnh (tương thích xuất tĩnh).
export const dynamic = "force-static";

export function GET() {
  return Response.json({ ok: true, app: "dao-viet" });
}
