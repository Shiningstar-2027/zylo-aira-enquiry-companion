import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { format } from "date-fns";
import { Loader2, CheckCircle2, Mail, Phone } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { errMsg } from "@/lib/site-events";
import { addLeadNote, getLeadDetail, patchLead } from "@/lib/admin.functions";
import type { AiraSummary as Summary, ChatMsg, FollowStatus, Lead, Temperature } from "@/lib/lead-types";
import { SourceTag } from "./badges";
import { ZSelect } from "@/components/site/ZSelect";

const sel = "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-hidden focus:border-aqua";

const Info = ({ label, value }: { label: string; value: string }) => (
  <div><p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{label}</p><p className="mt-0.5 text-sm text-ink">{value || "—"}</p></div>
);

const AiraSummary = ({ s }: { s: Summary }) => (
  <div className="rounded-xl border border-aqua/40 bg-aqua/5 p-4" data-testid="lead-aira-summary">
    <p className="font-mono text-[10px] uppercase tracking-widest text-ink">Aira conversation summary · {s.lead_status}</p>
    <div className="mt-3 space-y-2.5 text-sm">
      <Info label="Challenge" value={s.challenge} />
      <Info label="Recommended solution" value={s.recommended_solution} />
      <Info label="Potential services" value={(s.potential_services || []).join(", ")} />
      <Info label="Next recommended action" value={s.next_action} />
    </div>
  </div>
);

type Detail = { lead: Lead; conversation: ChatMsg[] };
type Patch = { temperature?: Temperature; follow_up_status?: FollowStatus };

export const LeadDrawer = ({ leadId, onClose, onUpdate }: { leadId: string | null; onClose: () => void; onUpdate: (lead: Lead) => void }) => {
  const fetchLead = useServerFn(getLeadDetail);
  const savePatch = useServerFn(patchLead);
  const saveNote = useServerFn(addLeadNote);
  const [data, setData] = useState<Detail | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!leadId) return;
    setData(null);
    fetchLead({ data: { id: leadId } }).then(setData).catch((e: unknown) => toast.error(errMsg(e)));
  }, [leadId, fetchLead]);

  const apply = (lead: Lead) => { setData((d) => (d ? { ...d, lead } : d)); onUpdate(lead); };
  const patch = async (body: Patch) => {
    if (!leadId) return;
    try { apply(await savePatch({ data: { id: leadId, ...body } })); toast.success("Lead updated"); }
    catch (e) { toast.error(errMsg(e)); }
  };
  const addNote = async () => {
    if (!note.trim() || !leadId) return;
    setBusy(true);
    try { apply(await saveNote({ data: { id: leadId, text: note } })); setNote(""); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };

  const l = data?.lead;
  return (
    <Sheet open={Boolean(leadId)} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-lg" data-testid="lead-detail-drawer">
        {!l ? <div className="grid h-full place-items-center"><Loader2 className="h-6 w-6 animate-spin text-aqua" /></div> : (
          <div className="space-y-6">
            <SheetHeader className="text-left">
              <SourceTag source={l.source} />
              <SheetTitle className="font-display text-2xl" data-testid="lead-detail-name">{l.name}</SheetTitle>
              <SheetDescription>{l.business_name || "—"} · received {format(new Date(l.created_at), "dd MMM yyyy, HH:mm")}</SheetDescription>
            </SheetHeader>
            <div className="flex flex-wrap gap-2 text-sm">
              {l.email && <a href={`mailto:${l.email}`} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1"><Mail className="h-3.5 w-3.5" />{l.email}</a>}
              {l.phone && <a href={`tel:${l.phone}`} className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1"><Phone className="h-3.5 w-3.5" />{l.phone}</a>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Info label="Industry" value={l.industry} />
              <Info label="Service interested in" value={l.service} />
            </div>
            {l.description && <Info label="Description / challenge" value={l.description} />}
            {l.aira_summary && <AiraSummary s={l.aira_summary} />}
            <div className="grid grid-cols-2 gap-3">
              <div className="text-xs text-slate-500">Lead temperature
                <div className="mt-1"><ZSelect theme="light" value={l.temperature} onChange={(v) => patch({ temperature: v as Temperature })} options={["Hot", "Warm", "Cold"]} testid="lead-temperature-select" /></div>
              </div>
              <div className="text-xs text-slate-500">Follow-up status
                <div className="mt-1"><ZSelect theme="light" value={l.follow_up_status} onChange={(v) => patch({ follow_up_status: v as FollowStatus })} options={["New", "Contacted", "Pending", "Completed"]} testid="lead-status-select" /></div>
              </div>
            </div>
            {l.follow_up_status !== "Completed" && (
              <button onClick={() => patch({ follow_up_status: "Completed" })} data-testid="lead-mark-complete-btn"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink py-2.5 text-sm font-semibold text-white">
                <CheckCircle2 className="h-4 w-4 text-aqua" /> Mark follow-up completed
              </button>
            )}
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Internal notes</p>
              <ul className="mt-2 space-y-2" data-testid="lead-notes-list">
                {l.notes.map((n, i) => (
                  <li key={i} className="rounded-lg bg-slate-50 px-3 py-2 text-sm"><p>{n.text}</p><p className="mt-1 font-mono text-[10px] text-slate-400">{format(new Date(n.created_at), "dd MMM, HH:mm")}</p></li>
                ))}
              </ul>
              <div className="mt-2 flex gap-2">
                <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} aria-label="Add a short note" placeholder="Add a short note" className={sel} data-testid="lead-note-input" onKeyDown={(e) => e.key === "Enter" && addNote()} />
                <button onClick={addNote} disabled={busy || !note.trim()} data-testid="lead-add-note-btn" className="rounded-lg bg-aqua px-4 text-sm font-semibold text-ink disabled:opacity-50">Add</button>
              </div>
            </div>
            {data && data.conversation.length > 0 && (
              <details className="rounded-xl border border-slate-200 p-4" data-testid="lead-conversation">
                <summary className="cursor-pointer text-sm font-semibold">View full Aira conversation ({data.conversation.length} messages)</summary>
                <div className="mt-3 space-y-2">
                  {data.conversation.map((m, i) => (
                    <p key={i} className={`rounded-lg px-3 py-2 text-xs ${m.role === "user" ? "bg-ink text-white" : "bg-slate-100"}`}><b className="font-mono">{m.role === "user" ? "Visitor" : "Aira"}:</b> {m.content}</p>
                  ))}
                </div>
              </details>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
