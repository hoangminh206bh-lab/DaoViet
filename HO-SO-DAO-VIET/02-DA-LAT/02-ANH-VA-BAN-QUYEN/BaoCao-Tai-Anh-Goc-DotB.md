# Báo cáo xử lý tải ảnh gốc — Đợt B (cập nhật kiểm tra mạng)

**Ngày kiểm tra:** 12/12/2026 UTC · **Branch:** `arena/6025a152-daoviet`

## Kết luận ngắn

Đã kiểm tra riêng Commons page, Commons API, `upload.wikimedia.org`, `images.pexels.com`, Special:Redirect, Python urllib, wget và một file văn bản nhỏ độc lập trên GitHub. Trang Commons và API đọc được qua công cụ `fetch_page`, nhưng các binary/direct hosts đều đóng kết nối TLS khi tải từ sandbox. Tất cả 12 phương án binary được thử riêng bằng `wget`; cả 12 thất bại với cùng lỗi cụ thể GnuTLS. **Không có binary tải thành công**, do đó không có dimensions thực tế, byte size, SHA-256 local hoặc kiểm tra ảnh gốc. Không tạo contact sheet mới vì chưa có binary original.

Lỗi mạng không chứng minh file nguồn không tồn tại: API Commons trả metadata và URL original cho các file Commons. Không đổi hoặc tự chọn candidate thay thế.

## Chẩn đoán theo đường truy cập / phương thức

| Đích/phương thức | Kết quả | Ý nghĩa |
|---|---|---|
| Trang `commons.wikimedia.org/wiki/File:Thác_Datanla.jpg` qua `fetch_page` | Thành công; trang có thông tin file, tác giả, license, ảnh preview và đường dẫn original | Trang Commons có thể đọc qua page-fetch proxy; điều này không tải binary vào workspace. |
| Trang `commons.wikimedia.org/wiki/File:Da_Lat_-_Train_Station.jpg` qua `fetch_page` | Thành công; P. Hughes, CC BY 4.0, 4288×2848 trên trang | Xác nhận source metadata; không phải binary download. |
| Commons API `w/api.php` qua `fetch_page` | Thành công cho API queries (Datanla Du Tran, Thác Datanla, Hồ Xuân Hương, Langbiang, hai Cầu Đất, hai Ga, hai Dinh, Trúc Lâm) | Lấy được URL original, metadata nguồn và SHA-1 Commons (xem bảng dưới). Không so sánh được SHA-1 với file local vì binary chưa tải. |
| `commons.wikimedia.org/wiki/Special:Redirect/file/...` qua `fetch_page` | HTTP 500 với thử file Datanla Du Tran và Thác Datanla | Redirect không mở được qua page-fetch proxy; không thể coi là file không tồn tại. |
| `upload.wikimedia.org` qua `curl` và `curl --http1.1 --tlsv1.2` | TLS EOF / `SSL_ERROR_SYSCALL` | Hai cách curl khác nhau thất bại ở TLS handshake. |
| `upload.wikimedia.org` qua `wget` | Mỗi file thất bại: `GnuTLS: The TLS connection was non-properly terminated. Unable to establish SSL connection.` | Đã thử riêng từng candidate (12 lần); lỗi nhất quán ở TLS. |
| `images.pexels.com` qua curl và wget | TLS EOF / GnuTLS TLS connection non-properly terminated | Host ảnh Pexels riêng cũng không tải được trong sandbox. |
| `images.pexels.com` direct qua `fetch_page` | HTTP 500 | Công cụ page-fetch không trả binary direct image. |
| Python `urllib.request` | Requests trực tiếp tới Commons page, upload host, Pexels host và GitHub raw đều báo `TLS/SSL connection has been closed (EOF)` | Phương thức Python cũng không bypass được TLS. Gói `requests` chưa cài (`ModuleNotFoundError`); đã dùng urllib thay thế. |
| File nhỏ độc lập `raw.githubusercontent.com/.../Python.gitignore` | Nội dung đọc được qua `fetch_page`; `wget` và Python urllib tải direct đều lỗi TLS | Xác nhận page-fetch proxy đọc được văn bản; binary/direct network từ shell bị ảnh hưởng rộng hơn Commons/Pexels, không phải bằng chứng cho một file ảnh cụ thể. |
| Trình duyệt tải file | Không có công cụ browser hoặc browser-download trong môi trường thao tác hiện tại | Không thể thực hiện browser download trong sandbox. |

## Trạng thái từng phương án binary

Mọi đường dẫn dưới đây được thử bằng **một lệnh wget riêng cho từng file**, timeout 12 giây, 1 lần thử, output vào `/tmp` (không đưa vào repo). Mỗi dòng tải thất bại với lỗi GnuTLS nêu trên. Các số pixels / byte và SHA-1 ghi là **metadata Commons API/trang nguồn**, tuyệt đối không phải số đo hay SHA-256 của binary local. Ngày tải thành công: không có.

