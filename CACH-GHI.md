# Cách ghi báo cáo

Dành cho Claude, Codex, Antigravity và bất kỳ ai sửa web.

## Trước khi làm

Đọc bảng việc xem ai đang làm gì. Lệnh này đọc được ngay, không phải rời nhánh code:

```bash
git fetch origin bao-cao
git show origin/bao-cao:README.md
```

Rồi ghi việc của mình vào mục **Đang làm** và đẩy lên, để người khác khỏi làm trùng.

## Làm xong

Mở nhánh này ở một thư mục riêng, không đụng tới code:

```bash
git fetch origin
git worktree add ../daoviet-bao-cao bao-cao    # chỉ làm lần đầu
cd ../daoviet-bao-cao
git pull origin bao-cao
```

1. Chép `MAU.md` thành `bao-cao/<năm-tháng-ngày>-<ai>-<việc>.md` rồi điền. Ví dụ `bao-cao/2027-01-03-codex-ten-mien.md`.
2. Trong `README.md`: chuyển việc từ **Đang làm** sang **Đã xong**, sửa ngày cập nhật.
3. Đẩy lên:

```bash
git add -A
git commit -m "Báo cáo: đổi tên miền"
git push origin bao-cao
```

Bị từ chối vì có người vừa đẩy trước thì chạy `git pull --rebase origin bao-cao` rồi đẩy lại. Không force push.

## Không làm

- Không gộp nhánh này vào `main`, cũng không gộp `main` vào đây.
- Không bỏ code hay ảnh gốc vào đây. Cần cho xem ảnh chụp màn hình thì nén dưới 500 KB.
- Không ghi mật khẩu, mã khoá, giá thoả thuận với đối tác, thông tin của khách.
- Không ghi "đạt" khi chưa chạy bài kiểm. Bài nào hỏng thì chép nguyên dòng báo lỗi.
