import { useState } from "react";
import { DashboardHeader } from "@/components/dashboard-header";
import { ParamedicList } from "@/components/paramedic-list";
import { MapView } from "@/components/map-view";
import { AlertPanel } from "@/components/alert-panel";
import { DetailPanel } from "@/components/detail-panel";
import { StatusBar } from "@/components/status-bar";
import { paramedics, alerts } from "@/lib/dashboard-data";

export default function Dashboard() {
  const [selectedId, setSelectedId] = useState("P-003");
  const [activeTab, setActiveTab] = useState("Dashboard");

  const selectedParamedic = paramedics.find((p) => p.id === selectedId);
  const criticalAlerts = alerts.filter((a) => a.type === "critical").length;

  return (
    <div className="h-screen flex flex-col bg-cmd-bg overflow-hidden" data-testid="dashboard">
      <DashboardHeader
        alertCount={criticalAlerts}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <div className="flex flex-1 overflow-hidden">
        <ParamedicList
          paramedics={paramedics}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <MapView
          paramedics={paramedics}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />

        <aside className="bg-cmd-surface border-l border-cmd-border flex flex-col overflow-hidden w-[320px] flex-shrink-0" data-testid="sidebar-right">
          <AlertPanel alerts={alerts} onSelectParamedic={setSelectedId} />
          <DetailPanel paramedic={selectedParamedic} />
        </aside>
      </div>

      <StatusBar />
    </div>
  );
}
