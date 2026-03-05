import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Paramedic } from "@/lib/dashboard-data";
import { Hexagon } from "lucide-react";

interface MapViewProps {
  paramedics: Paramedic[];
  selectedId: string;
  onSelect: (id: string) => void;
}

function MapMarkers({ paramedics, selectedId, onSelect }: MapViewProps) {
  const map = useMap();
  const markersRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    paramedics.forEach((p) => {
      const colorClass = p.status === "critical" ? "marker-red" : p.status === "warning" ? "marker-amber" : "marker-green";
      const isSelected = p.id === selectedId;

      const icon = L.divIcon({
        className: "custom-marker-container",
        html: `<div class="custom-marker ${colorClass} ${isSelected ? "marker-selected" : ""}">${p.id.replace("P-0", "")}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([p.lat, p.lng], { icon })
        .addTo(map)
        .on("click", () => onSelect(p.id));

      marker.bindTooltip(
        `<div style="font-family:'Share Tech Mono',monospace;font-size:11px;letter-spacing:1px">
          <strong>${p.name}</strong><br/>
          ${p.id} · ${p.zone}<br/>
          HR: ${p.hr} · SpO2: ${p.spo2}%
        </div>`,
        {
          className: "cmd-tooltip",
          direction: "top",
          offset: [0, -20],
        }
      );

      markersRef.current.push(marker);
    });

    return () => {
      markersRef.current.forEach((m) => m.remove());
    };
  }, [paramedics, selectedId, map, onSelect]);

  return null;
}

function FlyToSelected({ paramedics, selectedId }: { paramedics: Paramedic[]; selectedId: string }) {
  const map = useMap();

  useEffect(() => {
    const p = paramedics.find((x) => x.id === selectedId);
    if (p) {
      map.flyTo([p.lat, p.lng], 14, { duration: 0.8 });
    }
  }, [selectedId, paramedics, map]);

  return null;
}

export function MapView({ paramedics, selectedId, onSelect }: MapViewProps) {
  const [activeControl, setActiveControl] = useState("GPS Track");
  const controls = ["GPS Track", "Heatmap", "Zones", "Satellite"];

  const normalCount = paramedics.filter((p) => p.status === "ok").length;
  const warningCount = paramedics.filter((p) => p.status === "warning").length;
  const criticalCount = paramedics.filter((p) => p.status === "critical").length;

  return (
    <div className="flex flex-col overflow-hidden relative flex-1" data-testid="map-panel">
      <div className="flex items-center justify-between px-4 py-2 bg-cmd-surface border-b border-cmd-border flex-shrink-0 z-10">
        <div className="flex gap-5" data-testid="map-stats">
          <StatBadge value={normalCount} label="Normal" color="text-cmd-green" testId="stat-ok" />
          <StatBadge value={warningCount} label="Warning" color="text-cmd-amber" testId="stat-warn" />
          <StatBadge value={criticalCount} label="Critical" color="text-cmd-red" testId="stat-crit" />
          <StatBadge value={paramedics.length} label="Active" color="text-cmd-blue" testId="stat-active" />
        </div>
        <div className="flex gap-1.5" data-testid="map-controls">
          {controls.map((c) => (
            <button
              key={c}
              onClick={() => setActiveControl(c)}
              data-testid={`button-map-${c.toLowerCase().replace(/\s/g, "-")}`}
              className={`font-mono text-[10px] tracking-[1px] px-2.5 py-1.5 rounded-sm cursor-pointer uppercase transition-all border ${
                activeControl === c
                  ? "bg-cmd-surface3 text-cmd-text-bright border-cmd-border2"
                  : "bg-cmd-surface2 text-cmd-text-dim border-cmd-border hover-elevate"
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
          zoom={12}
          className="h-full w-full"
          zoomControl={false}
          attributionControl={false}
          style={{ background: "#0a0e14" }}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            className="map-tiles-dark"
          />
          <MapMarkers paramedics={paramedics} selectedId={selectedId} onSelect={onSelect} />
          <FlyToSelected paramedics={paramedics} selectedId={selectedId} />
        </MapContainer>

        <div className="absolute bottom-5 left-5 bg-[rgba(13,17,23,0.95)] border border-cmd-border2 rounded p-3 px-4 z-[500] min-w-[220px] backdrop-blur-lg" data-testid="ai-overlay">
          <div className="font-mono text-[9px] tracking-[2px] text-cmd-blue uppercase mb-2 flex items-center gap-1.5">
            <Hexagon className="w-3 h-3" />
            AI Situational Insight
          </div>
          <div className="font-sans text-[11px] text-cmd-text leading-relaxed border-l-2 border-cmd-blue pl-2" data-testid="text-ai-insight">
            Monitoring {paramedics.length} field units. Elevated HR cluster detected in Al-Malaz district — possible heat stress event. Unit P-003 flagged for immediate review.
          </div>
        </div>
      </div>
    </div>
  );
}

function StatBadge({ value, label, color, testId }: { value: number; label: string; color: string; testId: string }) {
  return (
    <div className="flex flex-col items-center">
      <span className={`font-mono text-lg font-bold leading-none ${color}`} data-testid={`text-${testId}`}>
        {value}
      </span>
      <span className="font-display text-[10px] tracking-[1.5px] uppercase text-cmd-text-dim mt-0.5">
        {label}
      </span>
    </div>
  );
}
