import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { DashboardHeader } from "@/components/dashboard-header";
import { ParamedicList } from "@/components/paramedic-list";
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
import type { Personnel, Alert } from "@shared/schema";

export default function Dashboard() {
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
    <div className="h-screen flex flex-col bg-h-bg overflow-hidden" data-testid="dashboard">
      <DashboardHeader
        alertCount={activeAlerts.length}
        totalPersonnel={stats?.total || 0}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onSearch={handleSearch}
      />

      <div className="flex flex-1 overflow-hidden">
        {activeTab === "Overview" && (
          <>
            <ParamedicList
              personnel={personnelList}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onDoubleClick={handleOpenDetail}
              total={personnelTotal}
              isLoading={personnelLoading}
            />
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
                Group Management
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

        {activeTab === "Register" && <RegisterPersonnel />}
      </div>

      <StatusBar />

      {detailPerson && (
        <PersonDetailPage person={detailPerson} onClose={handleCloseDetail} />
      )}
    </div>
  );
}
