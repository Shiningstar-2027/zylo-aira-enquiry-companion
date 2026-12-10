import type { FollowStatus, LeadSource, Temperature } from "@/lib/lead-types";

const TEMP: Record<Temperature, string> = {
  Hot: "bg-aqua text-ink border-aqua",
  Warm: "bg-aqua/10 text-ink border-aqua/50",
  Cold: "bg-slate-100 text-slate-500 border-slate-200",
};

const STATUS: Record<FollowStatus, string> = {
  New: "bg-ink text-white",
  Contacted: "bg-slate-100 text-ink",
  Pending: "border border-ink/30 text-ink",
  Completed: "bg-aqua/15 text-ink",
};

export const TempBadge = ({ value, testid }: { value: Temperature; testid?: string }) => (
  <span data-testid={testid} className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TEMP[value]}`}>{value}</span>
);

export const StatusBadge = ({ value, testid }: { value: FollowStatus; testid?: string }) => (
  <span data-testid={testid} className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS[value]}`}>{value}</span>
);

const SOURCES: Record<LeadSource, string> = { aira: "Aira", audit: "Free audit", website_form: "Web form" };

export const SourceTag = ({ source }: { source: LeadSource }) => (
  <span className={`inline-block w-fit whitespace-nowrap font-mono text-[10px] uppercase tracking-wider ${source === "audit" ? "rounded bg-aqua/15 px-1.5 font-semibold text-ink" : "text-slate-500"}`} data-testid="lead-source-tag">{SOURCES[source]}</span>
);
