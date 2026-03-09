import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Activity, Lock, User, Eye, EyeOff, ArrowRight, Heart, Shield, MapPin, Languages } from "lucide-react";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Globe } from "@/components/ui/globe";
import { LandingFeatures } from "@/components/landing-features";
import { useI18n } from "@/lib/i18n";

const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

interface LoginProps {
  onLogin: (user: { id: number; username: string; displayName: string; role: string }) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { t, lang, toggleLang } = useI18n();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    try {
      const res = await apiRequest("POST", "/api/auth/login", data);
      const user = await res.json();
      onLogin(user);
    } catch {
      toast({ title: "Login Failed", description: "Invalid username or password", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-teal-50/20 to-white flex flex-col" data-testid="login-page">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-slate-100 bg-white/60 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-black text-lg text-slate-900 tracking-[2px] uppercase" data-testid="text-app-title">
            {t("Red Crescent")}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleLang}
            data-testid="button-landing-lang-toggle"
            className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-3 py-2 font-mono text-xs font-bold text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors"
          >
            <Languages className="w-3.5 h-3.5 text-teal-600" />
            {lang === "en" ? "عربي" : "EN"}
          </button>
          <button
            onClick={() => document.getElementById("login")?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-2 bg-teal-600 text-white font-mono text-xs uppercase tracking-[1px] px-4 py-2 rounded-lg cursor-pointer hover:bg-teal-700 transition-colors"
            data-testid="button-nav-login"
          >
            <Lock className="w-3.5 h-3.5" />
            {t("Sign In")}
          </button>
        </div>
      </nav>

      <section className="relative w-full max-w-6xl mx-auto overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 to-teal-50/40 border border-slate-200 shadow-xl px-8 py-16 md:px-16 md:py-24 mt-12 mx-6 md:mx-auto">
        <div className="flex flex-col-reverse items-center justify-between gap-10 md:flex-row">
          <div className="z-10 max-w-xl text-left">
            <h1 className="text-4xl md:text-5xl font-display font-black text-slate-900 tracking-[1px] leading-tight" data-testid="text-hero-title">
              {t("Red Crescent")} <span className="text-teal-600">{t("Command Center")}</span>
            </h1>
            <p className="text-lg text-slate-500 mt-4 leading-relaxed max-w-md">
              {t("Real-time pilgrimage health monitoring across all holy sites. AI-powered risk assessment, vital sign tracking, and emergency response coordination for millions of pilgrims.")}
            </p>
            <div className="flex items-center gap-6 mt-6">
              <StatPill icon={<Heart className="w-3.5 h-3.5 text-rose-500" />} label={t("Live Vitals")} />
              <StatPill icon={<Shield className="w-3.5 h-3.5 text-teal-500" />} label={t("AI Risk Scoring")} />
              <StatPill icon={<MapPin className="w-3.5 h-3.5 text-amber-500" />} label={t("GPS Tracking")} />
            </div>
          </div>
          <div className="relative h-[220px] md:h-[300px] w-full max-w-xl">
            <Globe className="absolute -bottom-24 -right-32 md:-bottom-32 md:-right-40 scale-[1.3] md:scale-150" />
          </div>
        </div>
      </section>

      <LandingFeatures />

      <section className="max-w-md mx-auto mt-12 mb-16 px-6 w-full" id="login">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
            <Lock className="w-4 h-4 text-teal-600" />
            <span className="font-mono text-xs uppercase tracking-[2px] text-slate-600">{t("Operator Login")}</span>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <FormField control={form.control} name="username" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono uppercase tracking-wider text-slate-600">{t("Username")}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        {...field}
                        placeholder="Enter username"
                        className="pl-10 h-12 rounded-xl border-slate-200 focus:border-teal-400 focus:ring-teal-400"
                        data-testid="input-username"
                        autoComplete="username"
                      />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs font-mono uppercase tracking-wider text-slate-600">{t("Password")}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        {...field}
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password"
                        className="pl-10 pr-10 h-12 rounded-xl border-slate-200 focus:border-teal-400 focus:ring-teal-400"
                        data-testid="input-password"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                        data-testid="button-toggle-password"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <button
                type="submit"
                disabled={isLoading}
                data-testid="button-login"
                className="w-full h-12 rounded-xl bg-teal-600 text-white font-bold text-sm uppercase tracking-[2px] hover:bg-teal-700 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <>
                    {t("Access Dashboard")}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </Form>
        </div>

        <p className="text-center mt-6 text-xs text-slate-400 font-mono">
          {t("Kingdom of Saudi Arabia - Ministry of Health")}
        </p>
      </section>
    </div>
  );
}

function StatPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-full px-3 py-1.5 shadow-sm">
      {icon}
      <span className="text-xs font-mono text-slate-600 font-semibold">{label}</span>
    </div>
  );
}
