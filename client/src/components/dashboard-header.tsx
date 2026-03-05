import { useState, useEffect } from "react";
import { AlertTriangle } from "lucide-react";

interface DashboardHeaderProps {
  alertCount: number;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const NAV_TABS = ["Dashboard", "Field Reports", "Medical Records", "Analytics", "Settings"];

export function DashboardHeader({ alertCount, activeTab, onTabChange }: DashboardHeaderProps) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-GB", { hour12: false }));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex items-center justify-between px-6 h-14 bg-cmd-surface border-b border-cmd-border flex-shrink-0 relative z-50" data-testid="header">
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cmd-red to-transparent" />

      <div className="flex items-center gap-3" data-testid="logo">
        <div className="w-9 h-9 bg-cmd-red rounded flex items-center justify-center text-xl font-black text-white font-display shadow-[0_0_20px_rgba(232,0,26,0.15)]">
          +
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-[15px] tracking-[2px] text-cmd-text-bright uppercase" data-testid="text-logo-title">
            Saudi Red Crescent
          </span>
          <span className="font-mono text-[9px] text-cmd-text-dim tracking-[1.5px] uppercase">
            Paramedic Field Command Center — v2.1
          </span>
        </div>
      </div>

      <div className="flex gap-1 items-center" data-testid="nav-tabs">
        {NAV_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            data-testid={`nav-${tab.toLowerCase().replace(/\s/g, "-")}`}
            className={`font-display font-semibold text-[13px] tracking-[1.5px] uppercase px-3 py-1.5 transition-all cursor-pointer border-0 border-b-2 border-solid ${
              activeTab === tab
                ? "text-cmd-red border-b-cmd-red rounded-t-sm rounded-b-none bg-transparent"
                : "text-cmd-text-dim bg-transparent border-b-transparent rounded-sm"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4" data-testid="header-right">
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-cmd-green tracking-[1px]" data-testid="live-badge">
          <div className="w-[7px] h-[7px] bg-cmd-green rounded-full animate-live-pulse shadow-[0_0_8px_#00d67a]" />
          LIVE FEED
        </div>
        <div
          className="bg-cmd-red text-white font-mono text-[11px] font-bold px-2 py-0.5 rounded-sm animate-alert-pulse flex items-center gap-1"
          data-testid="text-alert-counter"
        >
          <AlertTriangle className="w-3 h-3" />
          {alertCount} ALERTS
        </div>
        <div className="font-mono text-[13px] text-cmd-text-dim tracking-[1px]" data-testid="text-clock">
          {time}
        </div>
      </div>
    </header>
  );
}
