import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { RefreshCw, LogOut, CalendarDays, Settings, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getOverview } from "@/lib/admin.functions";
import type { Lead } from "@/lib/lead-types";
import { errMsg } from "@/lib/site-events";
import { Logo } from "@/components/site/Logo";
import { KpiRow } from "@/components/admin/KpiRow";
import { LeadInbox } from "@/components/admin/LeadInbox";
import { LeadDrawer } from "@/components/admin/LeadDrawer";
import { Checklist } from "@/components/admin/Checklist";
import { DailyBrief } from "@/components/admin/DailyBrief";
import { IndustryInsights } from "@/components/admin/IndustryInsights";
import { SettingsDialog } from "@/components/admin/SettingsDialog";

export const Route = createFileRoute("/_authenticated/admin")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Owner Dashboard — Zylo AI Lab" },
      { name: "description", content: "Zylo AI Lab owner dashboard: enquiries, follow-ups and the daily AI brief." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Admin,
});

const OVERVIEW_KEY = ["admin", "overview"];

function Admin() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fetchOverview = useServerFn(getOverview);
  const [selected, setSelected] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { data, error, isFetching, refetch } = useQuery({ queryKey: OVERVIEW_KEY, queryFn: () => fetchOverview() });

  const logout = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    void navigate({ to: "/auth", replace: true });
  };

  const updateLead = (lead: Lead) => {
    queryClient.setQueryData<typeof data>(OVERVIEW_KEY, (d) =>
      d ? { ...d, leads: d.leads.map((l) => (l.id === lead.id ? lead : l)) } : d,
    );
    void refetch();
  };

  if (data && !data.owner) {
    return (
      <div className="grain relative grid min-h-screen place-items-center bg-ink px-5 text-white" data-testid="admin-not-owner">
        <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-white/[0.04] p-8">
          <ShieldAlert className="h-8 w-8 text-aqua" />
          <h1 className="mt-5 text-2xl font-semibold">This account can't open the dashboard</h1>
          <p className="mt-3 text-sm text-slate-300">
            You're signed in as {user.email}, which isn't the owner account for Zylo AI Lab.
          </p>
          <button onClick={logout} className="mt-6 rounded-full bg-aqua px-6 py-2.5 text-sm font-semibold text-ink">
            Sign out
          </button>
        </div>
      </div>
    );
  }

  const loading = !data && isFetching;
  return (
    <div className="min-h-screen bg-slate-50" data-testid="admin-dashboard">
      <header className="sticky top-0 z-40 bg-ink">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
          <Link to="/"><Logo /></Link>
          <div className="flex items-center gap-2">
            <button onClick={() => void refetch()} disabled={isFetching} aria-label="Refresh" data-testid="admin-refresh-btn"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3.5 py-2 text-sm text-white transition-colors duration-200 hover:border-aqua">
              <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} /><span className="hidden sm:inline">Refresh</span>
            </button>
            <button onClick={() => setSettingsOpen(true)} aria-label="Settings" data-testid="admin-settings-btn"
              className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-slate-300 hover:text-white">
              <Settings className="h-4 w-4" /><span className="hidden sm:inline">Settings</span>
            </button>
            <button onClick={logout} aria-label="Log out" data-testid="admin-logout-btn" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-slate-300 hover:text-white">
              <LogOut className="h-4 w-4" /><span className="hidden sm:inline">Log out</span>
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Morning Overview</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">What needs your attention today.</h1>
          </div>
          <p className="flex items-center gap-2 font-mono text-xs text-slate-500" data-testid="admin-date-indicator">
            <CalendarDays className="h-4 w-4 text-aqua" />{data?.stats.date ?? "—"}
          </p>
        </div>
        {error && (
          <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" data-testid="admin-error">
            {errMsg(error)} <button onClick={() => void refetch()} className="font-semibold underline">Retry</button>
          </p>
        )}
        <KpiRow stats={data?.stats} loading={loading} />
        <div className="mt-8 grid gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <LeadInbox leads={data?.leads} loading={loading} onSelect={setSelected} />
            <IndustryInsights leads={data?.leads ?? []} />
          </div>
          <div className="space-y-6 lg:col-span-4">
            {data?.owner && <DailyBrief />}
            <Checklist leads={data?.leads ?? []} onUpdate={updateLead} onSelect={setSelected} />
          </div>
        </div>
      </main>
      <LeadDrawer leadId={selected} onClose={() => setSelected(null)} onUpdate={updateLead} />
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
