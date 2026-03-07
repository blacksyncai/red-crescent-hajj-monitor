import { MapPin, Battery, ChevronRight } from "lucide-react";
import type { Personnel } from "@shared/schema";
import { getVitalClass, getSpO2Class, getTempClass } from "@/lib/dashboard-data";

interface ParamedicListProps {
  personnel: Personnel[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onDoubleClick?: (id: number) => void;
  total: number;
  isLoading: boolean;
}

export function ParamedicList({ personnel, selectedId, onSelect, onDoubleClick, total, isLoading }: ParamedicListProps) {
  return (
    <aside className="bg-h-surface border-r border-h-border flex flex-col overflow-hidden w-[280px] flex-shrink-0" data-testid="sidebar-left">
      <div className="px-4 py-3 border-b border-h-border flex items-center justify-between flex-shrink-0">
        <span className="font-display font-bold text-xs tracking-[2px] uppercase text-h-text-dim" data-testid="text-panel-title">
          Personnel
        </span>
        <span className="font-mono text-[11px] text-h-teal" data-testid="text-total-count">
          {total} TOTAL
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin" data-testid="paramedic-list">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-h-surface2 border border-h-border rounded-md p-3 animate-pulse">
                <div className="h-3.5 bg-h-surface3 rounded w-3/4 mb-2" />
                <div className="h-2.5 bg-h-surface3 rounded w-1/2 mb-3" />
                <div className="grid grid-cols-3 gap-2">
                  <div className="h-6 bg-h-surface3 rounded" />
                  <div className="h-6 bg-h-surface3 rounded" />
                  <div className="h-6 bg-h-surface3 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : personnel.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <p className="font-mono text-xs text-h-text-dim">No personnel found</p>
          </div>
        ) : (
          personnel.map((p) => (
            <div
              key={p.id}
              onClick={() => onSelect(p.id)}
              onDoubleClick={() => onDoubleClick?.(p.id)}
              data-testid={`card-paramedic-${p.id}`}
              className={`relative bg-h-surface2 border rounded-md p-2.5 px-3 mb-1.5 cursor-pointer transition-all ${
                p.id === selectedId
                  ? "bg-h-surface3 border-h-teal/50"
                  : "border-h-border hover-elevate"
              }`}
            >
              <div
                className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-l-md ${
                  p.status === "critical" ? "bg-h-rose" : p.status === "warning" ? "bg-h-amber" : "bg-h-emerald"
                }`}
              />

              <div className="flex items-center justify-between mb-1.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-bold text-sm text-h-text-bright tracking-[0.5px] truncate" data-testid={`text-name-${p.id}`}>
                      {p.name}
                    </span>
                    {p.role !== "pilgrim" && <RoleBadge role={p.role} />}
                  </div>
                  <div className="font-mono text-[10px] text-h-text-dim">
                    {p.externalId} · {p.zone}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <StatusBadge status={p.status} />
                  <ChevronRight className="w-3 h-3 text-h-text-dim" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1 mt-1">
                <MiniVital label="HR" value={`${p.hr}`} className={getVitalClass(p.hr, 100, 130)} />
                <MiniVital label="SpO2" value={`${p.spo2}%`} className={getSpO2Class(p.spo2)} />
                <MiniVital label="Temp" value={`${p.temp}\u00B0`} className={getTempClass(p.temp)} />
              </div>

              <div className="font-mono text-[9px] text-h-text-dim mt-1.5 flex items-center gap-1">
                <MapPin className="w-2.5 h-2.5 flex-shrink-0" />
                <span className="truncate">{p.lat?.toFixed(3)}, {p.lng?.toFixed(3)}</span>
                <span className="ml-auto inline-flex items-center gap-0.5 flex-shrink-0">
                  <Battery className="w-2.5 h-2.5" />
                  {p.battery}%
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

function StatusBadge({ status }: { status: string }) {
  const classes: Record<string, string> = {
    ok: "bg-h-emerald/10 text-h-emerald border-h-emerald-dim",
    warning: "bg-h-amber/10 text-h-amber border-h-amber-dim",
    critical: "bg-h-rose/10 text-h-rose border-h-rose-dim animate-alert-glow",
  };

  return (
    <span
      className={`font-mono text-[8px] tracking-[1px] px-1.5 py-0.5 rounded-sm uppercase border ${classes[status] || classes.ok}`}
      data-testid={`badge-status-${status}`}
    >
      {status === "ok" ? "OK" : status.toUpperCase()}
    </span>
  );
}

const ROLE_BADGE_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  paramedic: { bg: "bg-red-50", text: "text-red-600", label: "EMT" },
  doctor: { bg: "bg-blue-50", text: "text-blue-600", label: "DR" },
  nurse: { bg: "bg-purple-50", text: "text-purple-600", label: "RN" },
};

function RoleBadge({ role }: { role: string }) {
  const style = ROLE_BADGE_STYLES[role];
  if (!style) return null;
  return (
    <span className={`font-mono text-[7px] tracking-[0.5px] px-1 py-0.5 rounded uppercase ${style.bg} ${style.text} font-bold flex-shrink-0`}>
      {style.label}
    </span>
  );
}

function MiniVital({ label, value, className }: { label: string; value: string; className: string }) {
  return (
    <div className="flex flex-col">
      <span className="font-mono text-[8px] text-h-text-dim tracking-[0.5px]">{label}</span>
      <span className={`font-mono text-xs font-bold ${className || "text-h-text"}`}>{value}</span>
    </div>
  );
}
