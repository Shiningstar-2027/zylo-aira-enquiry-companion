import { Inbox, Sparkles, Flame, Thermometer, Clock, type LucideIcon } from "lucide-react";
import type { Stats } from "@/lib/lead-types";

type KpiKey = "total" | "new_today" | "hot" | "warm" | "pending";
const KPIS: { key: KpiKey; label: string; icon: LucideIcon; accent?: boolean }[] = [
  { key: "total", label: "Total Enquiries", icon: Inbox },
  { key: "new_today", label: "New Leads Today", icon: Sparkles },
  { key: "hot", label: "Hot Leads", icon: Flame, accent: true },
  { key: "warm", label: "Warm Leads", icon: Thermometer },
  { key: "pending", label: "Pending Follow-Ups", icon: Clock },
];

export const KpiRow = ({ stats, loading }: { stats: Stats | undefined; loading: boolean }) => (
  <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="kpi-row">
    {KPIS.map(({ key, label, icon: Icon, accent }) => (
      <div key={key} data-testid={`kpi-${key}`}
        className={`rounded-2xl border p-5 ${accent ? "border-ink bg-ink text-white" : "border-slate-200 bg-white"} ${key === "pending" ? "col-span-2 sm:col-span-1" : ""}`}>
        <div className="flex items-center justify-between">
          <p className={`text-xs font-medium ${accent ? "text-slate-300" : "text-slate-500"}`}>{label}</p>
          <Icon className="h-4 w-4 text-aqua" />
        </div>
        {loading || !stats
          ? <div className="mt-4 h-9 w-12 animate-pulse rounded bg-slate-200/60" />
          : <p className="mt-3 font-display text-4xl font-semibold tracking-tight" data-testid={`kpi-${key}-value`}>{stats[key]}</p>}
      </div>
    ))}
  </div>
);
