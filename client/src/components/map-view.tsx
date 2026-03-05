import { useMemo, useState, useCallback, useRef, useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Personnel } from "@shared/schema";
import { Hexagon } from "lucide-react";
import { AdvancedMap, type MapCircle } from "@/components/ui/interactive-map";
import { useToast } from "@/hooks/use-toast";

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

function buildActionTerminalPopup(p: Personnel): string {
  const statusColor = p.status === "critical" ? "#f43f5e" : p.status === "warning" ? "#f59e0b" : "#10b981";
  const statusLabel = p.status.toUpperCase();
  const riskLevel = p.riskScore >= 70 ? "HIGH" : p.riskScore >= 40 ? "MODERATE" : "LOW";
  const riskColor = p.riskScore >= 70 ? "#f43f5e" : p.riskScore >= 40 ? "#f59e0b" : "#10b981";

  const actions = [
    { id: "dispatch-paramedic", label: "Dispatch Nearest Paramedic", icon: "+", color: "#f43f5e", desc: "Alert and route closest available unit" },
    { id: "send-aed", label: "Send Automated AED Drone", icon: "^", color: "#f59e0b", desc: "Deploy defibrillator drone to location" },
    { id: "emergency-contact", label: "Notify Emergency Contact", icon: "!", color: "#a855f7", desc: "Send automated alert to next of kin" },
    { id: "request-evac", label: "Request Medical Evacuation", icon: "#", color: "#ef4444", desc: "Initiate ground/air medical transport" },
    { id: "share-vitals", label: "Share Live Vitals with Doctor", icon: ">", color: "#0ea5e9", desc: "Stream real-time data to physician" },
    { id: "increase-monitoring", label: "Increase Monitoring Frequency", icon: "~", color: "#14b8a6", desc: "Boost sensor polling to every 5 sec" },
    { id: "wellness-check", label: "Send Wellness Check", icon: "?", color: "#06b6d4", desc: "Trigger device vibration and response prompt" },
    { id: "flag-review", label: "Flag for Priority Review", icon: "*", color: "#f59e0b", desc: "Escalate to supervising physician" },
    { id: "lock-zone", label: "Activate Zone Lockdown", icon: "X", color: "#ef4444", desc: "Restrict zone access and alert security" },
    { id: "gps-track", label: "Enable Live GPS Tracking", icon: "@", color: "#10b981", desc: "Activate real-time location streaming" },
  ];

  const actionButtonsHtml = actions.map(a =>
    `<button
      class="action-terminal-btn"
      data-action="${a.id}"
      data-person-id="${p.id}"
      data-person-name="${p.name}"
      style="display:flex;align-items:flex-start;gap:8px;width:100%;padding:7px 10px;border:1px solid #1c2a3a;border-radius:6px;cursor:pointer;background:rgba(17,24,32,0.6);color:#c8d8e8;font-family:'Share Tech Mono',monospace;font-size:10px;text-align:left;transition:all 0.15s;line-height:1.3;"
      onmouseover="this.style.background='rgba(${a.color === '#f43f5e' ? '244,63,94' : a.color === '#f59e0b' ? '245,158,11' : a.color === '#a855f7' ? '168,85,247' : a.color === '#ef4444' ? '239,68,68' : a.color === '#0ea5e9' ? '14,165,233' : a.color === '#14b8a6' ? '20,184,166' : a.color === '#06b6d4' ? '6,182,212' : '16,185,129'},0.12)';this.style.borderColor='${a.color}40'"
      onmouseout="this.style.background='rgba(17,24,32,0.6)';this.style.borderColor='#1c2a3a'"
    >
      <span style="color:${a.color};font-weight:700;font-size:12px;min-width:14px;text-align:center;line-height:1.2;">${a.icon}</span>
      <span style="flex:1;">
        <span style="color:#e8f4ff;font-size:10px;letter-spacing:0.5px;display:block;">${a.label}</span>
        <span style="color:#5a7a9a;font-size:9px;display:block;margin-top:1px;">${a.desc}</span>
      </span>
    </button>`
  ).join("");

  return `
    <div style="font-family:'Share Tech Mono',monospace;min-width:310px;max-width:370px;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;padding-bottom:8px;border-bottom:1px solid #1c2a3a;">
        <div>
          <div style="font-size:13px;font-weight:700;color:#e8f4ff;letter-spacing:0.5px;">${p.name}</div>
          <div style="font-size:10px;color:#5a7a9a;margin-top:2px;letter-spacing:1px;">${p.externalId} | ${p.zone || "N/A"} | ${p.age}${p.gender === "M" ? "M" : "F"} | ${p.bloodType}</div>
        </div>
        <div style="padding:3px 8px;border-radius:4px;font-size:9px;font-weight:700;letter-spacing:1px;border:1px solid ${statusColor}40;color:${statusColor};background:${statusColor}15;">${statusLabel}</div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:6px;margin-bottom:10px;">
        <div style="text-align:center;padding:5px 2px;border-radius:5px;background:rgba(17,24,32,0.8);border:1px solid #1c2a3a;">
          <div style="font-size:13px;font-weight:700;color:${p.hr > 120 ? '#f43f5e' : p.hr > 100 ? '#f59e0b' : '#10b981'};">${p.hr}</div>
          <div style="font-size:8px;color:#5a7a9a;letter-spacing:1px;">HR BPM</div>
        </div>
        <div style="text-align:center;padding:5px 2px;border-radius:5px;background:rgba(17,24,32,0.8);border:1px solid #1c2a3a;">
          <div style="font-size:13px;font-weight:700;color:${p.spo2 < 92 ? '#f43f5e' : p.spo2 < 95 ? '#f59e0b' : '#10b981'};">${p.spo2}%</div>
          <div style="font-size:8px;color:#5a7a9a;letter-spacing:1px;">SpO2</div>
        </div>
        <div style="text-align:center;padding:5px 2px;border-radius:5px;background:rgba(17,24,32,0.8);border:1px solid #1c2a3a;">
          <div style="font-size:13px;font-weight:700;color:${p.temp > 38.0 ? '#f43f5e' : p.temp > 37.5 ? '#f59e0b' : '#10b981'};">${p.temp}</div>
          <div style="font-size:8px;color:#5a7a9a;letter-spacing:1px;">TEMP C</div>
        </div>
        <div style="text-align:center;padding:5px 2px;border-radius:5px;background:rgba(17,24,32,0.8);border:1px solid #1c2a3a;">
          <div style="font-size:13px;font-weight:700;color:${riskColor};">${p.riskScore}</div>
          <div style="font-size:8px;color:#5a7a9a;letter-spacing:1px;">RISK</div>
        </div>
      </div>

      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;padding:4px 0;">
        <div style="font-size:9px;color:#5a7a9a;letter-spacing:1px;">BP: <span style="color:#c8d8e8;">${p.bp}</span></div>
        <div style="width:1px;height:10px;background:#1c2a3a;"></div>
        <div style="font-size:9px;color:#5a7a9a;letter-spacing:1px;">STEPS: <span style="color:#c8d8e8;">${(p.steps || 0).toLocaleString()}</span></div>
        <div style="width:1px;height:10px;background:#1c2a3a;"></div>
        <div style="font-size:9px;color:#5a7a9a;letter-spacing:1px;">BAT: <span style="color:${p.battery < 20 ? '#f43f5e' : p.battery < 40 ? '#f59e0b' : '#10b981'};">${p.battery}%</span></div>
        ${p.fallDetected ? '<div style="width:1px;height:10px;background:#1c2a3a;"></div><div style="font-size:9px;color:#f43f5e;font-weight:700;letter-spacing:1px;">FALL DETECTED</div>' : ''}
      </div>

      <div style="border-top:1px solid #1c2a3a;padding-top:8px;margin-top:4px;">
        <div style="font-size:9px;color:#14b8a6;letter-spacing:2px;margin-bottom:6px;font-weight:700;">RESPONSE ACTIONS</div>
        <div style="display:flex;flex-direction:column;gap:4px;max-height:220px;overflow-y:auto;padding-right:4px;">
          ${actionButtonsHtml}
        </div>
      </div>

      <div style="border-top:1px solid #1c2a3a;padding-top:6px;margin-top:8px;display:flex;justify-content:space-between;align-items:center;">
        <div style="font-size:8px;color:#3a5a7a;letter-spacing:1px;">RISK: <span style="color:${riskColor};font-weight:700;">${riskLevel}</span></div>
        <div style="font-size:8px;color:#3a5a7a;letter-spacing:1px;">SHIFT: ${p.shiftHours}h</div>
        <div style="font-size:8px;color:#3a5a7a;letter-spacing:1px;">LAT ${p.lat?.toFixed(4)} LNG ${p.lng?.toFixed(4)}</div>
      </div>
    </div>
  `;
}

