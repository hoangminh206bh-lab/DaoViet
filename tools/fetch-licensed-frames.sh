#!/usr/bin/env bash
# Tải đoạn ngắn của các video CC BY và trích khung hình tĩnh để đối chiếu.
# Chạy trên GitHub Actions (runner có Internet); kết quả đưa ra thư mục out/.
set -uo pipefail
out=${1:-out}
mkdir -p "$out"
exec > >(tee -a "$out/run.log") 2>&1

echo "== yt-dlp $(yt-dlp --version 2>&1 | head -1)"
ffmpeg -version 2>&1 | head -1

grab() {
  local name=$1 url=$2 start=$3 end=$4 seek=$5
  echo "== $name  $url  [$start → $end]"
  rm -f "/tmp/${name}".*
  if ! yt-dlp --no-warnings --no-playlist --retries 3 \
      -f "bv*[height<=2160]+ba/b[height<=2160]/bv*+ba/b" \
      --download-sections "*${start}-${end}" --force-keyframes-at-cuts \
      -o "/tmp/${name}.%(ext)s" "$url"; then
    echo "!! yt-dlp thất bại cho $name (mã $?)"
    yt-dlp --no-playlist -F "$url" 2>&1 | tail -25
    return 0
  fi
  local file
  file=$(ls /tmp/"${name}".* 2>/dev/null | head -1 || true)
  [ -n "$file" ] || { echo "!! không có tệp cho $name"; return 0; }
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$file" > "$out/${name}-source.txt" 2>/dev/null
  echo "   nguồn: $file $(cat "$out/${name}-source.txt" 2>/dev/null)"
  for offset in -4 0 4; do
    local t=$((seek + offset))
    ffmpeg -v error -y -ss "$t" -i "$file" -frames:v 1 -q:v 1 "$out/${name}-${t}.png"
  done
  rm -f "$file"
}

# Aqua Adventure — Đông Tà, CC BY 4.0 (theo hồ sơ Dot).
grab aqua-main  "https://www.youtube.com/watch?v=0Q6w6V1DTuo" 00:54:50 00:55:35 20
grab aqua-front "https://www.youtube.com/watch?v=9O4oc5HyUls" 00:09:30 00:10:15 20
grab aqua-river "https://www.youtube.com/watch?v=9O4oc5HyUls" 00:29:50 00:30:35 20

# Chợ Xóm Lưới — Phan Giap 2019, CC BY (theo hồ sơ Dot).
grab xomluoi-a "https://www.youtube.com/watch?v=PSYwIjt6yFg" 00:01:00 00:01:45 20
grab xomluoi-b "https://www.youtube.com/watch?v=PSYwIjt6yFg" 00:04:00 00:04:45 20

ls -l "$out"
