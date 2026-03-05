import { useState, useEffect } from "react";

interface StatusItem {
  label: string;
  status: "green" | "amber" | "red";
}

const statusItems: StatusItem[] = [
  { label: "Watch API: Connected", status: "green" },
  { label: "GPS Stream: Active", status: "green" },
  { label: "Medical DB: Syncing", status: "amber" },
  { label: "AI Engine: Online", status: "green" },
];

export function StatusBar() {
  const [syncText, setSyncText] = useState("just now");

  useEffect(() => {
    let seconds = 0;
    const id = setInterval(() => {
      seconds += 5;
      if (seconds < 60) {
        setSyncText(`${seconds}s ago`);
      } else {
        setSyncText(`${Math.floor(seconds / 60)}m ago`);
      }
    }, 5000);
    return () => clearInterval(id);
  }, []);

  const dotColors = {
    green: "bg-cmd-green shadow-[0_0_6px_#00d67a]",
    amber: "bg-cmd-amber",
    red: "bg-cmd-red",
  };

  return (
    <div className="h-7 bg-cmd-surface border-t border-cmd-border flex items-center px-4 gap-6 flex-shrink-0" data-testid="status-bar">
      {statusItems.map((item) => (
        <div key={item.label} className="font-mono text-[10px] text-cmd-text-dim flex items-center gap-1.5 tracking-[0.5px]">
          <div className={`w-[5px] h-[5px] rounded-full ${dotColors[item.status]}`} />
          {item.label}
        </div>
      ))}
      <div className="font-mono text-[10px] text-cmd-text-dim ml-auto tracking-[0.5px]" data-testid="text-last-sync">
        Last sync: <span className="text-cmd-text">{syncText}</span>
      </div>
    </div>
  );
}
