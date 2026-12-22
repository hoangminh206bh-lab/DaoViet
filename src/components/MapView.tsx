"use client";
import { useEffect, useRef } from "react";
import type * as Leaflet from "leaflet";
import { hasCoords } from "@/lib/data";
import { useT } from "@/lib/i18n";
import type { PlaceLite } from "@/lib/types";

type Props = {
  places: PlaceLite[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  landmarkId?: string | null;
  radiusKm?: number | null;
  favIds?: string[];
  center?: [number, number];
  zoom?: number;
  fitKey?: string;
  className?: string;
  label?: string;
};

const CELL = 46; // px: các ghim gần hơn mức này được gom thành cụm, tránh chồng nhau

export default function MapView({ places, selectedId, onSelect, landmarkId, radiusKm, favIds, center = [16, 106], zoom = 6, fitKey, className = "", label }: Props) {
  const { t } = useT();
  const el = useRef<HTMLDivElement>(null);
  const state = useRef<{ L: typeof Leaflet; map: Leaflet.Map; layer: Leaflet.LayerGroup; extra: Leaflet.LayerGroup } | null>(null);
  const latest = useRef({ places, selectedId, onSelect, landmarkId, radiusKm, favIds });
  latest.current = { places, selectedId, onSelect, landmarkId, radiusKm, favIds };
  const draw = useRef<() => void>(() => {});

  useEffect(() => {
    let dead = false;
    let ro: ResizeObserver | null = null;
    (async () => {
      const L = await import("leaflet");
      if (dead || !el.current) return;
      const map = L.map(el.current, { center, zoom, zoomControl: true, scrollWheelZoom: true, worldCopyJump: false, minZoom: 5, maxZoom: 18 });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 19 }).addTo(map);
      const layer = L.layerGroup().addTo(map);
      const extra = L.layerGroup().addTo(map);
      state.current = { L, map, layer, extra };

      draw.current = () => {
        const s = state.current;
        if (!s) return;
        const { places: ps, selectedId: sel, onSelect: pick, landmarkId: lm, radiusKm: rad, favIds: fav } = latest.current;
        s.layer.clearLayers();
        s.extra.clearLayers();
        const pts = ps.filter(hasCoords);
        const cells = new Map<string, PlaceLite[]>();
        for (const p of pts) {
          if (p.id === sel || p.id === lm) continue;
          const c = s.map.latLngToContainerPoint([p.lat as number, p.lng as number]);
          const k = `${Math.round(c.x / CELL)}:${Math.round(c.y / CELL)}`;
          (cells.get(k) ?? cells.set(k, []).get(k)!).push(p);
        }
        const single = (p: PlaceLite) => {
          const isSel = p.id === sel;
          const isLm = p.id === lm;
          const icon = s.L.divIcon({
            className: "",
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            html: `<div class="dv-pin" data-sel="${isSel}" data-lm="${isLm}" data-fav="${!!fav?.includes(p.id)}">${isLm ? "★" : ""}</div>`,
          });
          const m = s.L.marker([p.lat as number, p.lng as number], { icon, title: p.name, keyboard: true, zIndexOffset: isSel || isLm ? 1000 : 0 });
          m.bindTooltip(p.name, { direction: "top", offset: [0, -14], permanent: isSel || isLm, opacity: 0.95 });
          m.on("click", () => pick?.(p.id));
          m.addTo(s.layer);
        };
        for (const group of cells.values()) {
          if (group.length === 1) {
            single(group[0]);
            continue;
          }
          const lat = group.reduce((a, p) => a + (p.lat as number), 0) / group.length;
          const lng = group.reduce((a, p) => a + (p.lng as number), 0) / group.length;
          const m = s.L.marker([lat, lng], {
            icon: s.L.divIcon({ className: "", iconSize: [36, 36], iconAnchor: [18, 18], html: `<div class="dv-cluster">${group.length}</div>` }),
            title: group.map((p) => p.name).join(", "),
          });
          m.on("click", () => {
            const b = s.L.latLngBounds(group.map((p) => [p.lat as number, p.lng as number] as [number, number]));
            const same = b.getSouthWest().equals(b.getNorthEast());
            if (same || s.map.getZoom() >= 16) s.map.setView(b.getCenter(), Math.min(18, s.map.getZoom() + 2));
            else s.map.fitBounds(b, { padding: [60, 60], maxZoom: 17, animate: true });
          });
          m.addTo(s.layer);
        }
        for (const p of pts) if (p.id === sel || p.id === lm) single(p);
        const lmP = pts.find((p) => p.id === lm);
        if (lmP && rad) s.L.circle([lmP.lat as number, lmP.lng as number], { radius: rad * 1000, color: "#a8361f", weight: 1.5, fill: true, fillOpacity: 0.05, dashArray: "5 6" }).addTo(s.extra);
      };

      map.on("zoomend", () => draw.current());
      draw.current();
      ro = new ResizeObserver(() => map.invalidateSize());
      ro.observe(el.current);
      // khung nhìn ban đầu
      const pts = latest.current.places.filter(hasCoords);
      if (pts.length) map.fitBounds(L.latLngBounds(pts.map((p) => [p.lat as number, p.lng as number] as [number, number])), { padding: [40, 40], maxZoom: 13 });
    })();
    return () => {
      dead = true;
      ro?.disconnect();
      state.current?.map.remove();
      state.current = null;
      draw.current = () => {};
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // vẽ lại khi dữ liệu đổi
  useEffect(() => {
    draw.current();
  }, [places, selectedId, landmarkId, radiusKm, favIds]);

  // đổi bộ lọc thì khung nhìn ôm lấy kết quả mới
  useEffect(() => {
    const s = state.current;
    if (!s) return;
    const pts = places.filter(hasCoords);
    if (pts.length) s.map.fitBounds(s.L.latLngBounds(pts.map((p) => [p.lat as number, p.lng as number] as [number, number])), { padding: [40, 40], maxZoom: 13, animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitKey]);

  // chọn địa danh thì đưa vào giữa bản đồ
  useEffect(() => {
    const s = state.current;
    const p = places.find((x) => x.id === selectedId);
    if (s && p && hasCoords(p)) s.map.panTo([p.lat as number, p.lng as number], { animate: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  return <div ref={el} role="region" aria-label={label ?? t("Bản đồ địa danh")} className={`z-0 w-full ${className}`} />;
}
