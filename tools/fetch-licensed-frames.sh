#!/usr/bin/env bash
# Trích khung hình tĩnh từ các video CC BY đã được hồ sơ Dot duyệt.
# YouTube chặn IP của runner (bot check) nên lấy luồng qua API Invidious/Piped,
# sau đó dùng ffmpeg cắt đúng mốc thời gian.
set -uo pipefail
out=${1:-out}
mkdir -p "$out"
exec > >(tee -a "$out/run.log") 2>&1

INVIDIOUS=(https://yewtu.be https://inv.nadeko.net https://invidious.nerdvpn.de https://iv.melmac.space https://invidious.privacyredirect.com https://invidious.f5.si)
PIPED=(https://pipedapi.kavin.rocks https://pipedapi.adminforge.de https://api.piped.private.coffee)
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

stream_url() { # $1 = video id
  local id=$1 body url
  for base in "${INVIDIOUS[@]}"; do
    body=$(curl -sS --max-time 25 -A "$UA" "$base/api/v1/videos/$id?fields=title,formatStreams" 2>/dev/null)
    [ -n "$body" ] || { echo "   !! $base không trả dữ liệu" >&2; continue; }
    url=$(printf '%s' "$body" | python3 -c '
import json,sys
try: d=json.load(sys.stdin)
except Exception: sys.exit(0)
fs=d.get("formatStreams") or []
def rank(s):
    q=s.get("qualityLabel") or ""
    return 0 if "1080" in q else (1 if "720" in q else 2)
for s in sorted(fs,key=rank):
    u=s.get("url") or ""
    if u.startswith("http"):
        print(u); break
' 2>/dev/null)
    if [ -n "${url:-}" ]; then echo "$base" >&2; echo "$url"; return 0; fi
    echo "   !! $base không có formatStreams" >&2
  done
  for base in "${PIPED[@]}"; do
    body=$(curl -sS --max-time 25 -A "$UA" "$base/streams/$id" 2>/dev/null)
    [ -n "$body" ] || { echo "   !! $base không trả dữ liệu" >&2; continue; }
    url=$(printf '%s' "$body" | python3 -c '
import json,sys
try: d=json.load(sys.stdin)
except Exception: sys.exit(0)
vs=[s for s in (d.get("videoStreams") or []) if s.get("videoOnly") is False]
def rank(s):
    q=str(s.get("quality") or "")
    return 0 if "1080" in q else (1 if "720" in q else 2)
for s in sorted(vs,key=rank):
    u=s.get("url") or ""
    if u.startswith("http"):
        print(u); break
' 2>/dev/null)
    if [ -n "${url:-}" ]; then echo "$base" >&2; echo "$url"; return 0; fi
    echo "   !! $base không có videoStreams" >&2
  done
  return 1
}

grab() { # name videoId startSeek hh:mm:ss
  local name=$1 id=$2 seek=$3 label=$4
  echo "== $name  $id  @ $label"
  local url
  url=$(stream_url "$id") || { echo "!! không lấy được luồng cho $name"; return 0; }
  [ -n "$url" ] || { echo "!! luồng rỗng cho $name"; return 0; }
  printf '%s\n' "$url" | head -c 120 > "$out/${name}-stream.txt"; echo "..." >> "$out/${name}-stream.txt"
  local total=$((seek + 25))
  if ! ffmpeg -v error -y -ss "$label" -i "$url" -t 6 -c:v libwebp -quality 92 -vf "scale=iw:ih" "$out/${name}.webp"; then
    echo "!! ffmpeg lỗi cho $name (mốc $label)"
    ffmpeg -v error -y -ss "$label" -i "$url" -t 3 "$out/${name}-probe.png" 2>&1 | tail -5
    return 0
  fi
  ffmpeg -v error -y -i "$out/${name}.webp" -frames:v 1 -q:v 1 "$out/${name}.png" 2>/dev/null
  ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$out/${name}.webp" > "$out/${name}-size.txt" 2>/dev/null
  echo "   OK $(cat "$out/${name}-size.txt" 2>/dev/null)"
}

# Aqua Adventure — Đông Tà, CC BY 4.0.
grab aqua-main  0Q6w6V1DTuo 3310 "00:55:10"
grab aqua-front 9O4oc5HyUls 590  "00:09:50"
grab aqua-river 9O4oc5HyUls 1810 "00:30:10"
# Chợ Xóm Lưới — Phan Giap, CC BY.
grab xomluoi-a PSYwIjt6yFg 80  "00:01:20"
grab xomluoi-b PSYwIjt6yFg 260 "00:04:20"

ls -l "$out"
