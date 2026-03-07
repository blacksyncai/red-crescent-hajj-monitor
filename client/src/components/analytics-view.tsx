import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, CartesianGrid, Legend,
} from "recharts";
import {
  Activity, Users, AlertTriangle, Thermometer, Heart,
  Shield, MapPin, TrendingUp, Stethoscope
} from "lucide-react";
import type { Personnel } from "@shared/schema";

interface AnalyticsData {
  zoneStats: { zone: string; total: number; ok: number; warning: number; critical: number; avgRisk: number; avgHr: number; avgTemp: number }[];
  roleDistribution: { role: string; count: number }[];
  riskDistribution: { range: string; count: number }[];
  statusBreakdown: { status: string; count: number }[];
  alertStats: { total: number; critical: number; warning: number; acknowledged: number; unacknowledged: number };
  topCritical: Personnel[];
}

const STATUS_COLORS: Record<string, string> = {
  ok: "#10b981",
  warning: "#f59e0b",
  critical: "#f43f5e",
};

const RISK_COLORS = ["#10b981", "#34d399", "#fbbf24", "#f97316", "#ef4444"];

const ROLE_COLORS: Record<string, string> = {
  pilgrim: "#64748b",
  paramedic: "#ef4444",
  doctor: "#3b82f6",
  nurse: "#8b5cf6",
};

