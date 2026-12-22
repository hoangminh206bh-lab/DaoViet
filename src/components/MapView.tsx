"use client";
import { useEffect, useRef, useState } from "react";
import type * as LType from "leaflet";
import { BASE, regionById, type IPlace } from "@/lib/data";
import { useI18n } from "@/lib/i18n";
import { toggleFav, toggleSel, toast } from "@/lib/store";

export interface MapProps { places: IPlace[]; height?: number; center?: [number, number]; zoom?: number; focusId?: string | null; onSelect?: (id: string) => void; route?: [number, number][] | null; user?: [number, number] | null }

export default function MapView({ places, height = 420, center = [16.2, 106.2], zoom = 5, focusId, onSelect, route, user }: MapProps) {
  const { t, pName, rName } = useI18n();
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerRef = useRef<LType.LayerGroup | null>(null);
  const markers = useRef<Map<string, LType.Layer>>(new Map());
  const LRef = useRef<typeof LType | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const withC = places.filter((p) => p.lat !== null);

  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const L = (await import("leaflet")).default as typeof LType;
        await import("leaflet.markercluster");
        if (dead || !el.current || mapRef.current) return;
        LRef.current = L;
        const map = L.map(el.current, { scrollWheelZoom: true }).setView(center, zoom);
        const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© OpenStreetMap" });
        let failed = 0;
        tiles.on("tileerror", () => { failed++; if (failed === 4) setErr(t("map.tiles.err")); });
        tiles.addTo(map);
        mapRef.current = map;
        setReady(true);
      } catch { setErr(t("map.err")); }
    })();
    return () => { dead = true; mapRef.current?.remove(); mapRef.current = null; setReady(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const L = LRef.current, map = mapRef.current;
    if (!ready || !L || !map) return;
    layerRef.current?.remove();
    markers.current.clear();
    const cl = (L as unknown as { markerClusterGroup: (o?: object) => LType.LayerGroup }).markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 45 });
    for (const p of withC) {
      const m = L.circleMarker([p.lat!, p.lng!], { radius: 9, color: "#fff", weight: 2, fillColor: regionById(p.r)?.theme[1] ?? "#b8862f", fillOpacity: 1 });
      const box = document.createElement("div");
      box.style.minWidth = "190px";
      const h = document.createElement("strong"); h.textContent = pName(p); box.appendChild(h);
      const s = document.createElement("div"); s.style.cssText = "font-size:.8rem;color:#555;margin:2px 0 8px"; s.textContent = rName(regionById(p.r)!); box.appendChild(s);
      const row = document.createElement("div"); row.style.cssText = "display:flex;gap:6px;flex-wrap:wrap";
      const a = document.createElement("a"); a.href = `${BASE}/dia-danh/${p.id}${process.env.NEXT_PUBLIC_BASE_PATH ? "/" : ""}`; a.textContent = t("detail.view"); a.style.cssText = "font-weight:600;margin-right:6px;padding:6px 0;display:inline-block"; row.appendChild(a);
      const f = document.createElement("button"); f.type = "button"; f.textContent = "♥"; f.title = t("fav.add"); f.style.cssText = "min-width:40px;min-height:36px"; f.onclick = () => toast(toggleFav(p.id) ? t("toast.fav.add") : t("toast.fav.remove")); row.appendChild(f);
      const c = document.createElement("button"); c.type = "button"; c.textContent = "+ " + t("sel.add.short"); c.style.cssText = "min-height:36px;padding:0 8px"; c.onclick = () => toast(toggleSel(p.id) ? t("toast.sel.add", { n: "" }).replace(/\(\s*\)/, "") : t("toast.sel.remove", { n: "" })); row.appendChild(c);
      box.appendChild(row);
      m.bindPopup(box);
      m.on("click", () => onSelect?.(p.id));
      markers.current.set(p.id, m);
      cl.addLayer(m);
    }
    cl.addTo(map);
    layerRef.current = cl;
    if (withC.length && !focusId) {
      const b = L.latLngBounds(withC.map((p) => [p.lat!, p.lng!] as [number, number]));
      map.fitBounds(b.pad(0.15), { maxZoom: 13, animate: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, places, t]);

  useEffect(() => {
    const L = LRef.current, map = mapRef.current;
    if (!ready || !L || !map || !focusId) return;
    const p = withC.find((x) => x.id === focusId);
    if (!p) return;
    map.setView([p.lat!, p.lng!], Math.max(map.getZoom(), 13), { animate: true });
    const m = markers.current.get(focusId) as LType.CircleMarker | undefined;
    const cl = layerRef.current as unknown as { zoomToShowLayer?: (l: LType.Layer, cb: () => void) => void } | null;
    if (m && cl?.zoomToShowLayer) cl.zoomToShowLayer(m, () => m.openPopup()); else m?.openPopup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusId, ready]);

  const routeLayer = useRef<LType.Polyline | null>(null);
  const userLayer = useRef<LType.CircleMarker | null>(null);
  useEffect(() => {
    const L = LRef.current, map = mapRef.current;
    if (!ready || !L || !map) return;
    routeLayer.current?.remove(); routeLayer.current = null;
    if (route && route.length > 1) { routeLayer.current = L.polyline(route, { color: "#23402e", weight: 4, dashArray: "6 8" }).addTo(map); map.fitBounds(routeLayer.current.getBounds().pad(0.2)); }
    userLayer.current?.remove(); userLayer.current = null;
    if (user) userLayer.current = L.circleMarker(user, { radius: 8, color: "#fff", weight: 3, fillColor: "#2563eb", fillOpacity: 1 }).addTo(map);
  }, [route, user, ready]);

  return (
    <div style={{ position: "relative", height }}>
      <div ref={el} className="mapbox" style={{ height }} role="application" aria-label={t("nav.map")} />
      {err ? <p className="warn small" style={{ position: "absolute", left: 8, right: 8, bottom: 8, zIndex: 500 }}>{err}</p> : null}
      {places.length > withC.length ? <p className="small" style={{ position: "absolute", left: 8, top: 8, zIndex: 500, background: "rgba(251,248,241,.94)", padding: "4px 10px", borderRadius: 8 }}>{t("map.nocoords", { n: places.length - withC.length })}</p> : null}
    </div>
  );
}
