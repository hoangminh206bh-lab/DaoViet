# Arena · Handoff Panorama V6 đã duyệt

**Phiên bản 6**, mã nguồn commit `667ed221103ab87aa4b0d6c24d2bcdef0af98b3e`. Trích đúng cây mã nguồn của V6, đối chiếu từng byte với bản lưu triển khai V6. Không lấy ba pin thêm của V7.

- `extra/panorama-original-4000x2000.jpg`: JPEG nguồn tải lúc dựng V6, không thay cho asset chạy.
- `dist/prototype-vung-tau-photo-map/assets/hai-bo-bien.webp`: WebP nguyên bản đúng bản duyệt, **4000 × 2000**. Không cần encode lại.
- `dist/prototype-vung-tau-photo-map/`: HTML/CSS/JS đúng V6, gồm `map.js` (pin, kéo/pinch, điểm đến và camera), `spatial.js` + `spatial.css` (chuyển cảnh), `spatial-shell.js` và `spatial-arrival.js` (mở chi tiết trong iframe cùng origin, nút quay về và khôi phục góc nhìn).
- `dist/dia-danh/vung-tau/`: 8 trang chi tiết V6 để đối chiếu các móc tích hợp animation; **không chép đè** trang chi tiết, bản dịch, dữ liệu hay các công việc mobile đang có trên nhánh Arena. Dùng CSS/JS/data/ảnh chi tiết sẵn của repo đích; ZIP này không phải bản site độc lập.
- `pin-v6.json`: tọa độ gốc theo tỷ lệ ảnh, kèm quy đổi pixel. Bãi Sau (2600, 1082), Bãi Trước (1092, 1060), Hải đăng (1400, 1336), Mũi Nghinh Phong (3760, 1144). Bốn điểm khác truy cập qua danh sách, không tự thêm ghim. Neo trên ảnh không dùng làm tọa độ chỉ đường.
- `QUYEN-ANH.md`: nguồn và giới hạn phát hành. Không add/commit ảnh này vào GitHub công khai, kể cả nhánh thử trong repo public. Chỉ nạp vào workspace/preview riêng. Không cần đổi hoặc redeploy Site hiện tại.

## Khi tích hợp vào mã mới

Đối chiếu với [PR #34](https://github.com/hoangminh206bh-lab/DaoViet/pull/34), giữ các sửa lỗi mobile mới của Arena, và tránh mang số đếm cố định V6 (8 địa danh) sang danh mục 14 điểm. Test mở từng pin, quay về từ trang chi tiết và nút Back, zoom/pinch rồi kiểm tra góc được khôi phục, reduced-motion, danh sách không pin, và tắt JavaScript. Handoff này xác minh bản lưu và tệp, chưa chạy lại kiểm thử trên nhánh đích.
