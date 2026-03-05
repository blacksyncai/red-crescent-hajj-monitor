import { useMemo } from "react";
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts";
import { Heart, Wind, Thermometer, Droplets, Footprints, BatteryMedium, AlertTriangle, Hexagon } from "lucide-react";
import type { Paramedic } from "@/lib/dashboard-data";
import {
  getVitalClass,
  getSpO2Class,
  getTempClass,
  getBatteryClass,
  getRiskColor,
  getAiInsight,
  generateHrData,
} from "@/lib/dashboard-data";

interface DetailPanelProps {
  paramedic: Paramedic | undefined;
}

export function DetailPanel({ paramedic }: DetailPanelProps) {
  if (!paramedic) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <p className="font-mono text-xs text-cmd-text-dim tracking-[1px] text-center">
          SELECT A PARAMEDIC TO VIEW DETAILS
        </p>
      </div>
    );
  }

  const p = paramedic;
  const riskColor = getRiskColor(p.riskScore);
  const chartColor = p.status === "critical" ? "#e8001a" : p.status === "warning" ? "#f5a623" : "#00d67a";

  const hrData = useMemo(() => {
    return generateHrData(p.hr, p.status).map((val, i) => ({
      time: i,
      hr: val,
    }));
  }, [p.hr, p.status]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin" data-testid="detail-panel">
      <div className="px-4 py-3 border-b border-cmd-border bg-cmd-surface2">
        <div className="font-display font-black text-xl text-cmd-text-bright tracking-[1px] uppercase" data-testid="text-detail-name">
          {p.name}
        </div>
        <div className="flex gap-3 mt-1 flex-wrap">
          <MetaItem label="ID" value={p.id} />
          <MetaItem label="Age" value={`${p.age}`} />
          <MetaItem label="Gender" value={p.gender === "M" ? "Male" : "Female"} />
          <MetaItem label="Blood" value={p.bloodType} />
        </div>
        <div className="flex gap-3 mt-1 flex-wrap">
          <MetaItem label="Zone" value={p.zone} />
          <MetaItem label="Shift" value={`${p.shiftHours}h active`} />
        </div>
      </div>

      {p.fallDetected && (
        <div className="bg-[rgba(232,0,26,0.08)] border border-cmd-red-dim rounded m-2 p-2 px-3 flex items-center gap-2" data-testid="fall-alert">
          <AlertTriangle className="w-4 h-4 text-cmd-red flex-shrink-0" />
          <div>
            <div className="font-display font-bold text-xs text-cmd-red tracking-[1px]">
              FALL DETECTION TRIGGERED
            </div>
            <div className="text-[10px] text-cmd-text-dim font-mono">
              High Risk Personnel — Immediate response required
            </div>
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
          barColor={p.hr > 130 ? "#e8001a" : p.hr > 100 ? "#f5a623" : "#00d67a"}
          testId="vital-hr"
        />
        <VitalCard
          icon={<Wind className="w-4 h-4" />}
          label="SpO2 Oxygen"
          value={`${p.spo2}`}
          unit="% Saturation"
          trend={p.spo2 < 92 ? "CRITICAL" : p.spo2 < 95 ? "LOW" : "NORMAL"}
          trendDir={p.spo2 < 95 ? "down" : "stable"}
          statusClass={getSpO2Class(p.spo2)}
          barColor={p.spo2 < 92 ? "#e8001a" : p.spo2 < 95 ? "#f5a623" : "#00d67a"}
          testId="vital-spo2"
        />
        <VitalCard
          icon={<Thermometer className="w-4 h-4" />}
          label="Temperature"
          value={`${p.temp}`}
          unit="\u00B0C Body Temp"
          trend={p.temp > 38.0 ? "FEVER" : p.temp > 37.5 ? "ELEVATED" : "NORMAL"}
          trendDir={p.temp > 37.5 ? "up" : "stable"}
          statusClass={getTempClass(p.temp)}
          barColor={p.temp > 38.0 ? "#e8001a" : p.temp > 37.5 ? "#f5a623" : "#00d67a"}
          testId="vital-temp"
        />
        <VitalCard
          icon={<Droplets className="w-4 h-4" />}
          label="Blood Pressure"
          value={p.bp}
          unit="mmHg sys/dia"
          trend="Monitoring"
          trendDir="stable"
          statusClass=""
          barColor="#00d67a"
          smallValue
          testId="vital-bp"
        />
        <VitalCard
          icon={<Footprints className="w-4 h-4" />}
          label="Steps Today"
          value={p.steps.toLocaleString()}
          unit="Steps counted"
          trend="Activity level"
          trendDir="stable"
          statusClass=""
          barColor="#00d67a"
          smallValue
          testId="vital-steps"
        />
        <VitalCard
          icon={<BatteryMedium className="w-4 h-4" />}
          label="Watch Battery"
          value={`${p.battery}`}
          unit="% Remaining"
          trend={p.battery < 25 ? "CRITICAL LOW" : p.battery < 50 ? "LOW" : "OK"}
          trendDir={p.battery < 25 ? "down" : "stable"}
          statusClass={getBatteryClass(p.battery)}
          barColor={p.battery < 25 ? "#e8001a" : p.battery < 50 ? "#f5a623" : "#00d67a"}
          testId="vital-battery"
        />
      </div>

      <div className="p-3 border-t border-cmd-border" data-testid="risk-section">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] tracking-[2px] text-cmd-blue uppercase flex items-center gap-1">
            <Hexagon className="w-3 h-3" />
            AI Risk Score
          </span>
          <span className="font-mono text-[32px] font-bold leading-none" style={{ color: riskColor }} data-testid="text-risk-score">
            {p.riskScore}
            <span className="text-sm text-cmd-text-dim">/100</span>
          </span>
        </div>
        <div className="h-1.5 bg-cmd-surface3 rounded-full overflow-hidden mb-2" data-testid="risk-bar">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${p.riskScore}%`,
              background: "linear-gradient(90deg, #00d67a, #f5a623, #e8001a)",
            }}
          />
        </div>
        <div className="text-[11px] text-cmd-text-dim leading-relaxed p-2 bg-cmd-surface2 rounded border-l-2 border-cmd-blue" data-testid="text-risk-insight">
          {getAiInsight(p)}
        </div>
      </div>

      <div className="p-3 border-t border-cmd-border" data-testid="chart-section">
        <div className="font-mono text-[9px] text-cmd-text-dim tracking-[1.5px] uppercase mb-2">
          Heart Rate — Last 30 Min
        </div>
        <div className="h-20">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={hrData}>
              <YAxis hide domain={["dataMin - 10", "dataMax + 10"]} />
              <Line
                type="monotone"
                dataKey="hr"
                stroke={chartColor}
                strokeWidth={1.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <span className="font-mono text-[10px] text-cmd-text-dim flex gap-1">
      {label}: <span className="text-cmd-text">{value}</span>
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
  testId: string;
}

function VitalCard({ icon, label, value, unit, trend, trendDir, statusClass, barColor, smallValue, testId }: VitalCardProps) {
  const trendSymbol = trendDir === "up" ? "\u25B2" : trendDir === "down" ? "\u25BC" : "\u2192";
  const trendColor = trendDir === "up" ? "text-cmd-red" : trendDir === "down" ? "text-cmd-green" : "text-cmd-text-dim";

  return (
    <div className="bg-cmd-surface2 border border-cmd-border rounded p-2.5 px-3 relative overflow-hidden" data-testid={testId}>
      <div
        className="absolute bottom-0 left-0 right-0 h-0.5 opacity-30"
        style={{ backgroundColor: barColor, opacity: barColor === "#e8001a" ? 0.8 : barColor === "#f5a623" ? 0.6 : 0.3 }}
      />
      <div className="text-cmd-text-dim mb-1">{icon}</div>
      <div className="font-mono text-[9px] text-cmd-text-dim uppercase tracking-[1px]">{label}</div>
      <div className={`font-mono font-bold leading-tight mt-0.5 ${statusClass || "text-cmd-text-bright"} ${smallValue ? "text-base mt-1.5" : "text-[22px]"}`} data-testid={`text-${testId}-value`}>
        {value}
      </div>
      <div className="font-mono text-[10px] text-cmd-text-dim">{unit}</div>
      <div className={`font-mono text-[10px] mt-0.5 ${trendColor}`}>
        {trendSymbol} {trend}
      </div>
    </div>
  );
}
