import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useT } from "@/lib/i18n";

export interface MapPoint { id: string; lat: number; lng: number; label: string; color: string; active?: boolean }

export default function LeafletMap({ points, onSelect, className = "", fitKey = "", zoom, interactive = true }: {
  points: MapPoint[]; onSelect?: (id: string) => void; className?: string; fitKey?: string; zoom?: number; interactive?: boolean;
}) {
  const t = useT();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const lastFit = useRef<string | null>(null);
  const cb = useRef(onSelect);
  cb.current = onSelect;
  const [tileFail, setTileFail] = useState(false);

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: interactive, dragging: interactive, scrollWheelZoom: false, touchZoom: interactive, doubleClickZoom: interactive, boxZoom: false, keyboard: interactive, attributionControl: true }).setView([16.2, 106.2], 5);
    let ok = 0, bad = 0;
    const tl = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>' });
    tl.on("tileload", () => { ok++; setTileFail(false); });
    tl.on("tileerror", () => { bad++; if (bad >= 3 && ok === 0) setTileFail(true); });
    tl.addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; };
  }, [interactive]);

  useEffect(() => {
    const m = map.current, g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    points.forEach((p) => {
      const c = L.circleMarker([p.lat, p.lng], { radius: p.active ? 10 : 6, color: "#fff", weight: p.active ? 3 : 1.5, fillColor: p.active ? "#a8412a" : p.color, fillOpacity: 1 });
      c.bindTooltip(p.label, { direction: "top", offset: [0, -6] });
      c.on("click", () => cb.current?.(p.id));
      c.addTo(g);
    });
    if (points.length && lastFit.current !== fitKey) {
      lastFit.current = fitKey;
      if (points.length === 1) m.setView([points[0].lat, points[0].lng], zoom ?? 12);
      else m.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [40, 40], maxZoom: 11 });
    }
  }, [points, fitKey, zoom]);

  return (
    <div className={`relative ${className}`}>
      <div ref={el} className="absolute inset-0" role="application" aria-label={t("map.aria")} />
      {tileFail && <p className="absolute inset-x-3 bottom-8 z-[500] rounded bg-amber-100 px-3 py-2 text-xs text-amber-950" role="alert">{t("map.tilefail")}</p>}
    </div>
  );
}
