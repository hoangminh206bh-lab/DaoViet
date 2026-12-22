import type { Metadata } from "next";
import Link from "next/link";
import full from "@/data/generated/places.json";
import stats from "@/data/generated/stats.json";
import type { Place } from "@/lib/data";
export const metadata: Metadata = { title: "Nguồn dữ liệu và ghi công hình ảnh" };
const ALL = full as unknown as Place[];
export default function Page() {
  const withImg = ALL.filter((p) => p.image);
  const legacyImg = withImg.filter((p) => p.legacy).length;
  const newImg = withImg.length - legacyImg;
  const noImg = ALL.filter((p) => !p.image);
  const noCoord = ALL.filter((p) => !p.coords);
  return (
    <div className="wrap-narrow section" style={{ paddingTop: 36 }}>
      <h1 className="h-section">Nguồn dữ liệu và ghi công hình ảnh</h1>
      <p className="lead" style={{ margin: "8px 0 22px" }}>Trạng thái dữ liệu được ghi đúng như thực tế, không khẳng định mọi thứ đã xác minh.</p>
      <section className="card" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Tình trạng hiện tại</h2>
        <ul style={{ paddingLeft: 20, display: "grid", gap: 6, margin: 0 }}>
          <li>{stats.regions} vùng đất, {stats.places} địa danh (mỗi địa danh một ID gốc duy nhất).</li>
          <li>{stats.legacy} địa danh nhập từ kho Dạo Việt (nhánh <code>main</code>): nội dung, ảnh, tọa độ và nguồn tham khảo đã qua duyệt trong dự án cũ, giữ nguyên tác giả và giấy phép.</li>
          <li>{stats.newPlaces} địa danh mới do biên tập viên viết cho bản thử nghiệm này: <strong>chưa xác minh giá vé, giờ mở cửa với đơn vị quản lý</strong>. Trang chi tiết có ghi chú rõ.</li>
          <li>Ảnh: {legacyImg} ảnh từ kho đã duyệt, {newImg} ảnh mới lấy từ Wikimedia Commons theo giấy phép tự do và chờ rà soát thủ công. {noImg.length} địa danh chưa có ảnh đã xác minh; hệ thống hiển thị ghi chú thay vì dùng ảnh thay thế.</li>
          <li>Tọa độ: {stats.withCoords}/{stats.places}. Tọa độ mới lấy từ Wikipedia hoặc OpenStreetMap (Nominatim) và đã kiểm tra nằm trong bán kính hợp lý quanh vùng; {noCoord.length} địa danh chưa có tọa độ nên không được đặt ghim.</li>
          <li>Bản dịch: giao diện có đủ 5 ngôn ngữ. Nội dung 77 địa danh gốc có bản dịch đã có sẵn; địa danh mới có tóm tắt tiếng Anh, các phần còn lại hiển thị tiếng Việt kèm ghi chú.</li>
        </ul>
      </section>
      <section className="card" style={{ marginBottom: 18 }}>
        <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Nguồn</h2>
        <ul style={{ paddingLeft: 20, display: "grid", gap: 6, margin: 0 }}>
          <li><a href="https://github.com/hoangminh206bh-lab/DaoViet" target="_blank" rel="noopener noreferrer">Kho mã nguồn Dạo Việt</a> — nhánh main (đầy đủ nhất, 77 địa danh) đối chiếu với nhánh aistudio/platform.</li>
          <li><a href="https://commons.wikimedia.org/" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a> — ảnh theo giấy phép CC BY, CC BY-SA, CC0 hoặc phạm vi công cộng; chỉ nhận giấy phép cho phép tái sử dụng.</li>
          <li><a href="https://www.wikipedia.org/" target="_blank" rel="noopener noreferrer">Wikipedia</a> — tọa độ và tham khảo.</li>
          <li><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> — nền bản đồ và tọa độ bổ sung (ODbL).</li>
          <li>Chi tiết từng địa danh nằm ở mục “Nguồn tham khảo” cuối trang địa danh.</li>
        </ul>
      </section>
      <section id="anh" className="card">
        <h2 style={{ fontSize: "1.2rem", marginBottom: 8 }}>Ghi công hình ảnh ({withImg.length})</h2>
        <details><summary>Mở danh sách tác giả và giấy phép</summary>
          <table className="tbl small" style={{ marginTop: 10 }}><thead><tr><th>Địa danh</th><th>Tác giả</th><th>Giấy phép</th><th>Nguồn</th></tr></thead>
            <tbody>{withImg.map((p) => <tr key={p.id}><td><Link href={`/dia-danh/${p.id}/`}>{p.name}</Link></td><td>{p.image!.author || "—"}</td><td>{p.image!.licenseUrl ? <a href={p.image!.licenseUrl} target="_blank" rel="noopener noreferrer">{p.image!.license}</a> : p.image!.license}</td><td>{p.image!.sourceUrl ? <a href={p.image!.sourceUrl} target="_blank" rel="noopener noreferrer">Mở</a> : "—"}</td></tr>)}</tbody></table>
        </details>
        {noImg.length ? <p className="small muted" style={{ marginTop: 12 }}>Chưa có ảnh: {noImg.map((p) => p.name).join(", ")}.</p> : null}
      </section>
    </div>
  );
}
