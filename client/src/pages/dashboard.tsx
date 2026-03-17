import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Map, Users, Bell, BarChart3, UserPlus,
  Shield, LogOut, PhoneCall, Bot, Filter,
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard-header";
import { MapView } from "@/components/map-view";
import { AlertPanel } from "@/components/alert-panel";
import { DetailPanel } from "@/components/detail-panel";
import { StatusBar } from "@/components/status-bar";
import { AnalyticsView } from "@/components/analytics-view";
import { PersonnelTable } from "@/components/personnel-table";
import { EnhancedAlerts } from "@/components/enhanced-alerts";
import { PersonDetailPage } from "@/components/person-detail-page";
import { RegisterPersonnel } from "@/components/register-personnel";
import { OutboundTickets } from "@/components/outbound-tickets";
import { N8nWorkflowBlock } from "@/components/ui/n8n-workflow-block-shadcnui";
import { apiRequest } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";
import type { Personnel, Alert, Group } from "@shared/schema";

const NAV_ITEMS = [
  { key: "Overview", icon: Map },
  { key: "Personnel", icon: Users },
  { key: "Alerts", icon: Bell },
  { key: "Analytics", icon: BarChart3 },
  { key: "Tickets", icon: PhoneCall },
  { key: "Register", icon: UserPlus },
  { key: "AI Automation", icon: Bot },
];

