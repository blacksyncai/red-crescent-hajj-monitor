import { useMemo } from "react";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { Heart, Wind, Thermometer, Droplets, Footprints, BatteryMedium, AlertTriangle, Hexagon, User } from "lucide-react";
import type { Personnel } from "@shared/schema";
import {
  getVitalClass,
  getSpO2Class,
  getTempClass,
  getBatteryClass,
  getRiskColor,
  getAiInsight,
  generateHrData,
} from "@/lib/dashboard-data";
import { NearestResponders } from "@/components/nearest-responders";

interface DetailPanelProps {
  person: Personnel | null;
  isLoading: boolean;
}

export function DetailPanel({ person, isLoading }: DetailPanelProps) {
  if (isLoading) {
    return (
      <div className="flex-1 p-3 animate-pulse space-y-3">
        <div className="h-16 bg-h-surface2 rounded-md" />
        <div className="grid grid-cols-2 gap-2">
          {[...Array(6)].map((_, i) => <div key={i} className="h-20 bg-h-surface2 rounded-md" />)}
        </div>
      </div>
    );
  }

  if (!person) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-3">
        <User className="w-8 h-8 text-h-text-dim/40" />
        <p className="font-mono text-xs text-h-text-dim tracking-[1px] text-center">
          SELECT A PERSON TO VIEW DETAILS
        </p>
      </div>
    );
  }

  const p = person;
  const riskColor = getRiskColor(p.riskScore);
  const chartColor = p.status === "critical" ? "#f43f5e" : p.status === "warning" ? "#f59e0b" : "#10b981";

  const hrData = useMemo(() => {
    return generateHrData(p.hr, p.status).map((val, i) => ({ time: i, hr: val }));
  }, [p.hr, p.status]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin" data-testid="detail-panel">
      <div className="px-4 py-3 border-b border-h-border bg-h-surface2">
        <div className="font-display font-black text-lg text-h-text-bright tracking-[1px] uppercase" data-testid="text-detail-name">
          {p.name}
        </div>
        <div className="flex gap-3 mt-1 flex-wrap">
          <MetaItem label="ID" value={p.externalId} />
          <MetaItem label="Age" value={`${p.age}`} />
          <MetaItem label="Gender" value={p.gender === "M" ? "Male" : "Female"} />
          {p.bloodType && <MetaItem label="Blood" value={p.bloodType} />}
        </div>
        <div className="flex gap-3 mt-1 flex-wrap">
          {p.zone && <MetaItem label="Zone" value={p.zone} />}
          <MetaItem label="Role" value={p.role.charAt(0).toUpperCase() + p.role.slice(1)} />
          <MetaItem label="Duration" value={`${p.shiftHours}h active`} />
        </div>
      </div>

      {p.fallDetected && (
        <div className="bg-h-rose/8 border border-h-rose-dim/40 rounded-md m-2 p-2.5 px-3 flex items-center gap-2" data-testid="fall-alert">
          <AlertTriangle className="w-4 h-4 text-h-rose flex-shrink-0" />
          <div>
            <div className="font-display font-bold text-xs text-h-rose tracking-[1px]">FALL DETECTED</div>
            <div className="text-[10px] text-h-text-dim font-mono">Immediate medical review required</div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 p-3" data-testid="vitals-grid">
        <VitalCard
          icon={<Heart className="w-4 h-4" />}
          label="Heart Rate"
          value={`${p.hr}`}
          unit="BPM"
          trend={p.hr > 130 ? "CRITICAL" : p.hr > 100 ? "HIGH" : "NORMAL"}
          trendDir={p.hr > 100 ? "up" : "stable"}
          statusClass={getVitalClass(p.hr, 100, 130)}
          barColor={p.hr > 130 ? "#f43f5e" : p.hr > 100 ? "#f59e0b" : "#10b981"}
        />
        <VitalCard
          icon={<Wind className="w-4 h-4" />}
          label="SpO2 Oxygen"
          value={`${p.spo2}`}
          unit="% Saturation"
          trend={p.spo2 < 92 ? "CRITICAL" : p.spo2 < 95 ? "LOW" : "NORMAL"}
          trendDir={p.spo2 < 95 ? "down" : "stable"}
          statusClass={getSpO2Class(p.spo2)}
          barColor={p.spo2 < 92 ? "#f43f5e" : p.spo2 < 95 ? "#f59e0b" : "#10b981"}
        />
        <VitalCard
          icon={<Thermometer className="w-4 h-4" />}
          label="Temperature"
          value={`${p.temp}`}
          unit={"\u00B0C Body Temp"}
          trend={p.temp > 38.0 ? "FEVER" : p.temp > 37.5 ? "ELEVATED" : "NORMAL"}
          trendDir={p.temp > 37.5 ? "up" : "stable"}
          statusClass={getTempClass(p.temp)}
          barColor={p.temp > 38.0 ? "#f43f5e" : p.temp > 37.5 ? "#f59e0b" : "#10b981"}
        />
        <VitalCard
          icon={<Droplets className="w-4 h-4" />}
          label="Blood Pressure"
          value={p.bp}
          unit="mmHg sys/dia"
          trend="Monitoring"
          trendDir="stable"
          statusClass=""
          barColor="#10b981"
          smallValue
        />
        <VitalCard
          icon={<Footprints className="w-4 h-4" />}
          label="Steps Today"
          value={p.steps.toLocaleString()}
          unit="Steps counted"
          trend="Activity level"
          trendDir="stable"
          statusClass=""
          barColor="#10b981"
          smallValue
        />
        <VitalCard
          icon={<BatteryMedium className="w-4 h-4" />}
          label="Device Battery"
          value={`${p.battery}`}
          unit="% Remaining"
          trend={p.battery < 25 ? "LOW" : p.battery < 50 ? "MODERATE" : "OK"}
          trendDir={p.battery < 25 ? "down" : "stable"}
          statusClass={getBatteryClass(p.battery)}
          barColor={p.battery < 25 ? "#f43f5e" : p.battery < 50 ? "#f59e0b" : "#10b981"}
        />
      </div>

      <div className="p-3 border-t border-h-border" data-testid="risk-section">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] tracking-[2px] text-h-teal uppercase flex items-center gap-1">
            <Hexagon className="w-3 h-3" />
            Health Risk Score
          </span>
          <span className="font-mono text-[28px] font-bold leading-none" style={{ color: riskColor }} data-testid="text-risk-score">
            {p.riskScore}
            <span className="text-sm text-h-text-dim">/100</span>
          </span>
        </div>
        <div className="h-1.5 bg-h-surface3 rounded-full overflow-hidden mb-2">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${p.riskScore}%`,
              background: "linear-gradient(90deg, #10b981, #f59e0b, #f43f5e)",
            }}
          />
        </div>
        <div className="text-[11px] text-h-text-dim leading-relaxed p-2.5 bg-h-surface2 rounded-md border-l-2 border-h-teal">
          {getAiInsight(p)}
        </div>
      </div>

      <div className="p-3 border-t border-h-border">
        <div className="font-mono text-[9px] text-h-text-dim tracking-[1.5px] uppercase mb-2">
          Heart Rate — Last 30 Min
        </div>
        <div className="h-16">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hrData}>
              <YAxis hide domain={["dataMin - 10", "dataMax + 10"]} />
              <Line type="monotone" dataKey="hr" stroke={chartColor} strokeWidth={1.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {p.role === "pilgrim" && (
        <NearestResponders personnelId={p.id} personnelName={p.name} />
      )}
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <span className="font-mono text-[10px] text-h-text-dim flex gap-1">
      {label}: <span className="text-h-text">{value}</span>
    </span>
  );
}

interface VitalCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  trend: string;
  trendDir: "up" | "down" | "stable";
  statusClass: string;
  barColor: string;
  smallValue?: boolean;
}

function VitalCard({ icon, label, value, unit, trend, trendDir, statusClass, barColor, smallValue }: VitalCardProps) {
  const trendSymbol = trendDir === "up" ? "\u25B2" : trendDir === "down" ? "\u25BC" : "\u2192";
  const trendColor = trendDir === "up" ? "text-h-rose" : trendDir === "down" ? "text-h-emerald" : "text-h-text-dim";

  return (
    <div className="bg-h-surface2 border border-h-border rounded-md p-2.5 px-3 relative overflow-hidden">
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5"
        style={{ backgroundColor: barColor, opacity: barColor === "#f43f5e" ? 0.7 : barColor === "#f59e0b" ? 0.5 : 0.25 }}
      />
      <div className="text-h-text-dim mb-1">{icon}</div>
      <div className="font-mono text-[9px] text-h-text-dim uppercase tracking-[1px]">{label}</div>
      <div className={`font-mono font-bold leading-tight mt-0.5 ${statusClass || "text-h-text-bright"} ${smallValue ? "text-base mt-1" : "text-xl"}`}>
        {value}
      </div>
      <div className="font-mono text-[10px] text-h-text-dim">{unit}</div>
      <div className={`font-mono text-[10px] mt-0.5 ${trendColor}`}>
        {trendSymbol} {trend}
      </div>
    </div>
  );
}
