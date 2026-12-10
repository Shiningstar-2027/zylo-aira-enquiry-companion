import { BarChart3, Target } from "lucide-react";
import { INDUSTRIES } from "@/lib/content";
import type { Lead } from "@/lib/lead-types";

const KEYWORDS: [string, string[]][] = [
  ["Healthcare & Dental Clinics", ["dental", "dentist", "clinic", "hospital", "health", "medical"]],
  ["E-commerce & D2C", ["commerce", "d2c", "store", "shop", "retail"]],
  ["Real Estate", ["real estate", "property", "realty"]],
  ["Education & EdTech", ["educat", "edtech", "school", "coaching", "institute"]],
  ["Hospitality", ["hospitality", "hotel", "restaurant", "cafe", "resort"]],
  ["Professional Services", ["professional", "legal", "law", "accounting"]],
  ["B2B Consultancies", ["b2b", "consult"]],
  ["Growing Businesses & Startups", ["startup", "growing"]],
];

const normalise = (raw: string) => {
  const t = (raw || "").trim().toLowerCase();
  if (!t) return "Not specified";
  const exact = INDUSTRIES.find((i) => i.name.toLowerCase() === t);
  if (exact) return exact.name;
  const hit = KEYWORDS.find(([, kws]) => kws.some((k) => t.includes(k)));
  return hit ? hit[0] : "Other";
};

export const IndustryInsights = ({ leads }: { leads: Lead[] }) => {
  const counts = leads.reduce<Record<string, number>>((m, l) => {
    const k = normalise(l.industry);
    m[k] = (m[k] ?? 0) + 1;
    return m;
  }, {});
  const rows = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const top = rows.find(([k]) => k !== "Not specified" && k !== "Other");
  const max = rows[0]?.[1] || 1;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5" data-testid="industry-insights">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-ink"><BarChart3 className="h-5 w-5 text-aqua" />Industry Insights</h2>
      {!rows.length ? (
        <p className="mt-4 text-sm text-slate-500" data-testid="industry-insights-empty">Once enquiries arrive, you'll see which industries reach out most.</p>
      ) : (
        <>
          {top && (
            <div className="mt-4 flex items-start gap-3 rounded-xl bg-ink p-4 text-white" data-testid="industry-top-focus">
              <Target className="mt-0.5 h-5 w-5 shrink-0 text-aqua" />
              <div>
                <p className="font-mono text-[10px] uppercase tracking-widest text-aqua">Suggested first focus</p>
                <p className="mt-1 font-semibold">{top[0]}</p>
                <p className="text-xs text-slate-300">{top[1]} of {leads.length} enquiries ({Math.round((top[1] / leads.length) * 100)}%)</p>
              </div>
            </div>
          )}
          <ul className="mt-4 space-y-3">
            {rows.map(([name, n], i) => (
              <li key={name} data-testid={`industry-row-${i}`}>
                <div className="flex justify-between text-sm"><span className="text-ink">{name}</span><span className="font-mono text-xs text-slate-500" data-testid={`industry-count-${i}`}>{n}</span></div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className={`h-full rounded-full ${top && name === top[0] ? "bg-aqua" : "bg-ink/70"}`} style={{ width: `${(n / max) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