export function AnalyticsView() {
  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ["/api/analytics"],
  });

  if (isLoading || !analytics) {
    return (
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-h-surface2 border border-h-border rounded-lg animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-72 bg-h-surface2 border border-h-border rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalPersonnel = analytics.statusBreakdown.reduce((s, d) => s + d.count, 0);
  const criticalCount = analytics.statusBreakdown.find(s => s.status === "critical")?.count || 0;
  const warningCount = analytics.statusBreakdown.find(s => s.status === "warning")?.count || 0;
  const responderCount = analytics.roleDistribution.filter(r => r.role !== "pilgrim").reduce((s, r) => s + r.count, 0);

  return (
    <div className="flex-1 p-6 overflow-y-auto" data-testid="analytics-view">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-display font-bold text-xl text-h-text-bright tracking-[1px] uppercase flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-h-teal" />
            Operations Analytics
          </h2>
          <span className="font-mono text-[11px] text-h-text-dim">
            Real-time data across all holy sites
          </span>
        </div>

        <div className="grid grid-cols-5 gap-4" data-testid="analytics-summary">
          <SummaryCard
            icon={<Users className="w-5 h-5" />}
            label="Total Tracked"
            value={totalPersonnel}
            accent="text-h-teal"
            bg="bg-h-teal/10"
          />
          <SummaryCard
            icon={<AlertTriangle className="w-5 h-5" />}
            label="Critical Cases"
            value={criticalCount}
            accent="text-h-rose"
            bg="bg-h-rose/10"
          />
          <SummaryCard
            icon={<Activity className="w-5 h-5" />}
            label="Warnings"
            value={warningCount}
            accent="text-h-amber"
            bg="bg-h-amber/10"
          />
          <SummaryCard
            icon={<Stethoscope className="w-5 h-5" />}
            label="Medical Staff"
            value={responderCount}
            accent="text-blue-500"
            bg="bg-blue-500/10"
          />
          <SummaryCard
            icon={<Shield className="w-5 h-5" />}
            label="Active Alerts"
            value={analytics.alertStats.unacknowledged}
            accent={analytics.alertStats.unacknowledged > 10 ? "text-h-rose" : "text-h-emerald"}
            bg={analytics.alertStats.unacknowledged > 10 ? "bg-h-rose/10" : "bg-h-emerald/10"}
          />
        </div>

        <div className="grid grid-cols-2 gap-6">
          <ChartCard title="Zone Health Overview" icon={<MapPin className="w-4 h-4 text-h-teal" />}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.zoneStats} margin={{ top: 10, right: 10, left: -10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--h-border)" />
                <XAxis dataKey="zone" tick={{ fontSize: 10, fill: "#94a3b8" }} angle={-20} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12, fontFamily: "monospace" }} />
                <Bar dataKey="ok" stackId="a" fill="#10b981" name="Normal" radius={[0, 0, 0, 0]} />
                <Bar dataKey="warning" stackId="a" fill="#f59e0b" name="Warning" />
                <Bar dataKey="critical" stackId="a" fill="#f43f5e" name="Critical" radius={[4, 4, 0, 0]} />
                <Legend wrapperStyle={{ fontSize: 11, fontFamily: "monospace" }} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Status Distribution" icon={<Activity className="w-4 h-4 text-h-teal" />}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={analytics.statusBreakdown}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={55}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={true}
                  style={{ fontSize: 11, fontFamily: "monospace" }}
                >
                  {analytics.statusBreakdown.map((entry, i) => (
                    <Cell key={i} fill={STATUS_COLORS[entry.status] || "#64748b"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Risk Score Distribution" icon={<Shield className="w-4 h-4 text-h-teal" />}>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={analytics.riskDistribution} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--h-border)" />
                <XAxis dataKey="range" tick={{ fontSize: 9, fill: "#94a3b8" }} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} />
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="count" name="Personnel">
                  {analytics.riskDistribution.map((_, i) => (
                    <Cell key={i} fill={RISK_COLORS[i] || "#64748b"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Role Distribution" icon={<Stethoscope className="w-4 h-4 text-h-teal" />}>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={analytics.roleDistribution}
                  dataKey="count"
                  nameKey="role"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={55}
                  label={({ name, value }) => `${name}: ${value}`}
                  labelLine={true}
                  style={{ fontSize: 11, fontFamily: "monospace" }}
                >
                  {analytics.roleDistribution.map((entry, i) => (
                    <Cell key={i} fill={ROLE_COLORS[entry.role] || "#64748b"} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <div className="grid grid-cols-2 gap-6">
          <ChartCard title="Zone Vital Averages" icon={<Heart className="w-4 h-4 text-h-rose" />}>
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-2 text-[10px] font-mono text-h-text-dim uppercase tracking-wider px-1 pb-1 border-b border-h-border">
                <span>Zone</span>
                <span className="text-center">Avg HR</span>
                <span className="text-center">Avg Temp</span>
                <span className="text-center">Avg Risk</span>
              </div>
              {analytics.zoneStats.map((z) => (
                <div key={z.zone} className="grid grid-cols-4 gap-2 items-center px-1 py-1.5 text-xs font-mono rounded hover:bg-h-surface2 transition-colors">
                  <span className="text-h-text-bright truncate text-[11px]">{z.zone}</span>
                  <span className={`text-center font-bold ${z.avgHr > 100 ? "text-h-rose" : z.avgHr > 85 ? "text-h-amber" : "text-h-text"}`}>
                    {z.avgHr} <span className="text-[9px] font-normal text-h-text-dim">BPM</span>
                  </span>
                  <span className={`text-center font-bold ${z.avgTemp > 37.5 ? "text-h-rose" : z.avgTemp > 37.0 ? "text-h-amber" : "text-h-text"}`}>
                    {z.avgTemp}&deg;C
                  </span>
                  <div className="flex items-center justify-center gap-1">
                    <div className="w-12 h-1.5 bg-h-surface3 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${z.avgRisk}%`,
                          background: z.avgRisk > 50 ? "#f43f5e" : z.avgRisk > 30 ? "#f59e0b" : "#10b981",
                        }}
                      />
                    </div>
                    <span className="text-[10px] text-h-text-dim w-6 text-right">{z.avgRisk}</span>
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>

          <ChartCard title="Top Critical Cases" icon={<AlertTriangle className="w-4 h-4 text-h-rose" />}>
            <div className="space-y-1.5 max-h-[260px] overflow-y-auto scrollbar-thin">
              {analytics.topCritical.length === 0 ? (
                <div className="flex items-center justify-center py-8">
                  <span className="font-mono text-xs text-h-emerald">No critical cases - all clear</span>
                </div>
              ) : (
                analytics.topCritical.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 p-2 rounded-md bg-h-rose/5 border border-h-rose/10" data-testid={`critical-case-${p.id}`}>
                    <div className="w-8 h-8 rounded-full bg-h-rose/10 flex items-center justify-center flex-shrink-0">
                      <span className="font-mono text-xs font-bold text-h-rose">{p.riskScore}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display font-bold text-xs text-h-text-bright truncate">{p.name}</div>
                      <div className="font-mono text-[10px] text-h-text-dim">
                        {p.externalId} - {p.zone} - HR: {p.hr} - SpO2: {p.spo2}%
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className="font-mono text-[10px] text-h-rose font-bold">{p.temp}&deg;C</div>
                      <div className="font-mono text-[9px] text-h-text-dim">{p.bp}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ChartCard>
        </div>

        <ChartCard title="Alert Statistics" icon={<Shield className="w-4 h-4 text-h-teal" />}>
          <div className="grid grid-cols-5 gap-4 py-2">
            <AlertStatBox label="Total Alerts" value={analytics.alertStats.total} color="text-h-text-bright" />
            <AlertStatBox label="Critical" value={analytics.alertStats.critical} color="text-h-rose" />
            <AlertStatBox label="Warning" value={analytics.alertStats.warning} color="text-h-amber" />
            <AlertStatBox label="Acknowledged" value={analytics.alertStats.acknowledged} color="text-h-emerald" />
            <AlertStatBox label="Pending" value={analytics.alertStats.unacknowledged} color={analytics.alertStats.unacknowledged > 0 ? "text-h-rose" : "text-h-emerald"} />
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value, accent, bg }: { icon: React.ReactNode; label: string; value: number; accent: string; bg: string }) {
  return (
    <div className={`${bg} border border-slate-200 rounded-xl p-4 flex flex-col gap-2 card-premium`} data-testid={`summary-${label.toLowerCase().replace(/\s/g, "-")}`}>
      <div className={`${accent} flex items-center gap-2`}>
        {icon}
        <span className="font-display text-[11px] tracking-[1px] uppercase text-h-text-dim font-semibold">{label}</span>
      </div>
      <div className={`font-mono text-3xl font-bold ${accent}`}>{value}</div>
    </div>
  );
}

function ChartCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden card-premium">
      <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2 bg-gradient-to-r from-slate-50 to-white">
        {icon}
        <span className="font-display font-bold text-sm tracking-[1px] uppercase text-h-text-bright">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function AlertStatBox({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="text-center p-3 bg-slate-50 rounded-lg border border-slate-100">
      <div className={`font-mono text-3xl font-bold ${color}`}>{value}</div>
      <div className="font-mono text-[10px] text-h-text-dim uppercase tracking-wider mt-1 font-semibold">{label}</div>
    </div>
  );
}
