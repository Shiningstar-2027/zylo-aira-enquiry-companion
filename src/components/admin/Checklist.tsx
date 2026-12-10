import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { errMsg } from "@/lib/site-events";
import { completeChecklistItem } from "@/lib/admin.functions";
import type { ChecklistCategory, Lead } from "@/lib/lead-types";

const H48 = 48 * 3600 * 1000;
const CATS: { key: ChecklistCategory; label: string; match: (l: Lead) => boolean }[] = [
  { key: "hot", label: "Hot leads requiring immediate attention", match: (l) => l.temperature === "Hot" && l.follow_up_status !== "Completed" },
  { key: "new", label: "New leads to contact", match: (l) => l.follow_up_status === "New" },
  { key: "pending", label: "Pending follow-ups", match: (l) => ["Pending", "Contacted"].includes(l.follow_up_status) },
  { key: "no_response", label: "Enquiries without a response", match: (l) => !l.responded },
  { key: "recent", label: "Recently received (48h)", match: (l) => Date.now() - new Date(l.created_at).getTime() < H48 },
];

type ItemProps = { lead: Lead; cat: ChecklistCategory; onDone: (lead: Lead) => void; onSelect: (id: string) => void };

const Item = ({ lead, cat, onDone, onSelect }: ItemProps) => {
  const complete = useServerFn(completeChecklistItem);
  const [busy, setBusy] = useState(false);
  const done = Boolean(lead.checklist_done?.[cat]);
  const click = async () => {
    if (done) return;
    setBusy(true);
    try { onDone(await complete({ data: { id: lead.id, category: cat } })); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <li className="flex items-center gap-3 py-2" data-testid={`checklist-item-${cat}-${lead.id}`}>
      <button onClick={click} disabled={busy || done} aria-label="Mark complete" data-testid={`checklist-toggle-${cat}-${lead.id}`}
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors duration-200 ${done ? "border-aqua bg-aqua text-ink" : "border-slate-300 hover:border-aqua"}`}>
        {done && <Check className="h-3.5 w-3.5" />}
      </button>
      <button onClick={() => onSelect(lead.id)} className={`flex-1 truncate text-left text-sm ${done ? "text-slate-400 line-through" : "text-ink"}`}>
        {lead.name} <span className="text-slate-400">· {lead.service}</span>
      </button>
    </li>
  );
};

export const Checklist = ({ leads, onUpdate, onSelect }: { leads: Lead[]; onUpdate: (lead: Lead) => void; onSelect: (id: string) => void }) => {
  const groups = CATS.map((c) => ({ ...c, items: leads.filter((l) => c.match(l) || l.checklist_done?.[c.key]) }));
  const open = groups.reduce((n, g) => n + g.items.filter((l) => !l.checklist_done?.[g.key]).length, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5" data-testid="follow-up-checklist">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink"><ListChecks className="h-5 w-5 text-aqua" />Follow-Up Checklist</h2>
        <span className="rounded-full bg-ink px-2.5 py-0.5 font-mono text-xs text-white" data-testid="checklist-open-count">{open} open</span>
      </div>
      {!leads.length ? <p className="mt-4 text-sm text-slate-500" data-testid="checklist-empty">Nothing to follow up yet. Items appear as enquiries arrive.</p> : (
        <div className="mt-4 space-y-5">
          {groups.map((g) => (
            <div key={g.key} data-testid={`checklist-group-${g.key}`}>
              <p className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-500">
                {g.label}<span className={g.items.some((l) => !l.checklist_done?.[g.key]) ? "text-ink" : "text-aqua"}>{g.items.length}</span>
              </p>
              {g.items.length ? (
                <ul className="mt-1 divide-y divide-slate-50">{g.items.slice(0, 6).map((l) => <Item key={l.id} lead={l} cat={g.key} onDone={onUpdate} onSelect={onSelect} />)}</ul>
              ) : <p className="mt-1 text-xs text-slate-400">All clear</p>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
