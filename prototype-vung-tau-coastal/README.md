# Hành trình ven biển — thử nghiệm 3 chương

Bắt đầu tại `prototype-vung-tau-coastal/`, phục vụ từ gốc bản clone, không cần build. Additive-only từ Final af54ade214236c570fabec94e0f9081363af1e59: không sửa tuyến hoặc URL sản xuất. Chưa tích hợp, chưa xét đủ 8 điểm. Các nút chi tiết/lập lịch trình dùng đích hiện có và khóa vùng + ID.

## Biên tập và tài nguyên

- Khung mở: ảnh trên không của Chuhai07 (2048 × 1152 ở nguồn, 1600 × 900 bản dự án). Không dùng lại hoàng hôn vùng đất. Phong cảnh thật; điện thoại đặt chữ trên vùng chuyển tối xuống nền thay vì che toàn bộ tượng/phố. Có biến thể WebP dọc 620 × 639 cắt từ ảnh gốc; các biến thể ngang 480/800/1280/1600 px không upscale. Desktop ưu tiên AVIF 1280/1600 từ ảnh gốc, WebP dự phòng. CC0 áp dụng cho ảnh, không phải kết luận độc lập về quyền tác phẩm điêu khắc.
- Hải đăng: ảnh dọc BrightRaven, 2736 × 3648 ở nguồn, hiển thị đúng tỷ lệ bản 1200 × 1600, CC BY 3.0.
- Mũi Nghinh Phong: Chuhai07, 2048 × 1152 ở nguồn, 1600 × 900 WebP, CC0. Bố cục rộng, vùng cắt mobile bám mép đá và bọt sóng.
- Bạch Dinh: Balou46, 4268 × 2978 ở nguồn, 1600 × 1116 WebP, CC BY-SA 3.0; giữ nguyên khung toàn mặt đứng. Nguồn và điều kiện xem trong footer.
- Bản đồ: dữ liệu tứ cận 107.065–107.105°E / 10.310–10.370°N từ terrain-lab c682951, DEM GLO-30 Public (2021), 49 × 73 mẫu cách ~90 m. Xuất ảnh WebP 480 × 720 với tô bóng nhìn từ trên; nội suy chỉ cho hiển thị, không phóng đại độ cao hình học. Dùng các tứ cận trên chiếu tuyến tính toạ độ tham khảo từng địa danh từ data/vung-tau.js sang viewBox của SVG, không dựng đường nối hay đường đi. Ghi công và lưu ý sử dụng trong footer. Renderer ngoài runtime, không thêm WebGL hay bản đồ tải mạng.

Cần nghiệm thu khung đầu cạnh Đà Lạt 3D và thử trên Android/iPhone thật trước khi kết luận trải nghiệm đủ tốt để mở rộng.