export default function Dashboard() {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detailPersonId, setDetailPersonId] = useState<number | null>(null);
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState("Overview");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: stats } = useQuery<{
    total: number; active: number; ok: number; warning: number; critical: number; groupCount: number;
  }>({ queryKey: ["/api/stats"] });

  const personnelParams = new URLSearchParams();
  personnelParams.set("limit", "1000");
  if (selectedGroupId) personnelParams.set("groupId", String(selectedGroupId));
  if (searchQuery) personnelParams.set("search", searchQuery);
  const personnelUrl = `/api/personnel?${personnelParams}`;

  const { data: personnelResult, isLoading: personnelLoading } = useQuery<{ data: Personnel[]; total: number }>({
    queryKey: ["/api/personnel", selectedGroupId, searchQuery],
    queryFn: async () => {
      const res = await fetch(personnelUrl);
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const { data: alertsList = [], isLoading: alertsLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const { data: groups = [] } = useQuery<Group[]>({
    queryKey: ["/api/groups"],
  });

  const personnelList = personnelResult?.data || [];
  const personnelTotal = personnelResult?.total || 0;
  const selectedPerson = personnelList.find((p) => p.id === selectedId) || null;
  const detailPerson = detailPersonId ? personnelList.find((p) => p.id === detailPersonId) || null : null;

  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  const activeAlerts = alertsList.filter((a) => !a.acknowledged);

  const handlePersonnelSelect = useCallback((id: number) => {
    setSelectedId(id);
    if (activeTab === "Personnel") {
      setActiveTab("Overview");
    }
  }, [activeTab]);

  const handleOpenDetail = useCallback((id: number) => {
    setDetailPersonId(id);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setDetailPersonId(null);
  }, []);

  return (
    <div className="h-screen flex bg-h-bg overflow-hidden" data-testid="dashboard">
      <nav className="w-[52px] flex-shrink-0 bg-slate-900 flex flex-col items-center justify-between py-3 z-50" data-testid="nav-sidebar">
        <div className="flex flex-col items-center gap-1">
          <div className="w-9 h-9 rounded-full overflow-hidden mb-3 border-2 border-white/30 shadow-[0_2px_12px_rgba(183,28,28,0.4)]" data-testid="logo">
            <img src="/srca-logo.png" alt="Saudi Red Crescent Authority" className="w-full h-full object-cover" />
          </div>
          {NAV_ITEMS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              data-testid={`nav-${key.toLowerCase().replace(/\s+/g, "-")}`}
              title={t(key)}
              aria-label={t(key)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
                activeTab === key
                  ? "bg-red-900/80 text-white border border-red-800"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-transparent"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
            </button>
          ))}
        </div>

        <div className="flex flex-col items-center gap-1">
          <Link href="/admin">
            <a
              data-testid="link-admin"
              title={t("Admin")}
              aria-label={t("Admin")}
              className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-all text-amber-400 hover:text-amber-300 hover:bg-slate-800 border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
            >
              <Shield className="w-[18px] h-[18px]" />
            </a>
          </Link>
          <button
            onClick={async () => {
              await apiRequest("POST", "/api/auth/logout");
              window.location.reload();
            }}
            data-testid="button-logout"
            title={t("Logout")}
            aria-label={t("Logout")}
            className="w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-all text-rose-400 hover:text-rose-300 hover:bg-slate-800 border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      </nav>

      <div className="flex-1 flex flex-col overflow-hidden">
        <DashboardHeader
          alertCount={activeAlerts.length}
          totalPersonnel={stats?.total || 0}
          onSearch={handleSearch}
        />

        <div className="flex flex-1 overflow-hidden">
          {activeTab === "Overview" && (
            <>
              <MapView
                personnel={personnelList}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onOpenDetail={handleOpenDetail}
                stats={{
                  ok: stats?.ok || 0,
                  warning: stats?.warning || 0,
                  critical: stats?.critical || 0,
                  active: stats?.active || 0,
                }}
              />
              <aside className="glass-panel-strong border-l border-slate-200 flex flex-col overflow-hidden w-[320px] flex-shrink-0" data-testid="sidebar-right">
                <div className="px-3 py-2.5 border-b border-[#505050]/30 flex-shrink-0" style={{ background: "#b8b8b8" }}>
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "#b71c1c" }} />
                    <span className="font-mono text-[10px] uppercase tracking-[1.5px] font-bold" style={{ color: "#4a4a4a" }}>Filter Group</span>
                  </div>
                  <div className="relative mt-2">
                    <select
                      value={selectedGroupId ?? ""}
                      onChange={(e) => setSelectedGroupId(e.target.value ? Number(e.target.value) : null)}
                      data-testid="select-group-filter"
                      className="w-full rounded-lg px-3 py-1.5 text-[11px] font-mono border appearance-none cursor-pointer pr-7 focus:outline-none"
                      style={{ background: "#cccccc", borderColor: "rgba(80,80,80,0.45)", color: "#1f1f1f" }}
                    >
                      <option value="">All Groups</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>{g.name}</option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                      <svg width="10" height="6" viewBox="0 0 10 6" fill="none">
                        <path d="M1 1l4 4 4-4" stroke="#4a4a4a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    {selectedGroupId && (
                      <div className="absolute left-2.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full pointer-events-none" style={{ backgroundColor: groups.find(g => g.id === selectedGroupId)?.color || "#b71c1c" }} />
                    )}
                  </div>
                  {selectedGroupId && (
                    <button
                      onClick={() => setSelectedGroupId(null)}
                      className="mt-1.5 w-full text-[10px] font-mono cursor-pointer text-center py-0.5 rounded transition-opacity hover:opacity-70"
                      style={{ color: "#b71c1c" }}
                    >
                      Clear filter
                    </button>
                  )}
                </div>
                <AlertPanel alerts={activeAlerts.slice(0, 10)} isLoading={alertsLoading} />
                <DetailPanel person={selectedPerson} isLoading={personnelLoading} />
              </aside>
            </>
          )}

          {activeTab === "Personnel" && (
            <PersonnelTable onSelect={handlePersonnelSelect} selectedId={selectedId} onDoubleClick={handleOpenDetail} />
          )}

          {activeTab === "Alerts" && <EnhancedAlerts />}

          {activeTab === "Analytics" && <AnalyticsView />}

          {activeTab === "Tickets" && <OutboundTickets />}

          {activeTab === "Register" && <RegisterPersonnel />}

          {activeTab === "AI Automation" && <N8nWorkflowBlock />}
        </div>

        <StatusBar />
      </div>

      {detailPerson && (
        <PersonDetailPage person={detailPerson} onClose={handleCloseDetail} />
      )}
    </div>
  );
}
