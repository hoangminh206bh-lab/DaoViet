#!/usr/bin/env bash
# Trích khung hình tĩnh từ các video CC BY đã được hồ sơ Dot duyệt.
# YouTube chặn IP của runner; thử API công khai (cobalt) và Invidious không dùng ?fields.
set -uo pipefail
out=${1:-out}
mkdir -p "$out"
exec > >(tee -a "$out/run.log") 2>&1

COBALT=(https://cobalt-api.kwiatekmiki.com https://cobalt-backend.canine.tools https://api.cobalt.best https://cap.3kh0.net https://cobalt.255x.ru)
INVIDIOUS=(https://yewtu.be https://inv.nadeko.net https://invidious.f5.si https://iv.melmac.space)
UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"

url_from_cobalt() { # $1 = video id
  local id=$1 base resp url
  for base in "${COBALT[@]}"; do
    resp=$(curl -sS --max-time 30 -A "$UA" -H 'Accept: application/json' -H 'Content-Type: application/json' \
      -X POST "$base/" -d "{\"url\":\"https://www.youtube.com/watch?v=$id\",\"videoQuality\":\"720\",\"downloadMode\":\"auto\"}" 2>/dev/null)
    url=$(printf '%s' "$resp" | python3 -c '
import json,sys
try: d=json.load(sys.stdin)
except Exception: sys.exit(0)
print(d.get("url") or "")
' 2>/dev/null)
    echo "   cobalt $base → ${url:0:60}"
    if [ -n "${url:-}" ]; then echo "$url"; return 0; fi
  done
  return 1
}

url_from_invidious() { # $1 = video id
  local id=$1 base body url
  for base in "${INVIDIOUS[@]}"; do
    body=$(curl -sS --max-time 25 -A "$UA" "$base/api/v1/videos/$id" 2>/dev/null)
    [ -n "$body" ] || { echo "   inv $base → không có dữ liệu" >&2; continue; }
    url=$(printf '%s' "$body" | python3 -c '
import json,sys
try: d=json.load(sys.stdin)
except Exception: sys.exit(0)
fs=d.get("formatStreams") or []
for s in sorted(fs,key=lambda s: 0 if "1080" in (s.get("qualityLabel") or "") else 1):
    u=s.get("url") or ""
    if u.startswith("http"): print(u); break
' 2>/dev/null)
    echo "   inv $base → ${url:0:60}" >&2
    if [ -n "${url:-}" ]; then echo "$url"; return 0; fi
  done
  return 1
}

grab() { # name videoId seconds label
  local name=$1 id=$2 seek=$3 label=$4
  echo "== $name  $id  @ $label"
  local url
  url=$(url_from_cobalt "$id")
  if [ -z "${url:-}" ]; then url=$(url_from_invidious "$id"); fi
  if [ -z "${url:-}" ]; then echo "!! không lấy được luồng cho $name"; return 0; fi
  printf '%s\n' "$url" | head -c 160 > "$out/${name}-stream.txt"; echo "..." >> "$out/${name}-stream.txt"
  if ! ffmpeg -v error -y -ss "$label" -i "$url" -frames:v 1 -q:v 1 "$out/${name}.png"; then
    echo "!! ffmpeg lỗi cho $name"
    return 0
  fi
  ffprobe -v error -show_entries stream=width,height -of csv=p=0 "$out/${name}.png" > "$out/${name}-size.txt" 2>/dev/null
  echo "   OK $(cat "$out/${name}-size.txt" 2>/dev/null)"
}

grab aqua-main  0Q6w6V1DTuo 3310 "00:55:10"
grab aqua-front 9O4oc5HyUls 590  "00:09:50"
grab aqua-river 9O4oc5HyUls 1810 "00:30:10"
grab xomluoi-a PSYwIjt6yFg 80  "00:01:20"
grab xomluoi-b PSYwIjt6yFg 260 "00:04:20"

ls -l "$out"
