# Gói địa danh JSON — định dạng bàn giao từ Dot

Tài liệu này chốt **định dạng gói dữ liệu** để Dot chuẩn bị nội dung địa danh mới, và mô tả
cách Arena kiểm tra rồi tích hợp. Gói là JSON thuần, tương thích với schema dữ liệu đang dùng
(`data/dalat.js`, `data/vung-tau.js`), không cần Dot biết cấu trúc JavaScript của website.

- Định dạng: `dao-viet.place-package/1`
- Xuất gói từ catalog đã tích hợp: `node scripts/export-place-package.cjs --region dalat --ids a,b --out <file>.json`
- Tệp mẫu đầy đủ: `data/place-package.example.json` (2 địa danh mẫu, đã qua kiểm tra)
- Kiểm tra: `node scripts/validate-place-package.cjs data/<gói>.json`
- Kết quả máy đọc: `node scripts/validate-place-package.cjs --json data/<gói>.json`

## 1. Cấu trúc gói

```json
{
  "schema": "dao-viet.place-package/1",
  "generatedAt": "2026-12-24",
  "region": { "id": "dalat", "name": "Đà Lạt", "nameEn": "Da Lat", "catalogFile": "data/dalat.js" },
  "groups": [ { "id": "thien-nhien-ngoai-troi", "name": "Thiên nhiên và ngoài trời" } ],
  "places": [ { "...": "xem mục 2" } ]
}
```

| Trường | Bắt buộc | Ghi chú |
|---|---|---|
| `schema` | có | Đúng chuỗi `dao-viet.place-package/1`. Đổi phiên bản khi cấu trúc thay đổi. |
| `generatedAt` | có | Ngày `YYYY-MM-DD`. |
| `region.id` | có | Slug vùng, chữ thường: `dalat`, `vung-tau`, hoặc vùng mới. |
| `region.name` | có | Tên tiếng Việt hiển thị. |
| `region.catalogFile` | không | Tệp dữ liệu hiện có nếu gói là đợt bổ sung cho vùng đã có. |
| `groups[]` | có | Nhóm trải nghiệm của gói: `id` (slug) + `name`. Mọi `groupIds` trong địa danh phải trỏ về đây. |
| `places[]` | có | Danh sách địa danh, mỗi phần tử theo mục 2. |

Một gói **chỉ chứa một vùng**. Vùng mới gửi gói riêng.

## 2. Một địa danh

| Trường | Bắt buộc | Quy định |
|---|---|---|
| `id` | có | Slug chữ thường không dấu, duy nhất toàn site: `doi-che-cau-dat`. |
| `name` | có | Tên tiếng Việt. Không viết hoa toàn bộ. |
| `stop` | không | Mã điểm dừng trong tour 3D (`stop-16`). Bỏ trống nếu chưa có cảnh 3D — **không bắt buộc**. |
| `groupIds` | có | Mảng id nhóm, ít nhất một, phải có trong `groups[]` của gói. |
| `lead` | có | Câu dẫn 40–260 ký tự, giọng kể, nói rõ nơi này là gì và vì sao nên ghé. |
| `facts` | có | Ít nhất 2 dòng "Thông tin nhanh": khoảng cách, giờ mở cửa, giá vé, cấp di tích… |
| `sections[]` | có | Ít nhất 1 mục: `{ id, title, text }`; `text` ≥ 120 ký tự. Đây là phần thân bài. |
| `interests` | không | Mã sở thích dùng cho gợi ý cá nhân hoá. |
| `recommendationReason` | không | Vì sao địa danh được gợi ý cho nhóm sở thích đó. |
| `experienceNote` | không | Một câu ghi chú trải nghiệm. |
| `location.coordinates` | có, trừ khi chỉ có `location.mapsSearch` | `latitude`, `longitude` (số thực, trong khung Việt Nam), `pointType` ∈ `entrance`, `area_reference`, `trailhead`, `viewpoint`, `parking`, `pier`, `attraction`; `sourceIds[]` ghi nguồn toạ độ; `verification` gồm `status` (`source-backed` · `needs-review` · `user-provided`) và `checkedOn` (`YYYY-MM-DD`). Nếu chưa có toạ độ nào, để `coordinates: null` và bắt buộc có `location.mapsSearch.query`; validator ghi cảnh báo để Arena bổ sung pin sau (trường hợp tuyến cáp treo Đà Lạt trong Gói 01). |
| `media[]` | có | Ít nhất 1 ảnh. Mỗi ảnh: `file` (đường dẫn trong `images/`), `width`, `height`, `alt` ≥ 20 ký tự, `author`, `workTitle`, `sourceLabel`, `sourceUrl`, `license`, `licenseUrl`, `rightsStatus: "approved"`, tùy chọn `caption`, `modification`. **Ảnh chưa rõ quyền không được đưa vào gói.** |
| `sources[]` | có | Ít nhất 1 nguồn: `label`, `publisher`, `url`, tùy chọn `accessedOn`. |
| `verification` | khuyến nghị | `status`, `checkedOn`, `note`. |
| `seo` | khuyến nghị | `title` (≤ 65 ký tự) và `description` (120–160 ký tự). Nếu thiếu, Arena dùng `lead`. |
| `translations` | khuyến nghị | `en`, `ja`, `ko`, `zh-Hans`, mỗi ngôn ngữ có ít nhất `name`; nên kèm `lead` và `sections`. Thiếu thì Arena bổ sung theo đợt, không chặn việc nhận gói. |

