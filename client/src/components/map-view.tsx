import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Personnel } from "@shared/schema";
import { Hexagon } from "lucide-react";
import { AdvancedMap, type MapCircle } from "@/components/ui/interactive-map";

interface MapViewProps {
  personnel: Personnel[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  stats: { ok: number; warning: number; critical: number; active: number };
}

function FlyToSelected({ personnel, selectedId }: { personnel: Personnel[]; selectedId: number | null }) {
  const map = useMap();
  const prevIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (selectedId && selectedId !== prevIdRef.current) {
      prevIdRef.current = selectedId;
      const p = personnel.find((x) => x.id === selectedId);
      if (p?.lat && p?.lng) {
        map.flyTo([p.lat, p.lng], 13, { duration: 0.8 });
      }
    }
  }, [selectedId, personnel, map]);

  return null;
}

function createStatusIcon(p: Personnel, isSelected: boolean) {
  const colorClass = p.status === "critical" ? "marker-red" : p.status === "warning" ? "marker-amber" : "marker-green";
  const shortId = p.externalId?.replace("HC-", "") || "";

  return L.divIcon({
    className: "custom-marker-container",
    html: `<div class="custom-marker ${colorClass} ${isSelected ? "marker-selected" : ""}">${shortId}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export function MapView({ personnel, selectedId, onSelect, stats }: MapViewProps) {
  const [activeControl, setActiveControl] = useState("Live Track");
  const [showZones, setShowZones] = useState(false);
  const [useSatellite, setUseSatellite] = useState(false);
  const controls = ["Live Track", "Heatmap", "Zones", "Satellite"];

  const markers = useMemo(() => {
    return personnel
      .filter((p) => p.lat && p.lng)
      .map((p) => ({
        id: p.id,
        position: [p.lat!, p.lng!] as [number, number],
        icon: createStatusIcon(p, p.id === selectedId),
        popup: {
          title: `${p.name} (${p.externalId})`,
          content: `Zone: ${p.zone || "N/A"} · HR: ${p.hr} BPM · SpO2: ${p.spo2}% · Status: ${p.status.toUpperCase()}`,
        },
      }));
  }, [personnel, selectedId]);

  const zoneCircles: MapCircle[] = useMemo(() => {
    if (!showZones) return [];
    const zoneMap = new Map<string, { lats: number[]; lngs: number[]; critical: number; warning: number; total: number }>();
    for (const p of personnel) {
      if (!p.zone || !p.lat || !p.lng) continue;
      if (!zoneMap.has(p.zone)) zoneMap.set(p.zone, { lats: [], lngs: [], critical: 0, warning: 0, total: 0 });
      const z = zoneMap.get(p.zone)!;
      z.lats.push(p.lat);
      z.lngs.push(p.lng);
      z.total++;
      if (p.status === "critical") z.critical++;
      if (p.status === "warning") z.warning++;
    }

    return Array.from(zoneMap.entries()).map(([zone, data]) => {
      const centerLat = data.lats.reduce((a, b) => a + b, 0) / data.lats.length;
      const centerLng = data.lngs.reduce((a, b) => a + b, 0) / data.lngs.length;
      let color = "#10b981";
      if (data.critical > 0) color = "#f43f5e";
      else if (data.warning > 0) color = "#f59e0b";

      return {
        id: zone,
        center: [centerLat, centerLng] as [number, number],
        radius: 1200,
        style: { color, weight: 1, fillOpacity: 0.08, dashArray: "6 3" },
        popup: `${zone}: ${data.total} personnel (${data.critical} critical, ${data.warning} warning)`,
      };
    });
  }, [personnel, showZones]);

  const handleControlClick = useCallback((c: string) => {
    setActiveControl(c);
    if (c === "Zones") setShowZones((v) => !v);
    if (c === "Satellite") setUseSatellite((v) => !v);
  }, []);

  const handleMarkerClick = useCallback((marker: any) => {
    onSelect(marker.id as number);
  }, [onSelect]);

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
          {controls.map((c) => {
            const isActive =
              c === "Zones" ? showZones :
              c === "Satellite" ? useSatellite :
              activeControl === c;
            return (
              <button
                key={c}
                onClick={() => handleControlClick(c)}
                data-testid={`button-map-${c.toLowerCase().replace(/\s/g, "-")}`}
                className={`font-mono text-[10px] tracking-[1px] px-2.5 py-1.5 rounded-md cursor-pointer uppercase transition-all border ${
                  isActive
                    ? "bg-h-teal/10 text-h-teal-bright border-h-teal-dim"
                    : "bg-h-surface2 text-h-text-dim border-h-border hover-elevate"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 relative">
        <AdvancedMap
          center={[24.71, 46.68]}
          zoom={11}
          markers={markers}
          circles={zoneCircles}
          onMarkerClick={handleMarkerClick}
          enableClustering={true}
          enableSearch={true}
          enableControls={true}
          mapLayers={{ dark: !useSatellite, satellite: useSatellite }}
          style={{ height: '100%', width: '100%' }}
        >
          <FlyToSelected personnel={personnel} selectedId={selectedId} />
        </AdvancedMap>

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
