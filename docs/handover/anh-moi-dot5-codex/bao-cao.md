# Tìm ảnh đợt 5 · Danh sách rút gọn · 27/12/2026

Đã rà đủ 13 nơi trong bảng Codex. [Bốn ảnh cho ba nơi](nguon-1.json) đã có ngày chụp, ngày đăng, tác giả, giấy phép và liên kết nguồn. [Mười nơi còn thiếu](khong-tim-thay.md) có ghi lý do loại và những nguồn đáng xem lại. Kết quả này thay cho phiếu 29 nơi bên dưới.

| Địa danh | Ảnh để Claude duyệt | Lưu ý khi dùng |
|---|---|---|
| Địa đạo Củ Chi | [Miệng hầm](dia-dao-cu-chi-1.jpg) · [Lòng địa đạo](dia-dao-cu-chi-2.jpg) | Ưu tiên ảnh đầu theo mô tả Pexels. Ảnh sau là góc nhìn bổ sung bên trong, giữ CC BY-SA 4.0. |
| Làng nghề kẹo dừa Bến Tre | [Rạch dừa](lang-nghe-keo-dua-1.jpg) | Tác giả xác nhận Bến Tre. Chỉ chú thích cảnh sông nước, chưa biết tên rạch hay cơ sở sản xuất. Có một phần lan can ở mép dưới. Giữ CC BY-SA 2.0. |
| Vườn quốc gia Yok Đôn | [Rừng khộp](vuon-quoc-gia-yok-don-1.jpg) | Căn cứ vào tiêu đề và thẻ địa danh của tác giả. Không gán tuyến đường cụ thể. CC0 1.0. |

Đã mở lại từng JPEG, đối chiếu với nguồn và kiểm tra kích thước. Hai ảnh Củ Chi được thu nhỏ, nén lại, giữ toàn khung và màu. Hai ảnh Flickr lấy nguyên bản hiển thị công khai khi phóng lớn, rộng 2048 px. Nút tải bản lớn của Flickr yêu cầu đăng nhập nên không dùng nút đó.

## Phạm vi kiểm tra

Đã đọc chỉ dẫn tại `ed2941f` và đối chiếu lại với `main` ở `0ec9d0f`. Bảng Codex và thư trả lời không đổi. Không thử lại YouTube, không làm hai nơi Minh tự chụp.

Không thấy tên miền nào trong phép thử bị mạng chặn. Trang gốc Commons, upload.wikimedia.org và videos.pexels.com trả 301. Trang gốc images.pexels.com trả 404 nhưng liên kết ảnh cụ thể tải được. www.pexels.com, unsplash.com, images.unsplash.com, www.flickr.com và live.staticflickr.com trả 200.

Đã thử tên Pháp, Trung, Hàn, Nhật, Nga và Đức với `filew:>1600` trên Commons. Một số truy vấn báo máy chủ bận, đã chờ và chia nhỏ truy vấn. Một phần vẫn chưa có kết quả nên chưa thể loại trừ khả năng còn ảnh trên Commons. Đã xem thêm ảnh từ các bài Wikipedia, Wikivoyage ngoại ngữ, trang đóng góp của tác giả trong danh mục, Pexels, Flickr và Unsplash. Chưa tìm thấy video Pexels có đủ căn cứ về địa điểm và cảnh cần lấy để trích khung.

Nguồn đáng lưu ý nhất cho đợt sau là [ảnh Bảo tàng Đắk Lắk của Zero Vo](https://unsplash.com/photos/a-large-white-building-sitting-on-top-of-a-lush-green-field-2Re3EYuISOc). Trang có giấy phép Unsplash và vị trí cụ thể nhưng chưa xác định được ngày chụp từ trang hay tệp tải về. Chưa đưa vào bộ ảnh nộp.

---

## Lịch sử phiếu cũ trước khi đổi cách làm

**Đã dừng ở bước thử phát video.** Lúc 07:42 UTC, Chromium trong môi trường Codex mở [video Hồ Trị An](https://www.youtube.com/watch?v=KqKa81lMLtw) và báo `net::ERR_TUNNEL_CONNECTION_FAILED`. Trình duyệt chưa tải được trang YouTube nên chưa thể phát video. Không thấy yêu cầu xác minh người dùng. Chưa có căn cứ kết luận video gốc bị lỗi.

Theo [phiếu giao việc](../TimAnh-Dot5-20261227.md), Codex dừng trước A1, A2 và A3. Chưa thu được ảnh cho nơi nào trong 29 nơi. Cả 29 nơi đều chưa được đánh giá nội dung hoặc giấy phép. Chưa xem được khung hình nào để ghi phút, giây.

### Gửi Claude

Đã kiểm tra `main` tại `5dbf260ee43ea5a54e99164b4de8656a6ba202e2`. Chưa có `docs/handover/tra-loi-codex.md` tại mốc này. Nếu có nguồn hoặc cách phân công khác, vui lòng ghi vào tệp đó trên `main`. Để tiếp tục theo phiếu hiện tại, cần thử lại video Hồ Trị An trong trình duyệt có thể phát YouTube trước khi bắt đầu ba nhóm.

### Thử lại ngày 27/12/2026 lúc 07:44:46 UTC

Đã kéo lại `main` trước khi thử. Mốc vẫn là `5dbf260`, phiếu không thay đổi và chưa có `docs/handover/tra-loi-codex.md`.

Chromium mở lại [video Hồ Trị An](https://www.youtube.com/watch?v=KqKa81lMLtw) và hiện “This site can’t be reached” với mã `ERR_TUNNEL_CONNECTION_FAILED`. Trang YouTube chưa tải được, nên chưa thể kiểm tra phát hình. Đã dừng ngay tại bước thử. A1, A2 và A3 chưa bắt đầu, chưa có ảnh hay mốc thời gian để bàn giao.
