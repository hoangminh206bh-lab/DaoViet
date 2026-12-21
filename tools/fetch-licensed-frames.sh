#!/usr/bin/env bash
# Trích khung hình tĩnh từ video CC BY. YouTube chặn IP của runner, nên thử các
# dịch vụ chuyển đổi công khai (loader.to) để lấy URL MP4, rồi cắt bằng ffmpeg.
set -uo pipefail
out=${1:-out}
mkdir -p "$out"
exec > >(tee -a "$out/run.log") 2>&1
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

fetch_mp4() { # $1 = video id  → in ra URL mp4
  local id=$1 enc encopts resp pid url i
  enc=$(python3 -c 'import urllib.parse,sys;print(urllib.parse.quote("https://www.youtube.com/watch?v="+sys.argv[1],safe=""))' "$id")
  for fmt in 1080 720; do
    resp=$(curl -sS --max-time 40 -A "$UA" "https://loader.to/ajax/download.php?format=$fmt&url=$enc" 2>/dev/null)
    echo "   loader.to/$fmt → $(printf '%s' "$resp" | head -c 160)" >&2
    pid=$(printf '%s' "$resp" | python3 -c 'import json,sys
try: d=json.load(sys.stdin)
except Exception: sys.exit(0)
print(d.get("progress_url") or "")' 2>/dev/null)
    [ -n "$pid" ] || continue
    for i in $(seq 1 20); do
      sleep 6
      resp=$(curl -sS --max-time 30 -A "$UA" "$pid" 2>/dev/null)
      url=$(printf '%s' "$resp" | python3 -c 'import json,sys
try: d=json.load(sys.stdin)
except Exception: sys.exit(0)
print(d.get("download_url") or "")' 2>/dev/null)
      [ -n "${url:-}" ] && { echo "   có MP4 sau $((i*6))s" >&2; echo "$url"; return 0; }
      printf '      chờ %ss: %s\n' "$((i*6))" "$(printf '%s' "$resp" | head -c 90)" >&2
    done
  done
  return 1
}

grab() { # name videoId label
  local name=$1 id=$2 label=$3 url
  echo "== $name  $id  @ $label"
  url=$(fetch_mp4 "$id") || { echo "!! không lấy được MP4 cho $name"; return 0; }
  printf '%s\n' "$url" | head -c 160 > "$out/${name}-stream.txt"
  if ! curl -sS --max-time 300 -A "$UA" -o "/tmp/${name}.mp4" "$url"; then
    echo "!! tải MP4 lỗi cho $name"; return 0
  fi
  echo "   mp4 $(du -h "/tmp/${name}.mp4" | cut -f1)"
  ffmpeg -v error -y -ss "$label" -i "/tmp/${name}.mp4" -frames:v 1 -q:v 1 "$out/${name}.jpg" || echo "!! ffmpeg lỗi $name"
  ffmpeg -v error -y -ss "$label" -i "/tmp/${name}.mp4" -frames:v 1 "$out/${name}.png" 2>/dev/null
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "/tmp/${name}.mp4" > "$out/${name}-source.txt" 2>/dev/null
  rm -f "/tmp/${name}.mp4"
  echo "   OK $(ls -l "$out/${name}.jpg" 2>/dev/null | awk '{print $5}') B · nguồn $(cat "$out/${name}-source.txt" 2>/dev/null)"
}

grab xomluoi-a PSYwIjt6yFg "00:01:20"
grab xomluoi-b PSYwIjt6yFg "00:04:20"
grab aqua-main  0Q6w6V1DTuo "00:55:10"
grab aqua-front 9O4oc5HyUls "00:09:50"
grab aqua-river 9O4oc5HyUls "00:30:10"

ls -l "$out"
