"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PLACES, REGIONS, regionById, placeById, placeImage, type Place } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { crowKm, fmtKm } from "@/lib/geo";
import { Chip, FavButton, TripButton, Pic } from "@/components/ui";

export function MapCanvas({ places, selected, onSelect, height = 420, route, user, fit = true }: { places: Place[]; selected?: string | null; onSelect?: (id: string) => void; height?: number | string; route?: Place[]; user?: [number, number] | null; fit?: boolean }) {
  const el = useRef<HTMLDivElement>(null); const ref = useRef<{ L: typeof import("leaflet"); map: import("leaflet").Map; group: import("leaflet").LayerGroup; markers: Record<string, import("leaflet").Marker> } | null>(null);
  const [fail, setFail] = useState(false); const { t } = useI18n(); const router = useRouter();
  const sel = useRef(onSelect); sel.current = onSelect;
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const L = (await import("leaflet")).default; await import("leaflet.markercluster");
        if (dead || !el.current) return;
        const map = L.map(el.current, { scrollWheelZoom: false, zoomControl: true }).setView([16, 106.5], 5);
        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap contributors" }).addTo(map);
        const group = (L as unknown as { markerClusterGroup: () => import("leaflet").LayerGroup }).markerClusterGroup(); map.addLayer(group);
        ref.current = { L, map, group, markers: {} };
        map.on("click", () => map.scrollWheelZoom.enable());
        setTimeout(() => map.invalidateSize(), 200);
        draw();
      } catch { setFail(true); }
    })();
    return () => { dead = true; ref.current?.map.remove(); ref.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function draw() {
    const r = ref.current; if (!r) return; const { L, map, group } = r; group.clearLayers(); r.markers = {};
    const pts: [number, number][] = [];
    for (const p of places) {
      if (!p.c) continue; pts.push(p.c);
      const m = L.marker(p.c, { title: p.n, alt: p.n, icon: L.divIcon({ className: "dv-pin" + (p.id === selected ? " sel" : ""), html: "<i></i>", iconSize: [22, 22], iconAnchor: [11, 11] }) });
      const box = document.createElement("div"); box.className = "mpop";
      const b = document.createElement("b"); b.textContent = p.n; const s = document.createElement("small"); s.textContent = regionById[p.r].n;
      const a = document.createElement("a"); a.textContent = t("Xem chi tiết"); a.href = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/dia-danh/${p.id}/`; a.onclick = (e) => { e.preventDefault(); router.push(`/dia-danh/${p.id}`); };
      box.append(b, s, a); m.bindPopup(box); m.on("click", () => sel.current?.(p.id)); group.addLayer(m); r.markers[p.id] = m;
    }
    if (route && route.filter((x) => x.c).length > 1) L.polyline(route.filter((x) => x.c).map((x) => x.c!), { color: "#9c6b22", weight: 3, dashArray: "6 6" }).addTo(map);
    if (user) L.circleMarker(user, { radius: 7, color: "#1f3a2c", fillOpacity: 0.9 }).addTo(map);
    if (fit && pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.15), { maxZoom: 12 });
  }
  useEffect(draw, [places, route, user]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const r = ref.current; if (!r || !selected) return; const m = r.markers[selected]; const p = placeById[selected]; if (m && p?.c) { r.map.setView(p.c, Math.max(r.map.getZoom(), 11)); (r.group as unknown as { zoomToShowLayer?: (m: unknown, cb: () => void) => void }).zoomToShowLayer?.(m, () => m.openPopup()); } }, [selected]);
  if (fail) return <div className="map-fail" style={{ height }}><p>{t("Không tải được bản đồ (có thể đang ngoại tuyến). Danh sách địa danh bên cạnh vẫn dùng được bình thường.")}</p></div>;
  return <div ref={el} className="map" style={{ height }} role="application" aria-label={t("Bản đồ địa danh")} />;
}

/** Bản đồ nhúng chỉ tải khi cuộn tới. */
export function LazyMap(props: Parameters<typeof MapCanvas>[0]) {
  const [show, setShow] = useState(false); const h = useRef<HTMLDivElement>(null);
  useEffect(() => { const o = new IntersectionObserver((e) => { if (e[0].isIntersecting) { setShow(true); o.disconnect(); } }, { rootMargin: "200px" }); if (h.current) o.observe(h.current); return () => o.disconnect(); }, []);
  return <div ref={h} style={{ minHeight: props.height as number }}>{show && <MapCanvas {...props} />}</div>;
}

export default function MapPage() {
  const { t, rn, tx } = useI18n(); const sp = useSearchParams();
  const [reg, setReg] = useState<string>(sp.get("r") || ""); const [sel, setSel] = useState<string | null>(sp.get("p"));
  const [user, setUser] = useState<[number, number] | null>(null); const [geoMsg, setGeoMsg] = useState("");
  const list = PLACES.filter((p) => !reg || p.r === reg);
  const withC = list.filter((p) => p.c); const noC = list.length - withC.length;
  const sp0 = sel ? placeById[sel] : null;
  const near = user ? PLACES.filter((p) => p.c).map((p) => ({ p, km: crowKm(user, p.c!) })).sort((a, b) => a.km - b.km).slice(0, 5) : sp0?.c ? PLACES.filter((p) => p.c && p.id !== sp0.id).map((p) => ({ p, km: crowKm(sp0.c!, p.c!) })).sort((a, b) => a.km - b.km).slice(0, 5) : [];
  const locate = () => { if (!navigator.geolocation) { setGeoMsg(t("Trình duyệt không hỗ trợ định vị.")); return; } setGeoMsg(t("Đang xác định vị trí…")); navigator.geolocation.getCurrentPosition((g) => { setUser([g.coords.latitude, g.coords.longitude]); setGeoMsg(""); }, () => setGeoMsg(t("Không lấy được vị trí. Bạn có thể bỏ qua và chọn một địa danh làm điểm gốc.")), { timeout: 10000 }); };
  return (
    <div className="wrap sec">
      <header className="sec-head"><div><span className="kicker">{t("Bản đồ")}</span><h1 style={{ fontSize: "2rem" }}>{t("Bản đồ địa danh")}</h1><p>{t("{a} địa danh có tọa độ đã đối chiếu nguồn; {b} địa danh chưa có tọa độ nên không được đặt ghim.", { a: withC.length, b: noC })}</p></div></header>
      <div className="chips" style={{ marginBottom: 14 }}><Chip on={!reg} onClick={() => setReg("")}>{t("Tất cả vùng")}</Chip>{REGIONS.map((r) => <Chip key={r.id} on={reg === r.id} onClick={() => setReg(r.id)}>{rn(r)}</Chip>)}</div>
      <div className="mapgrid">
        <MapCanvas places={withC} selected={sel} onSelect={setSel} height="min(68vh, 620px)" user={user} />
        <aside className="mapside">
          <button className="btn ghost sm" onClick={locate}>{t("Gần tôi")}</button>{geoMsg && <p className="muted" style={{ fontSize: ".85rem" }}>{geoMsg}</p>}
          {sp0 && <div className="mapsel"><Pic src={placeImage(sp0).src} alt={tx(placeImage(sp0).alt)} /><h3>{sp0.n}</h3><p className="muted">{rn(regionById[sp0.r])}</p><div className="row"><FavButton id={sp0.id} /><TripButton id={sp0.id} /><Link className="btn sm" href={`/dia-danh/${sp0.id}`}>{t("Xem chi tiết")}</Link></div></div>}
          {near.length > 0 && <div><h4>{user ? t("Gần vị trí của bạn") : t("Gần địa danh đã chọn")}</h4><ul className="nearlist">{near.map((x) => <li key={x.p.id}><button onClick={() => setSel(x.p.id)}>{x.p.n}<small>{fmtKm(x.km)} {t("đường chim bay")}</small></button></li>)}</ul><p className="muted" style={{ fontSize: ".78rem" }}>{t("Khoảng cách là đường chim bay, không phải quãng đường đi thực tế.")}</p></div>}
          {!sp0 && !near.length && <p className="muted">{t("Chọn một ghim trên bản đồ để xem nhanh, thêm vào yêu thích hoặc chuyến đi.")}</p>}
        </aside>
      </div>
    </div>
  );
}
