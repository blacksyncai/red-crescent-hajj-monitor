import { AlertTriangle, CircleAlert, Bell, Check } from "lucide-react";
import type { Alert } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface AlertPanelProps {
  alerts: Alert[];
  isLoading: boolean;
}

export function AlertPanel({ alerts, isLoading }: AlertPanelProps) {
  const activeCount = alerts.filter((a) => !a.acknowledged).length;

  const ackMutation = useMutation({
    mutationFn: (id: number) => apiRequest("PATCH", `/api/alerts/${id}/acknowledge`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
    },
  });

  return (
    <div className="border-b border-h-border flex flex-col max-h-[300px]" data-testid="alert-section">
      <div className="px-4 py-3 border-b border-h-border flex items-center justify-between flex-shrink-0">
        <span className="font-display font-bold text-xs tracking-[2px] uppercase text-h-text-dim flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5 text-h-amber" />
          Alerts
        </span>
        <span className={`font-mono text-[11px] ${activeCount > 0 ? "text-h-rose" : "text-h-emerald"}`} data-testid="text-alert-count">
          {activeCount > 0 ? `${activeCount} ACTIVE` : "ALL CLEAR"}
        </span>
      </div>

      <div className="overflow-y-auto flex-1 p-2 scrollbar-thin" data-testid="alert-list">
        {isLoading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-h-surface2 border border-h-border rounded-md p-3 animate-pulse">
                <div className="h-3 bg-h-surface3 rounded w-3/4 mb-2" />
                <div className="h-2.5 bg-h-surface3 rounded w-full" />
              </div>
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <Check className="w-6 h-6 text-h-emerald" />
            <p className="font-mono text-xs text-h-text-dim">No active alerts</p>
          </div>
        ) : (
          alerts.map((a) => (
            <div
              key={a.id}
              data-testid={`alert-item-${a.id}`}
              className={`bg-h-surface2 border rounded-md p-2.5 px-3 mb-1.5 flex items-start gap-2 transition-opacity ${
                a.acknowledged ? "opacity-40" : ""
              } ${
                a.type === "critical"
                  ? "border-h-rose-dim/50 bg-h-rose/5"
                  : "border-h-amber-dim/50 bg-h-amber/5"
              }`}
            >
              <div className="text-sm flex-shrink-0 mt-0.5">
                {a.type === "critical" ? (
                  <CircleAlert className="w-3.5 h-3.5 text-h-rose" />
                ) : (
                  <AlertTriangle className="w-3.5 h-3.5 text-h-amber" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-display font-bold text-xs text-h-text-bright tracking-[0.5px] truncate" data-testid={`text-alert-title-${a.id}`}>
                  {a.title}
                </div>
                <div className="text-[11px] text-h-text-dim mt-0.5 leading-snug line-clamp-2">
                  {a.description}
                </div>
                <div className="font-mono text-[9px] text-h-text-dim mt-1">
                  {a.createdAt ? new Date(a.createdAt).toLocaleTimeString("en-GB", { hour12: false }) : ""}
                </div>
                {!a.acknowledged && (
                  <button
                    onClick={() => ackMutation.mutate(a.id)}
                    disabled={ackMutation.isPending}
                    data-testid={`button-ack-${a.id}`}
                    className="font-mono text-[9px] px-2 py-1 rounded-sm cursor-pointer uppercase tracking-[0.5px] border transition-all bg-h-teal/10 border-h-teal-dim text-h-teal mt-1.5 hover-elevate"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
