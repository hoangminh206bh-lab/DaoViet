// Dạo Việt là ứng dụng tĩnh, không cần cơ sở dữ liệu. Route này chỉ phục vụ kiểm tra sức khỏe của nền tảng preview.
export const dynamic = "force-static";

export async function GET() {
  return Response.json({ ok: true, app: "dao-viet" });
}
