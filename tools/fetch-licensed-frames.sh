#!/usr/bin/env bash
# Trích khung hình tĩnh từ video CC BY. Thử thêm client tv_simply/web_creator/android
# cùng JS runtime (deno) vì YouTube chặn IP runner ở các client mặc định.
set -uo pipefail
out=${1:-out}
mkdir -p "$out"
exec > >(tee -a "$out/run.log") 2>&1

export PATH="$HOME/.deno/bin:$PATH"
if ! command -v deno >/dev/null 2>&1; then
  curl -fsSL https://deno.land/install.sh | sh -s -- -y >/dev/null 2>&1 || echo "!! không cài được deno"
fi
echo "== deno: $(command -v deno || echo none) · yt-dlp $(yt-dlp --version | head -1)"

CLIENT=""
probe() {
  local url=$1
  for c in tv_simply web_creator android ios tv mweb web; do
    echo "-- client $c"
    rm -f /tmp/probe.*
    yt-dlp --no-warnings --no-playlist --retries 1 \
      --extractor-args "youtube:player_client=$c" \
      -f "b[height<=720]/bv*[height<=720]" \
      --download-sections "*00:00:05-00:00:12" \
      -o "/tmp/probe.%(ext)s" "$url" 2>&1 | tail -3
    if ls /tmp/probe.* >/dev/null 2>&1; then
      echo "== client hoạt động: $c"
      CLIENT=$c
      return 0
    fi
  done
  return 1
}

grab() {
  local name=$1 url=$2 label=$3
  echo "== $name  $url  @ $label"
  [ -n "$CLIENT" ] || return 0
  rm -f "/tmp/${name}".*
  if ! yt-dlp --no-warnings --no-playlist --retries 3 \
      --extractor-args "youtube:player_client=$CLIENT" \
      -f "bv*[height<=1080]+ba/b[height<=1080]/bv*+ba/b" \
      -o "/tmp/${name}.%(ext)s" "$url"; then
    echo "!! yt-dlp thất bại cho $name"
    return 0
  fi
  local file
  file=$(ls /tmp/"${name}".* 2>/dev/null | head -1 || true)
  [ -n "$file" ] || { echo "!! không có tệp cho $name"; return 0; }
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "$file" > "$out/${name}-source.txt" 2>/dev/null
  echo "   nguồn $(cat "$out/${name}-source.txt")"
  ffmpeg -v error -y -ss "$label" -i "$file" -frames:v 1 -q:v 1 "$out/${name}.png"
  ffmpeg -v error -y -ss "$label" -i "$file" -frames:v 1 -pix_fmt yuvj420p "$out/${name}.jpg"
  rm -f "$file"
  echo "   OK $(ls -l "$out/${name}.png" | awk '{print $5}') B"
}

if probe "https://www.youtube.com/watch?v=PSYwIjt6yFg"; then
  grab xomluoi-a "https://www.youtube.com/watch?v=PSYwIjt6yFg" "00:01:20"
  grab xomluoi-b "https://www.youtube.com/watch?v=PSYwIjt6yFg" "00:04:20"
  grab aqua-main  "https://www.youtube.com/watch?v=0Q6w6V1DTuo" "00:55:10"
  grab aqua-front "https://www.youtube.com/watch?v=9O4oc5HyUls" "00:09:50"
  grab aqua-river "https://www.youtube.com/watch?v=9O4oc5HyUls" "00:30:10"
else
  echo "!! tất cả client đều bị chặn"
fi

ls -l "$out"
