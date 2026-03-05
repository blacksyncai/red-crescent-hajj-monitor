import { useState } from "react";
import { AlertTriangle, CircleAlert, Battery, Radio } from "lucide-react";
import type { Alert } from "@/lib/dashboard-data";

interface AlertPanelProps {
  alerts: Alert[];
  onSelectParamedic: (id: string) => void;
}

export function AlertPanel({ alerts, onSelectParamedic }: AlertPanelProps) {
  const [acked, setAcked] = useState<Set<number>>(new Set());

  const activeCount = alerts.filter((_, i) => !acked.has(i)).length;

  const handleAck = (idx: number) => {
    setAcked((prev) => new Set(prev).add(idx));
  };

  return (
    <div className="border-b border-cmd-border flex flex-col max-h-[280px]" data-testid="alert-section">
      <div className="px-4 py-3 border-b border-cmd-border flex items-center justify-between flex-shrink-0">
        <span className="font-display font-bold text-xs tracking-[2px] uppercase text-cmd-text-dim flex items-center gap-1.5">
          <AlertTriangle className="w-3 h-3 text-cmd-amber" />
          Alert Panel
        </span>
        <span className="font-mono text-[11px] text-cmd-red" data-testid="text-alert-count">
          {activeCount} ACTIVE
        </span>
      </div>

      <div className="overflow-y-auto flex-1 p-2 scrollbar-thin" data-testid="alert-list">
        {alerts.map((a, i) => (
          <div
            key={i}
            data-testid={`alert-item-${i}`}
            className={`bg-cmd-surface2 border rounded p-2 px-2.5 mb-1.5 flex items-start gap-2 transition-opacity ${
              acked.has(i) ? "opacity-40" : ""
            } ${
              a.type === "critical"
                ? "border-cmd-red-dim bg-[rgba(232,0,26,0.05)]"
                : "border-cmd-amber-dim bg-[rgba(245,166,35,0.05)]"
            }`}
          >
            <div className="text-sm flex-shrink-0 mt-0.5">
              {a.type === "critical" ? (
                <CircleAlert className="w-3.5 h-3.5 text-cmd-red" />
              ) : (
                <AlertTriangle className="w-3.5 h-3.5 text-cmd-amber" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-display font-bold text-xs text-cmd-text-bright tracking-[0.5px]" data-testid={`text-alert-title-${i}`}>
                {a.title}
              </div>
              <div className="text-[11px] text-cmd-text-dim mt-0.5 leading-snug" data-testid={`text-alert-desc-${i}`}>
                {a.desc}
              </div>
              <div className="font-mono text-[9px] text-cmd-text-dim mt-1">{a.time}</div>
              <div className="flex gap-1 mt-1.5">
                <button
                  onClick={() => onSelectParamedic(a.paramedicId)}
                  data-testid={`button-dispatch-${i}`}
                  className="font-mono text-[9px] px-2 py-1 rounded-sm cursor-pointer uppercase tracking-[0.5px] border transition-all bg-[rgba(232,0,26,0.15)] border-cmd-red-dim text-cmd-red hover-elevate"
                >
                  Dispatch
                </button>
                <button
                  onClick={() => handleAck(i)}
                  data-testid={`button-ack-${i}`}
                  className={`font-mono text-[9px] px-2 py-1 rounded-sm cursor-pointer uppercase tracking-[0.5px] border transition-all ${
                    acked.has(i)
                      ? "bg-transparent border-cmd-border text-cmd-text-dim"
                      : "bg-[rgba(0,148,255,0.1)] border-cmd-blue-dim text-cmd-blue hover-elevate"
                  }`}
                >
                  {acked.has(i) ? "ACKED" : "Acknowledge"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
