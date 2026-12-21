"""Truy vấn Commons (geosearch + tìm theo tên) và Openverse cho Long Đỉnh, Xóm Lưới."""
import json, sys, urllib.parse, urllib.request

out = sys.argv[1] if len(sys.argv) > 1 else "out"
UA = {"User-Agent": "DaoViet-asset-check/1.0 (contact: repo owner)"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


queries = {
    "longdinh_geo": "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=11.8644829%7C108.5669851&gsradius=2000&gslimit=50&gsnamespace=6",
    "longdinh_search": "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=30&srsearch=" + urllib.parse.quote("Long Đỉnh trà"),
    "longdinh_search2": "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=30&srsearch=" + urllib.parse.quote("Bao tang tra Da Lat"),
    "xomluoi_geo": "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=10.3414775%7C107.0760829&gsradius=400&gslimit=50&gsnamespace=6",
    "xomluoi_search": "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=30&srsearch=" + urllib.parse.quote("Xóm Lưới"),
    "aqua_geo": "https://commons.wikimedia.org/w/api.php?action=query&format=json&list=geosearch&gscoord=10.3801639%7C107.1356945&gsradius=1500&gslimit=50&gsnamespace=6",
}
result = {}
for name, url in queries.items():
    try:
        data = get(url)
        result[name] = data.get("query", {})
        print("==", name, "→", len(result[name].get("geosearch", result[name].get("search", []))), "kết quả")
    except Exception as exc:  # noqa: BLE001
        print("!!", name, exc)

for name, q in {
    "openverse_longdinh": "Long Dinh tea museum",
    "openverse_xomluoi": "Xom Luoi market Vung Tau",
}.items():
    try:
        url = "https://api.openverse.org/v1/images/?page_size=20&license=cc0,by,by-sa&q=" + urllib.parse.quote(q)
        data = get(url)
        result[name] = data.get("results", [])
        print("==", name, "→", len(result[name]), "kết quả")
    except Exception as exc:  # noqa: BLE001
        print("!!", name, exc)

with open(out + "/commons-openverse.json", "w", encoding="utf-8") as fh:
    json.dump(result, fh, ensure_ascii=False, indent=1)
print("đã ghi", out + "/commons-openverse.json")
