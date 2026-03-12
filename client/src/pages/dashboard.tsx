import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  Map, Users, Layers, Bell, BarChart3, UserPlus,
  Shield, Settings, LogOut, Activity, PhoneCall, Bot,
} from "lucide-react";
import { DashboardHeader } from "@/components/dashboard-header";
import { MapView } from "@/components/map-view";
import { AlertPanel } from "@/components/alert-panel";
import { DetailPanel } from "@/components/detail-panel";
import { StatusBar } from "@/components/status-bar";
import { GroupsPanel } from "@/components/groups-panel";
import { AnalyticsView } from "@/components/analytics-view";
import { PersonnelTable } from "@/components/personnel-table";
import { EnhancedAlerts } from "@/components/enhanced-alerts";
import { PersonDetailPage } from "@/components/person-detail-page";
import { RegisterPersonnel } from "@/components/register-personnel";
import { OutboundTickets } from "@/components/outbound-tickets";
import { N8nWorkflowBlock } from "@/components/ui/n8n-workflow-block-shadcnui";
import { apiRequest } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";
import type { Personnel, Alert } from "@shared/schema";

const NAV_ITEMS = [
  { key: "Overview", icon: Map },
  { key: "Personnel", icon: Users },
  { key: "Groups", icon: Layers },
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
          <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-700 rounded-lg flex items-center justify-center mb-3 shadow-[0_2px_12px_rgba(13,148,136,0.4)]" data-testid="logo">
            <Activity className="w-4.5 h-4.5 text-white" />
          </div>
          {NAV_ITEMS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              data-testid={`nav-${key.toLowerCase().replace(/\s+/g, "-")}`}
              title={t(key)}
              aria-label={t(key)}
              className={`w-9 h-9 rounded-lg flex items-center justify-center cursor-pointer transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                activeTab === key
                  ? "bg-slate-700/80 text-white border border-slate-600"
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
                <div className="px-3 py-2 border-b border-slate-200">
                  <GroupsPanel selectedGroupId={selectedGroupId} onSelectGroup={setSelectedGroupId} />
                </div>
                <AlertPanel alerts={activeAlerts.slice(0, 10)} isLoading={alertsLoading} />
                <DetailPanel person={selectedPerson} isLoading={personnelLoading} />
              </aside>
            </>
          )}

          {activeTab === "Personnel" && (
            <PersonnelTable onSelect={handlePersonnelSelect} selectedId={selectedId} onDoubleClick={handleOpenDetail} />
          )}

          {activeTab === "Groups" && (
            <div className="flex-1 p-6 overflow-y-auto">
              <div className="max-w-3xl mx-auto">
                <h2 className="font-display font-bold text-xl text-h-text-bright tracking-[1px] uppercase mb-4">
                  {t("Group Management")}
                </h2>
                <GroupsPanel
                  selectedGroupId={selectedGroupId}
                  onSelectGroup={(id) => {
                    setSelectedGroupId(id);
                    setActiveTab("Overview");
                  }}
                />
              </div>
            </div>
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
