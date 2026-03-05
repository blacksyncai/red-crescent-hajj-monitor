import { useState, useEffect } from "react";

interface StatusItem {
  label: string;
  status: "green" | "amber" | "red";
}

const statusItems: StatusItem[] = [
  { label: "Health API: Connected", status: "green" },
  { label: "GPS Stream: Active", status: "green" },
  { label: "Vitals DB: Syncing", status: "amber" },
  { label: "Analytics: Online", status: "green" },
];

export function StatusBar() {
  const [syncText, setSyncText] = useState("just now");

  useEffect(() => {
    let seconds = 0;
    const id = setInterval(() => {
      seconds += 5;
      if (seconds < 60) setSyncText(`${seconds}s ago`);
      else setSyncText(`${Math.floor(seconds / 60)}m ago`);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const dotColors = {
    green: "bg-h-emerald shadow-[0_0_4px_#10b981]",
    amber: "bg-h-amber",
    red: "bg-h-rose",
  };

  return (
    <div className="h-7 bg-h-surface border-t border-h-border flex items-center px-4 gap-6 flex-shrink-0" data-testid="status-bar">
      {statusItems.map((item) => (
        <div key={item.label} className="font-mono text-[10px] text-h-text-dim flex items-center gap-1.5 tracking-[0.5px]">
          <div className={`w-[5px] h-[5px] rounded-full ${dotColors[item.status]}`} />
          {item.label}
        </div>
      ))}
      <div className="font-mono text-[10px] text-h-text-dim ml-auto tracking-[0.5px]" data-testid="text-last-sync">
        Last sync: <span className="text-h-text">{syncText}</span>
      </div>
    </div>
  );
}
