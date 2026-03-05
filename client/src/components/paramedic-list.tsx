import { MapPin, Battery } from "lucide-react";
import type { Paramedic } from "@/lib/dashboard-data";
import { getVitalClass, getSpO2Class, getTempClass } from "@/lib/dashboard-data";

interface ParamedicListProps {
  paramedics: Paramedic[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ParamedicList({ paramedics, selectedId, onSelect }: ParamedicListProps) {
  const onlineCount = paramedics.length;

  return (
    <aside className="bg-cmd-surface border-r border-cmd-border flex flex-col overflow-hidden w-[280px] flex-shrink-0" data-testid="sidebar-left">
      <div className="px-4 py-3 border-b border-cmd-border flex items-center justify-between flex-shrink-0">
        <span className="font-display font-bold text-xs tracking-[2px] uppercase text-cmd-text-dim" data-testid="text-panel-title">
          Field Personnel
        </span>
        <span className="font-mono text-[11px] text-cmd-blue" data-testid="text-online-count">
          {onlineCount} ONLINE
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin" data-testid="paramedic-list">
        {paramedics.map((p) => (
          <div
            key={p.id}
            onClick={() => onSelect(p.id)}
            data-testid={`card-paramedic-${p.id}`}
            className={`relative bg-cmd-surface2 border border-cmd-border rounded p-2.5 px-3 mb-1.5 cursor-pointer transition-all overflow-hidden ${
              p.id === selectedId ? "bg-cmd-surface3 border-cmd-blue" : "hover:bg-cmd-surface3 hover:border-cmd-border2"
            }`}
          >
            <div
              className={`absolute left-0 top-0 bottom-0 w-[3px] ${
                p.status === "critical" ? "bg-cmd-red" : p.status === "warning" ? "bg-cmd-amber" : "bg-cmd-green"
              }`}
            />

            <div className="flex items-center justify-between mb-1.5">
              <div>
                <div className="font-display font-bold text-sm text-cmd-text-bright tracking-[0.5px]" data-testid={`text-name-${p.id}`}>
                  {p.name}
                </div>
                <div className="font-mono text-[10px] text-cmd-text-dim">
                  {p.id} · {p.zone}
                </div>
              </div>
              <StatusBadge status={p.status} />
            </div>

            <div className="grid grid-cols-3 gap-1 mt-1">
              <MiniVital label="HR" value={`${p.hr}`} className={getVitalClass(p.hr, 100, 130)} />
              <MiniVital label="SpO2" value={`${p.spo2}%`} className={getSpO2Class(p.spo2)} />
              <MiniVital label="Temp" value={`${p.temp}\u00B0`} className={getTempClass(p.temp)} />
            </div>

            <div className="font-mono text-[9px] text-cmd-text-dim mt-1.5 flex items-center gap-1">
              <MapPin className="w-2.5 h-2.5" />
              {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
              <span className="ml-1 inline-flex items-center gap-0.5">
                <Battery className="w-2.5 h-2.5" />
                {p.battery}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}

function StatusBadge({ status }: { status: string }) {
  const classes = {
    ok: "bg-[rgba(0,214,122,0.1)] text-cmd-green border-cmd-green-dim",
    warning: "bg-[rgba(245,166,35,0.1)] text-cmd-amber border-cmd-amber-dim",
    critical: "bg-[rgba(232,0,26,0.1)] text-cmd-red border-cmd-red-dim animate-alert-pulse",
  };

  return (
    <span
      className={`font-mono text-[9px] tracking-[1px] px-1.5 py-0.5 rounded-sm uppercase border ${classes[status as keyof typeof classes] || classes.ok}`}
      data-testid={`badge-status-${status}`}
    >
      {status.toUpperCase()}
    </span>
  );
}

function MiniVital({ label, value, className }: { label: string; value: string; className: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-[8px] text-cmd-text-dim tracking-[0.5px]">{label}</span>
      <span className={`font-mono text-xs font-bold ${className || "text-cmd-text"}`}>{value}</span>
    </div>
  );
}
