import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { MapSpec } from "@cognition/domain/agent-artifacts";

const OSM = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

// Mapa leaflet directo (circleMarker, sin PNGs → CSP-safe). Client-only (cargado por lazy desde AgentMapView).
export function AgentMapInner({ spec }: { spec: MapSpec }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const p0 = spec.points[0];
    if (!ref.current || !p0) return;
    const map = L.map(ref.current).setView([p0.lat, p0.lng], 9);
    L.tileLayer(OSM, { attribution: "© OpenStreetMap", maxZoom: 19 }).addTo(map);
    spec.points.forEach((p) => L.circleMarker([p.lat, p.lng], { radius: 8, color: "royalblue", fillColor: "royalblue", fillOpacity: 0.9, weight: 2 }).addTo(map).bindTooltip(p.label ?? ""));
    if (spec.points.length > 1) map.fitBounds(L.latLngBounds(spec.points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [30, 30] });
    return () => { map.remove(); };
  }, [spec]);
  return <div ref={ref} className="h-80 w-full rounded-lg border border-border" />;
}
