import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Activity, Bell, Search, Radio, Zap, Shield, LogOut, Languages } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useI18n } from "@/lib/i18n";

interface DashboardHeaderProps {
  alertCount: number;
  totalPersonnel: number;
  activeTab: string;
  onTabChange: (tab: string) => void;
  onSearch: (query: string) => void;
}

const NAV_TABS = ["Overview", "Personnel", "Groups", "Alerts", "Analytics", "Register"];

export function DashboardHeader({ alertCount, totalPersonnel, activeTab, onTabChange, onSearch }: DashboardHeaderProps) {
  const [time, setTime] = useState("");
  const [date, setDate] = useState("");
  const [searchValue, setSearchValue] = useState("");
  const { t, lang, toggleLang } = useI18n();

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-GB", { hour12: false, timeZone: "Asia/Riyadh" }));
      setDate(now.toLocaleDateString("en-GB", { day: "2-digit", month: "short", timeZone: "Asia/Riyadh" }));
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
    <header className="flex items-center justify-between px-6 h-14 glass-panel-strong border-b border-h-border flex-shrink-0 relative z-50" data-testid="header">
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-h-teal to-transparent opacity-40" />
      <div className="absolute bottom-0 left-0 right-0 h-px overflow-hidden">
        <div className="h-full w-1/3 bg-gradient-to-r from-transparent via-teal-400/60 to-transparent animate-scan-line" />
      </div>

      <div className="flex items-center gap-3" data-testid="logo">
        <div className="w-9 h-9 bg-gradient-to-br from-teal-500 to-teal-700 rounded-lg flex items-center justify-center shadow-[0_2px_12px_rgba(13,148,136,0.3)]">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-display font-bold text-[15px] tracking-[2px] text-h-text-bright uppercase" data-testid="text-logo-title">
            {t("Red Crescent")}
          </span>
          <span className="font-mono text-[9px] text-h-text-dim tracking-[1.5px] uppercase">
            {t("Hajj Health Command Center")}
          </span>
        </div>
      </div>

      <div className="flex gap-0.5 items-center bg-slate-50 rounded-lg p-1 border border-slate-100" data-testid="nav-tabs">
        {NAV_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            data-testid={`nav-${tab.toLowerCase()}`}
            className={`font-display font-semibold text-[12px] tracking-[1px] uppercase px-3.5 py-1.5 transition-all cursor-pointer rounded-md ${
              activeTab === tab
                ? "bg-white text-h-teal-bright shadow-sm border border-slate-200"
                : "text-h-text-dim bg-transparent border border-transparent hover:text-h-text-bright"
            }`}
          >
            {t(tab)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-3" data-testid="header-right">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-h-text-dim absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder={t("Search...")}
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
            data-testid="input-search"
            className="bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 py-1.5 text-xs text-h-text-bright placeholder:text-h-text-dim font-mono tracking-wide w-40 focus:outline-none focus:border-h-teal focus:ring-1 focus:ring-h-teal/20 transition-all"
          />
        </div>

        <button
          onClick={toggleLang}
          data-testid="button-lang-toggle"
          className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold text-h-text tracking-[1px] cursor-pointer hover:bg-slate-100 transition-colors"
          title={lang === "en" ? "Switch to Arabic" : "التبديل إلى الإنجليزية"}
        >
          <Languages className="w-3.5 h-3.5 text-h-teal" />
          {lang === "en" ? "عربي" : "EN"}
        </button>

        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1" data-testid="live-badge">
          <div className="relative flex items-center justify-center">
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            <div className="absolute w-2 h-2 bg-emerald-400 rounded-full animate-pulse-ring" />
          </div>
          <span className="font-mono text-[10px] text-emerald-700 font-bold tracking-[1.5px]">{t("LIVE")}</span>
          <Radio className="w-3 h-3 text-emerald-500 animate-subtle-breathe" />
        </div>

        {alertCount > 0 && (
          <div className="bg-rose-50 text-rose-700 font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg animate-alert-glow flex items-center gap-1.5 border border-rose-200" data-testid="text-alert-counter">
            <Bell className="w-3.5 h-3.5" />
            {alertCount}
          </div>
        )}

        <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1" data-testid="text-personnel-count">
          <Zap className="w-3 h-3 text-h-teal" />
          <span className="font-mono text-[11px] text-h-text font-semibold">{totalPersonnel}</span>
          <span className="font-mono text-[9px] text-h-text-dim uppercase">{t("tracked")}</span>
        </div>

        <Link href="/admin" data-testid="link-admin">
          <button className="flex items-center gap-1.5 bg-slate-700 text-white font-mono text-[10px] uppercase tracking-[1px] px-3 py-1.5 rounded-lg transition-all cursor-pointer hover-elevate">
            <Shield className="w-3.5 h-3.5" />
            {t("Admin")}
          </button>
        </Link>

        <button
          onClick={async () => {
            await apiRequest("POST", "/api/auth/logout");
            window.location.reload();
          }}
          data-testid="button-logout"
          className="flex items-center gap-1.5 bg-slate-100 text-slate-600 font-mono text-[10px] uppercase tracking-[1px] px-3 py-1.5 rounded-lg transition-all cursor-pointer hover-elevate border border-slate-200"
        >
          <LogOut className="w-3.5 h-3.5" />
          {t("Logout")}
        </button>

        <div className="flex flex-col items-end" data-testid="text-clock">
          <span className="font-mono text-[13px] text-h-text-bright font-bold tracking-[1px] leading-tight">
            {time}
          </span>
          <span className="font-mono text-[8px] text-h-text-dim tracking-[1px] uppercase leading-tight">
            {date} AST
          </span>
        </div>
      </div>
    </header>
  );
}
