import { useState } from "react";
import { format } from "date-fns";
import { Inbox, ChevronRight } from "lucide-react";
import { TempBadge, StatusBadge, SourceTag } from "./badges";
import type { Lead } from "@/lib/lead-types";

const FILTERS = ["All", "Hot", "Warm", "Cold"];
const fmt = (d: string) => format(new Date(d), "dd MMM, HH:mm");

const Empty = () => (
  <div className="flex flex-col items-center py-16 text-center" data-testid="lead-inbox-empty">
    <span className="grid h-12 w-12 place-items-center rounded-full bg-aqua/10"><Inbox className="h-5 w-5 text-aqua" /></span>
    <p className="mt-4 font-semibold text-ink">No enquiries yet</p>
    <p className="mt-1 max-w-xs text-sm text-slate-500">New leads from your website form and Aira conversations will appear here.</p>
  </div>
);

export const LeadInbox = ({ leads, loading, onSelect }: { leads: Lead[] | undefined; loading: boolean; onSelect: (id: string) => void }) => {
  const [filter, setFilter] = useState("All");
  const list = (leads || []).filter((l) => filter === "All" || l.temperature === filter);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white" data-testid="lead-inbox">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
        <h2 className="text-lg font-semibold text-ink">Lead Inbox</h2>
        <div className="flex gap-1 rounded-full bg-slate-100 p-1">
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)} data-testid={`lead-filter-${f.toLowerCase()}`}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors duration-200 ${filter === f ? "bg-ink text-white" : "text-slate-600"}`}>{f}</button>
          ))}
        </div>
      </div>
      {loading ? (
        <div className="space-y-3 p-5">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />)}</div>
      ) : !list.length ? <Empty /> : (
        <>
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
              <tr className="border-b border-slate-100">
                {["Lead", "Industry", "Service", "Temp", "Received", "Follow-Up", ""].map((h) => <th key={h} className="px-5 py-3 font-medium">{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {list.map((l) => (
                <tr key={l.id} onClick={() => onSelect(l.id)} data-testid={`lead-row-${l.id}`}
                  className="cursor-pointer border-b border-slate-50 transition-colors duration-150 hover:bg-aqua/5">
                  <td className="px-5 py-3.5"><p className="font-semibold text-ink">{l.name}</p><p className="text-xs text-slate-500">{l.business_name || "—"} · <SourceTag source={l.source} /></p></td>
                  <td className="px-5 py-3.5 text-slate-600">{l.industry || "—"}</td>
                  <td className="px-5 py-3.5 text-slate-600">{l.service}</td>
                  <td className="px-5 py-3.5"><TempBadge value={l.temperature} /></td>
                  <td className="px-5 py-3.5 font-mono text-xs text-slate-500">{fmt(l.created_at)}</td>
                  <td className="px-5 py-3.5"><StatusBadge value={l.follow_up_status} /></td>
                  <td className="px-3"><ChevronRight className="h-4 w-4 text-slate-400" /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="divide-y divide-slate-100 md:hidden">
            {list.map((l) => (
              <li key={l.id} onClick={() => onSelect(l.id)} data-testid={`lead-card-${l.id}`} className="flex cursor-pointer items-start justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold text-ink">{l.name}</p>
                  <p className="text-xs text-slate-500">{l.business_name || "—"} · {l.service}</p>
                  <div className="mt-2 flex gap-2"><TempBadge value={l.temperature} /><StatusBadge value={l.follow_up_status} /></div>
                </div>
                <span className="font-mono text-[10px] text-slate-500">{fmt(l.created_at)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
