import type { AiraSummary, Brief, ChatMsg, FollowStatus, Lead, LeadSource, Note, Temperature } from "./lead-types";

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = "") => (typeof v === "string" ? v : fallback);
const strList = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

export function toNotes(v: unknown): Note[] {
  if (!Array.isArray(v)) return [];
  return v.filter(isObj).map((n) => ({ text: str(n["text"]), created_at: str(n["created_at"]) }));
}

export function toMessages(v: unknown): ChatMsg[] {
  if (!Array.isArray(v)) return [];
  return v.filter(isObj).map((m) => ({
    role: m["role"] === "user" ? "user" : "assistant",
    content: str(m["content"]),
    mode: str(m["mode"], "ai"),
    created_at: str(m["created_at"]),
  }));
}

function toSummary(v: unknown): AiraSummary | null {
  if (!isObj(v)) return null;
  return {
    business: str(v["business"]), industry: str(v["industry"]), challenge: str(v["challenge"]),
    recommended_solution: str(v["recommended_solution"]), potential_services: strList(v["potential_services"]),
    lead_status: str(v["lead_status"], "New"), next_action: str(v["next_action"]),
  };
}

function toChecklist(v: unknown): Record<string, boolean> {
  if (!isObj(v)) return {};
  return Object.fromEntries(Object.entries(v).map(([k, val]) => [k, val === true]));
}

export type LeadRow = {
  id: string; name: string; business_name: string; email: string; phone: string; industry: string;
  service: string; description: string; source: string; temperature: string; follow_up_status: string;
  responded: boolean; checklist_done: unknown; notes: unknown; conversation_session_id: string | null;
  aira_summary: unknown; created_at: string; updated_at: string;
};

export function toLead(r: LeadRow): Lead {
  return {
    id: r.id, name: r.name, business_name: r.business_name, email: r.email, phone: r.phone,
    industry: r.industry, service: r.service, description: r.description,
    source: (["website_form", "aira", "audit"].includes(r.source) ? r.source : "website_form") as LeadSource,
    temperature: (["Hot", "Warm", "Cold"].includes(r.temperature) ? r.temperature : "Warm") as Temperature,
    follow_up_status: (["New", "Contacted", "Pending", "Completed"].includes(r.follow_up_status) ? r.follow_up_status : "New") as FollowStatus,
    responded: r.responded, checklist_done: toChecklist(r.checklist_done), notes: toNotes(r.notes),
    conversation_session_id: r.conversation_session_id, aira_summary: toSummary(r.aira_summary),
    created_at: r.created_at, updated_at: r.updated_at,
  };
}

export type BriefRow = {
  id: string; snapshot: string; priority_lead: unknown; recommended_action: string; follow_up: unknown;
  is_demo: boolean; mode: string; created_at: string;
};

export function toBrief(r: BriefRow): Brief {
  const p = isObj(r.priority_lead) ? r.priority_lead : {};
  const f = isObj(r.follow_up) ? r.follow_up : {};
  return {
    id: r.id, snapshot: r.snapshot, recommended_action: r.recommended_action, is_demo: r.is_demo, mode: r.mode,
    created_at: r.created_at,
    priority_lead: { name: str(p["name"]), business: str(p["business"]), reason: str(p["reason"]) },
    follow_up: { channel: str(f["channel"]), recipient: str(f["recipient"]), message: str(f["message"]) },
  };
}