function createStatusIcon(p: Personnel, isSelected: boolean) {
  const colorClass = p.status === "critical" ? "marker-red" : p.status === "warning" ? "marker-amber" : "marker-green";
  const shortId = p.externalId?.replace("HC-", "") || "";

  return L.divIcon({
    className: "custom-marker-container",
    html: `<div class="custom-marker ${colorClass} ${isSelected ? "marker-selected" : ""}">${shortId}</div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

export function MapView({ personnel, selectedId, onSelect, stats }: MapViewProps) {
  const [activeControl, setActiveControl] = useState("Live Track");
  const [showZones, setShowZones] = useState(false);
  const [useSatellite, setUseSatellite] = useState(false);
  const controls = ["Live Track", "Heatmap", "Zones", "Satellite"];
  const { toast } = useToast();

  useEffect(() => {
    const actionMessages: Record<string, (name: string) => { title: string; description: string }> = {
      "dispatch-paramedic": (n) => ({ title: "Paramedic Dispatched", description: `Nearest available paramedic unit routed to ${n}'s location. ETA calculating...` }),
      "send-aed": (n) => ({ title: "AED Drone Deployed", description: `Automated External Defibrillator drone launched toward ${n}. Arrival in ~3 min.` }),
      "emergency-contact": (n) => ({ title: "Emergency Contact Notified", description: `Automated alert sent to ${n}'s registered emergency contact via SMS and call.` }),
      "request-evac": (n) => ({ title: "Medical Evacuation Requested", description: `Ground transport team dispatched to ${n}'s coordinates. Command notified.` }),
      "share-vitals": (n) => ({ title: "Live Vitals Streaming", description: `Real-time vitals feed for ${n} now streaming to on-call physician dashboard.` }),
      "increase-monitoring": (n) => ({ title: "Monitoring Frequency Increased", description: `Sensor polling for ${n} boosted to every 5 seconds. Data rate elevated.` }),
      "wellness-check": (n) => ({ title: "Wellness Check Sent", description: `Device vibration triggered for ${n}. Awaiting acknowledgment response...` }),
      "flag-review": (n) => ({ title: "Flagged for Priority Review", description: `${n} escalated to supervising physician queue. Review priority: URGENT.` }),
      "lock-zone": (n) => ({ title: "Zone Lockdown Activated", description: `Restricting access to ${n}'s zone. Security personnel and barriers alerted.` }),
      "gps-track": (n) => ({ title: "Live GPS Tracking Enabled", description: `Real-time location streaming activated for ${n}. Position updating every 2s.` }),
    };

    const handler = (e: Event) => {
      const target = e.target as HTMLElement;
      const btn = target.closest('.action-terminal-btn') as HTMLElement | null;
      if (!btn) return;
      const action = btn.dataset.action;
      const personName = btn.dataset.personName || "Unknown";
      if (action && actionMessages[action]) {
        const msg = actionMessages[action](personName);
        toast({ title: msg.title, description: msg.description });
      }
    };

    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [toast]);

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
          richHtml: buildActionTerminalPopup(p),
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
          center={[21.4225, 39.8262]}
          zoom={13}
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
