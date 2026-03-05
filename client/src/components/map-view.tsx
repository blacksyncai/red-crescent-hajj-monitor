import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Personnel } from "@shared/schema";
import { Hexagon } from "lucide-react";

interface MapViewProps {
  personnel: Personnel[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  stats: { ok: number; warning: number; critical: number; active: number };
}

function MapMarkers({ personnel, selectedId, onSelect }: { personnel: Personnel[]; selectedId: number | null; onSelect: (id: number) => void }) {
  const map = useMap();
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    personnel.forEach((p) => {
      if (!p.lat || !p.lng) return;
      const colorClass = p.status === "critical" ? "marker-red" : p.status === "warning" ? "marker-amber" : "marker-green";
      const isSelected = p.id === selectedId;
      const shortId = p.externalId?.replace("HC-", "") || "";

      const icon = L.divIcon({
        className: "custom-marker-container",
        html: `<div class="custom-marker ${colorClass} ${isSelected ? "marker-selected" : ""}">${shortId}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker([p.lat, p.lng], { icon })
        .addTo(map)
        .on("click", () => onSelect(p.id));

      marker.bindTooltip(
        `<div style="font-family:'Share Tech Mono',monospace;font-size:11px;letter-spacing:0.5px">
          <strong>${p.name}</strong><br/>
          ${p.externalId} · ${p.zone || ""}<br/>
          HR: ${p.hr} · SpO2: ${p.spo2}%
        </div>`,
        { className: "cmd-tooltip", direction: "top", offset: [0, -18] }
      );

      markersRef.current.push(marker);
    });

    return () => { markersRef.current.forEach((m) => m.remove()); };
  }, [personnel, selectedId, map, onSelect]);

  return null;
}

function FlyToSelected({ personnel, selectedId }: { personnel: Personnel[]; selectedId: number | null }) {
  const map = useMap();
  useEffect(() => {
    if (!selectedId) return;
    const p = personnel.find((x) => x.id === selectedId);
    if (p?.lat && p?.lng) {
      map.flyTo([p.lat, p.lng], 13, { duration: 0.8 });
    }
  }, [selectedId, personnel, map]);
  return null;
}

export function MapView({ personnel, selectedId, onSelect, stats }: MapViewProps) {
  const [activeControl, setActiveControl] = useState("Live Track");
  const controls = ["Live Track", "Heatmap", "Zones", "Satellite"];

  return (
    <div className="flex flex-col overflow-hidden relative flex-1" data-testid="map-panel">
      <div className="flex items-center justify-between px-4 py-2 bg-h-surface border-b border-h-border flex-shrink-0 z-10">
        <div className="flex gap-5" data-testid="map-stats">
          <StatBadge value={stats.ok} label="Normal" color="text-h-emerald" />
          <StatBadge value={stats.warning} label="Warning" color="text-h-amber" />
          <StatBadge value={stats.critical} label="Critical" color="text-h-rose" />
          <StatBadge value={stats.active} label="Active" color="text-h-teal" />
        </div>
        <div className="flex gap-1.5" data-testid="map-controls">
          {controls.map((c) => (
            <button
              key={c}
              onClick={() => setActiveControl(c)}
              data-testid={`button-map-${c.toLowerCase().replace(/\s/g, "-")}`}
              className={`font-mono text-[10px] tracking-[1px] px-2.5 py-1.5 rounded-md cursor-pointer uppercase transition-all border ${
                activeControl === c
                  ? "bg-h-teal/10 text-h-teal-bright border-h-teal-dim"
                  : "bg-h-surface2 text-h-text-dim border-h-border hover-elevate"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative">
        <MapContainer
          center={[24.71, 46.68]}
          zoom={11}
          className="h-full w-full"
          zoomControl={false}
          attributionControl={false}
          style={{ background: "#0a0e14" }}
        >
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          <MapMarkers personnel={personnel} selectedId={selectedId} onSelect={onSelect} />
          <FlyToSelected personnel={personnel} selectedId={selectedId} />
        </MapContainer>

        <div className="absolute bottom-5 left-5 bg-[rgba(12,17,24,0.92)] border border-h-border2 rounded-lg p-3 px-4 z-[500] min-w-[220px] max-w-[300px] backdrop-blur-lg" data-testid="ai-overlay">
          <div className="font-mono text-[9px] tracking-[2px] text-h-teal uppercase mb-2 flex items-center gap-1.5">
            <Hexagon className="w-3 h-3" />
            Health Insight
          </div>
          <div className="font-sans text-[11px] text-h-text leading-relaxed border-l-2 border-h-teal pl-2" data-testid="text-ai-insight">
            Monitoring {stats.active} active individuals across {personnel.length > 0 ? new Set(personnel.map(p => p.zone)).size : 0} zones.
            {stats.critical > 0 && ` ${stats.critical} critical case${stats.critical > 1 ? "s" : ""} requiring immediate attention.`}
            {stats.warning > 0 && ` ${stats.warning} elevated vitals under observation.`}
            {stats.critical === 0 && stats.warning === 0 && " All vitals within normal ranges."}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBadge({ value, label, color }: { value: number; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`font-mono text-lg font-bold leading-none ${color}`} data-testid={`text-stat-${label.toLowerCase()}`}>
        {value}
      </span>
      <span className="font-display text-[10px] tracking-[1.5px] uppercase text-h-text-dim mt-0.5">
        {label}
      </span>
    </div>
  );
}
