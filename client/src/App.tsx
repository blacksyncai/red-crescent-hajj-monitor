import { useState, useEffect } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { I18nProvider } from "@/lib/i18n";
import Dashboard from "@/pages/dashboard";
import AdminPortal from "@/pages/admin";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";

interface AuthUser {
  id: number;
  username: string;
  displayName: string;
  role: string;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/admin" component={AdminPortal} />
      <Route component={NotFound} />
    </Switch>
  );
}

function useSideWidget() {
  useEffect(() => {
    if (document.getElementById("sidewidget-script")) return;

    (window as any).process = (window as any).process || { env: {} };

    const script = document.createElement("script");
    script.id = "sidewidget-script";
    script.src = "https://sidewidget.vercel.app/react-widget-uv.iife.js";
    script.onload = () => {
      if (!document.querySelector("react-widget-uv")) {
        const el = document.createElement("react-widget-uv");
        el.setAttribute("agent_id", "e58d99f4-e03c-478a-ba4b-1984b3fd7895");
        el.setAttribute("schema", "9bcda585-d78a-4c47-880d-fa6b7ecd0455");
        el.setAttribute("type", "thunderemotionlite");
        el.style.cssText = "position:fixed;z-index:2147483647;";
        document.body.appendChild(el);
      }
    };
    document.body.appendChild(script);
  }, []);
}

function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);

  useSideWidget();

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => {
        if (res.ok) return res.json();
        return null;
      })
      .then((data) => {
        if (data) setUser(data);
      })
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#cccccc" }}>
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg">
            <img src="/srca-logo.png" alt="SRCA" className="w-full h-full object-cover" />
          </div>
          <div className="animate-spin w-6 h-6 border-2 rounded-full" style={{ borderColor: "#b71c1c", borderTopColor: "transparent" }} />
        </div>
      </div>
    );
  }

  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          {user ? <Router /> : <Login onLogin={setUser} />}
        </TooltipProvider>
      </QueryClientProvider>
    </I18nProvider>
  );
}

export default App;