Quy ước nội dung (giữ nguyên văn phong hiện có):

- Không dùng tính từ tuyệt đối ("đẹp nhất", "số một"). Không quảng cáo.
- Số liệu (giá, giờ, khoảng cách) phải kèm nguồn trong `sources[]`; nếu nguồn chưa thống nhất,
  ghi rõ trong `sections` hoặc `verification.note` thay vì chọn một con số tuỳ ý.
- Giữ nguyên tên riêng, tên tác giả ảnh, mã giấy phép và URL.
- Không đưa ảnh chưa xác định được tác giả/giấy phép; không đưa toạ độ ước lượng mà không ghi
  `pointType` và `verification`.

## 3. Chạy kiểm tra

```bash
node scripts/validate-place-package.cjs data/place-package.example.json
```

- Mã thoát `0`: gói hợp lệ (có thể kèm cảnh báo).
- Mã thoát `1`: có lỗi, in từng dòng `LỖI  places[i] (id).trường: lý do`.
- Mã thoát `2`: không đọc được tệp hoặc JSON hỏng.

Lỗi chặn nhận gói: thiếu trường bắt buộc, id trùng/không phải slug, `groupIds` trỏ tới nhóm
không tồn tại, toạ độ ngoài khung Việt Nam, ảnh chưa `approved` hoặc thiếu ghi công, còn chữ
giữ chỗ (`TODO`, `TBD`, `lorem ipsum`, `điền sau`). Cụm **“chưa xác minh / chưa xác nhận” không
bị coi là chữ giữ chỗ**: đó là quy ước trung thực của site, miễn câu đó nói rõ cách tự kiểm tra
(hỏi quầy, xem bảng tại chỗ, mở trang đặt vé).

Cảnh báo không chặn: thiếu `translations`, thiếu nguồn toạ độ, thiếu trạng thái kiểm chứng, và
`coordinates: null` khi đã có `mapsSearch.query` (cần bổ sung pin tham khảo sau).

## 4. Sau khi gói đạt kiểm tra — Arena làm gì

Mỗi đợt địa danh được hoàn chỉnh **trọn vẹn trước khi sang đợt sau**, theo thứ tự:

1. **Dữ liệu**: thêm địa danh vào `data/dalat.js` hoặc `data/vung-tau.js` (hoặc tệp vùng mới),
   giữ nguyên id/slug trong gói.
2. **Trang**: chạy `node scripts/build-destinations.cjs` để sinh trang chi tiết cho mọi địa danh
   (hiện 26) và sitemap.
3. **Bản dịch**: `data/international-guide.js` (tên + mô tả + mẹo) cho 4 ngôn ngữ;
   `data/place-content.js` (câu dẫn, thông tin nhanh, toàn bộ mục nội dung, chú thích và alt ảnh).
4. **Planner**: kiểm tra toạ độ, chi phí, nhóm sở thích để địa danh mới xuất hiện trong gợi ý.
5. **Kiểm thử**: chạy toàn bộ `scripts/check-*`, `scripts/test-*`, QA trình duyệt và quét từ
   tiếng Việt còn sót ở 4 ngôn ngữ, **cho riêng đợt đó**, trước khi nhận đợt tiếp theo.

Không bắt buộc với địa danh mới: cảnh 3D, pin trên ảnh flycam, video. Các phần đó là hạng mục
riêng, làm khi có tư liệu.

## 5. Câu hỏi thường gặp

**Có thể gửi nhiều vùng trong một tệp?** Không. Mỗi tệp một vùng; gửi nhiều tệp.

**Có thể gửi thiếu `sections` không?** Không. `lead` + `facts` chưa đủ thành trang chi tiết.

**Ảnh do Dot tự chụp, không có giấy phép?** Ghi `rightsStatus: "approved"` chỉ khi Dot có quyền
phát hành và ghi công; nếu không, để ảnh ra ngoài gói và báo Arena tìm ảnh có giấy phép.

**Toạ độ lấy từ Google Maps được không?** Được, nhưng ghi `sourceIds: ["google-maps-link"]` và
`verification.status: "needs-review"` để Arena đối chiếu với nguồn bản đồ mở trước khi dùng cho
planner.
