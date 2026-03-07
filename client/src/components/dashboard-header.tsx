import { useState, useEffect } from "react";
import { Activity, Bell, Search } from "lucide-react";

interface DashboardHeaderProps {
  alertCount: number;
  totalPersonnel: number;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onSearch: (query: string) => void;
}

const NAV_TABS = ["Overview", "Personnel", "Groups", "Alerts", "Analytics"];

export function DashboardHeader({ alertCount, totalPersonnel, activeTab, onTabChange, onSearch }: DashboardHeaderProps) {
  const [time, setTime] = useState("");
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-GB", { hour12: false }));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const handleSearchChange = (val: string) => {
    setSearchValue(val);
    onSearch(val);
  };

  return (
    <header className="flex items-center justify-between px-6 h-14 bg-h-surface border-b border-h-border flex-shrink-0 relative z-50" data-testid="header">
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-h-teal to-transparent opacity-50" />

      <div className="flex items-center gap-3" data-testid="logo">
        <div className="w-9 h-9 bg-h-teal rounded-md flex items-center justify-center shadow-[0_0_16px_rgba(13,148,136,0.2)]">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-[15px] tracking-[2px] text-h-text-bright uppercase" data-testid="text-logo-title">
            HealthTrack
          </span>
          <span className="font-mono text-[9px] text-h-text-dim tracking-[1.5px] uppercase">
            Personnel Health Monitoring Platform
          </span>
        </div>
      </div>

      <div className="flex gap-1 items-center" data-testid="nav-tabs">
        {NAV_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            data-testid={`nav-${tab.toLowerCase()}`}
            className={`font-display font-semibold text-[13px] tracking-[1.5px] uppercase px-3 py-1.5 transition-all cursor-pointer border-0 border-b-2 border-solid ${
              activeTab === tab
                ? "text-h-teal-bright border-b-h-teal rounded-t-sm rounded-b-none bg-transparent"
                : "text-h-text-dim bg-transparent border-b-transparent rounded-sm"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3" data-testid="header-right">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-h-text-dim absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search personnel..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            data-testid="input-search"
            className="bg-h-surface2 border border-h-border rounded-md pl-8 pr-3 py-1.5 text-xs text-h-text-bright placeholder:text-h-text-dim font-mono tracking-wide w-44 focus:outline-none focus:border-h-teal transition-colors"
          />
        </div>

        <div className="flex items-center gap-1.5 font-mono text-[11px] text-h-emerald tracking-[1px]" data-testid="live-badge">
          <div className="w-[7px] h-[7px] bg-h-emerald rounded-full animate-live-pulse shadow-[0_0_8px_#10b981]" />
          LIVE
        </div>

        {alertCount > 0 && (
          <div className="bg-h-rose/20 text-h-rose font-mono text-[11px] font-bold px-2 py-0.5 rounded-md animate-alert-glow flex items-center gap-1 border border-h-rose-dim" data-testid="text-alert-counter">
            <Bell className="w-3 h-3" />
            {alertCount}
          </div>
        )}

        <div className="font-mono text-[11px] text-h-text-dim bg-h-surface2 px-2 py-1 rounded-md border border-h-border" data-testid="text-personnel-count">
          {totalPersonnel} tracked
        </div>

        <div className="font-mono text-[13px] text-h-text-dim tracking-[1px]" data-testid="text-clock">
          {time}
        </div>
      </div>
    </header>
  );
}