| # | Địa danh / tác giả / giấy phép | Trang nguồn | Original URL từ metadata | Metadata nguồn (không phải kiểm tra binary) | SHA-1 Commons | Trạng thái tải riêng |
|---:|---|---|---|---|---|---|
| 1 | Datanla — Du Tran · CC BY 2.0 | [Commons file page](https://commons.wikimedia.org/wiki/File:Datanla_Waterfall.jpg) | `https://upload.wikimedia.org/wikipedia/commons/d/dd/Datanla_Waterfall.jpg` | 1600×2400; 1,683,452 bytes | `c6700af1e9d7b310a4478921c54ed1ba175c8e14` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 2 | Datanla — thalling55 · CC BY 2.0 | [Commons file page](https://commons.wikimedia.org/wiki/File:Th%C3%A1c_Datanla.jpg) | `https://upload.wikimedia.org/wikipedia/commons/0/02/Th%C3%A1c_Datanla.jpg` | 2592×1944; 1,985,487 bytes | `ebcff13d00a7fc3a7d548157b8617b60319f50f5` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 3 | Quảng trường Lâm Viên — Phi Long · Pexels Free License | [Pexels photo 21250288](https://www.pexels.com/photo/aerial-view-of-the-lam-vien-square-in-da-lat-vietnam-21250288/) | `https://images.pexels.com/photos/21250288/pexels-photo-21250288.jpeg?cs=srgb&dl=pexels-longphoto-21250288.jpg&fm=jpg` | 4000×2250 theo trang nguồn; original byte size/SHA không lấy được qua Commons API | Không có checksum Commons | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 4 | Hồ Xuân Hương — Lam Tr Th · CC BY-SA 3.0 | [Commons file page](https://commons.wikimedia.org/wiki/File:H%E1%BB%93_Xu%C3%A2n_H%C6%B0%C6%A1ng_-_panoramio.jpg) | `https://upload.wikimedia.org/wikipedia/commons/c/cb/H%E1%BB%93_Xu%C3%A2n_H%C6%A1ng_-_panoramio.jpg` | 5472×3648; 2,940,677 bytes | `dc755b127d8eddde998149bf16193d2aaa90ff40` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 5 | Langbiang — Damian Vo · CC BY-SA 2.0 | [Commons file page](https://commons.wikimedia.org/wiki/File:Langbiang_Mountain_(August_6,_2018)_(30157438818).jpg) | `https://upload.wikimedia.org/wikipedia/commons/5/5a/Langbiang_Mountain_%28August_6%2C_2018%29_%2830157438818%29.jpg` | 4160×3120; 3,957,607 bytes | `849dffe33b39161572c3aa876f3ba3ff41d032f2` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 6 | Cầu Đất — ℍmoong · CC BY 2.0 · phương án 1 | [Commons file page](https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%93i_ch%C3%A8_C%E1%BA%A7u_%C4%90%E1%BA%A5t,_th%C3%A1ng_11_n%C4%83m_2011_-_1.jpg) | `https://upload.wikimedia.org/wikipedia/commons/7/7d/%C4%90%E1%BB%93i_ch%C3%A8_C%E1%BA%A7u_%C4%90%E1%BA%A5t%2C_th%C3%A1ng_11_n%C4%83m_2011_-_1.jpg` | 1818×1196; 659,515 bytes | `d903c4ccaa20367608820f5ad6ef9dc7fa53a4b2` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 7 | Cầu Đất — ℍmoong · CC BY 2.0 · phương án 2 | [Commons file page](https://commons.wikimedia.org/wiki/File:%C4%90%E1%BB%93i_ch%C3%A8_C%E1%BA%A7u_%C4%90%E1%BA%A5t,_th%C3%A1ng_11_n%C4%83m_2011_-_2.jpg) | `https://upload.wikimedia.org/wikipedia/commons/6/61/%C4%90%E1%BB%93i_ch%C3%A8_C%E1%BA%A7u_%C4%90%E1%BA%A5t%2C_th%C3%A1ng_11_n%C4%83m_2011_-_2.jpg` | 1818×1195; 1,426,188 bytes | `803c33f781fb0a56aa232250f80af00989cbee3f` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 8 | Ga Đà Lạt — Lars Curfs · CC BY-SA 3.0 Netherlands | [Commons file page](https://commons.wikimedia.org/wiki/File:Da_Lat_Railway_Station-1.JPG) | `https://upload.wikimedia.org/wikipedia/commons/b/b6/Da_Lat_Railway_Station-1.JPG` | 5184×3456; 5,149,394 bytes | `5ef21b3be771c6f175564f4c50d23c0a8f2cd7ef` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 9 | Ga Đà Lạt — P. Hughes · CC BY 4.0 | [Commons file page](https://commons.wikimedia.org/wiki/File:Da_Lat_-_Train_Station.jpg) | `https://upload.wikimedia.org/wikipedia/commons/8/81/Da_Lat_-_Train_Station.jpg` | 4288×2848; 3,157,263 bytes | `989ec48b05645d67dc11ff0429e847a72b6dc90c` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 10 | Dinh Bảo Đại III — Sandra Cohen-Rose & Colin Rose · CC BY-SA 2.0 · phương án 1 | [Commons file page](https://commons.wikimedia.org/wiki/File:Dinh_Bao_Dai_III_-_23047655302.jpg) | `https://upload.wikimedia.org/wikipedia/commons/e/e1/Dinh_Bao_Dai_III_-_23047655302.jpg` | 3856×2094; 1,688,201 bytes | `b7319f5daf910ddd53e20e238e5e24a0341a4499` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 11 | Dinh Bảo Đại III — Sandra Cohen-Rose & Colin Rose · CC BY-SA 2.0 · phương án 2 | [Commons file page](https://commons.wikimedia.org/wiki/File:Dinh_Bao_Dai_III_-_22643830927.jpg) | `https://upload.wikimedia.org/wikipedia/commons/6/63/Dinh_Bao_Dai_III_-_22643830927.jpg` | 4032×3024; 4,649,134 bytes | `c521e12b71caeea2b09f7229557f4f669b0d9513` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |
| 12 | Thiền viện Trúc Lâm — Diane Selwyn · PD-self/public domain | [Commons file page](https://commons.wikimedia.org/wiki/File:Truc_Lam_Zen_Monastery_14.jpg) | `https://upload.wikimedia.org/wikipedia/commons/3/36/Truc_Lam_Zen_Monastery_14.jpg` | 3000×2197; 2,982,184 bytes | `741ab8eef76e27e55c208b5d8b2817d4b8b1129e` | **Tải thất bại** — GnuTLS TLS connection non-properly terminated |

### Kiểm tra hình ảnh / chất lượng

Không có original binary để mở; do vậy chưa thể xác nhận bằng mắt nội dung, chất lượng, bố cục hoặc phù hợp hiển thị của bất kỳ original nào. Trang Commons mô tả Thác Datanla là Datanla Waterfall và trang P. Hughes xác định Train Station, Da Lat; đây chỉ là metadata/caption, không thay cho kiểm tra ảnh thực tế. Các preview/search cũ không được nâng thành original và không có contact sheet mới.

## Các phương thức còn lại / giới hạn cụ thể

- `curl` TLS lỗi; đã chuyển sang `wget` cho toàn bộ 12 URL, không chỉ lặp lại curl. Tất cả cùng lỗi TLS.
- Python `requests` không có sẵn; `urllib` được thử nhưng gặp TLS EOF. Không cài thêm package vì chưa có dấu hiệu package manager có thể bypass lỗi TLS tới host ảnh.
- `fetch_page` đọc Commons page/API qua proxy, nhưng không trả file image binary: Direct upload/Pexels image trả HTTP 500. Special:Redirect cũng trả HTTP 500.
- Không có trình duyệt tương tác/download trong bộ công cụ phiên này.
- Đã thử tải file độc lập nhỏ trên `raw.githubusercontent.com` bằng wget và urllib; TLS cũng đóng kết nối. Cùng file đọc được qua `fetch_page`, xác nhận sự khác nhau giữa truy cập nội dung trang qua proxy và binary download từ shell.

## Crazy House và các giới hạn phạm vi

- Crazy House tiếp tục **HOLD**, không tải và không tích hợp. CC BY 1.0 của ảnh chụp và quyền tác phẩm kiến trúc là hai vấn đề riêng.
- 7 ảnh hero/background dùng chung trong inventory 34 file vẫn là một phạm vi kiểm tra nguồn riêng, chưa được xử lý ở đây.
- Không chỉnh website, không tích hợp ảnh, không sửa 34 asset, metadata, credit hoặc texture; không xóa asset; không push/cập nhật main.
- Không tạo contact sheet toàn placeholder. Không có contact sheet original mới vì chưa có binary thành công.

## Bàn giao

- Báo cáo này là bản cập nhật kết quả kiểm tra mạng, thay thế số liệu “11 phương án” cũ: sau khi bổ sung Datanla thalling55, tổng số là **12 phương án**.
- Original tải thành công trong lần audit 12 nguồn: **0/12**. Original có SHA-256 local: **0/12**. Ảnh original đã kiểm tra trực quan: **0/12**.
- Bổ sung sau audit: Langbiang Tilamdong là phương án mới thứ 13 trong toàn bộ tập nguồn đã tra; trạng thái binary **chưa thử** (không nằm trong 12 URL đã wget trước đó). Commons page/API cho metadata 3456×2592, 4,557,542 bytes và SHA-1 `89db5221036f8e2c19f3521687fa3805c5a26abe`; chưa có local SHA-256.
- Kể từ chỉ dẫn dừng thử tải, không chạy lại curl/wget/urllib. Bàn giao shortlist và script verify ở `HUONG-DAN-TAI-ANH-GOC.md` và `kiem-tra-anh-goc.py`.
