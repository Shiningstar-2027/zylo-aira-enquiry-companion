import type { ChecklistCategory, FollowStatus, Stats, Temperature } from "./lead-types";

const IST_OFFSET_MS = 5.5 * 3600 * 1000;

/** Temperature of a contact-form enquiry: phone + a detailed description is Hot. */
export function formTemperature(e: { phone: string; description: string }): Temperature {
  if (e.phone && e.description.length >= 60) return "Hot";
  if (e.description.length >= 15 || e.phone) return "Warm";
  return "Cold";
}

/** A free-audit request is Hot when a phone number is given, otherwise Warm. */
export const auditTemperature = (phone: string): Temperature => (phone ? "Hot" : "Warm");

/** Aira's lead status maps to the dashboard temperature. */
export const airaTemperature = (status: "New" | "Warm" | "Hot"): Temperature =>
  status === "New" ? "Cold" : status;

/** Start of "today" in India time, as a UTC instant. */
export function istTodayStart(now: Date = new Date()): Date {
  const shifted = new Date(now.getTime() + IST_OFFSET_MS);
  shifted.setUTCHours(0, 0, 0, 0);
  return new Date(shifted.getTime() - IST_OFFSET_MS);
}

export function istDateLabel(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", weekday: "long", day: "2-digit", month: "long", year: "numeric",
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("weekday")}, ${get("day")} ${get("month")} ${get("year")}`;
}

type StatLead = { created_at: string; temperature: string; follow_up_status: string };

export function computeStats(leads: StatLead[], now: Date = new Date()): Stats {
  const start = istTodayStart(now).getTime();
  const open = (l: StatLead) => l.follow_up_status !== "Completed";
  return {
    total: leads.length,
    new_today: leads.filter((l) => new Date(l.created_at).getTime() >= start).length,
    hot: leads.filter((l) => l.temperature === "Hot" && open(l)).length,
    warm: leads.filter((l) => l.temperature === "Warm" && open(l)).length,
    pending: leads.filter(open).length,
    date: istDateLabel(now),
  };
}

/** Changing status to Contacted or Completed counts as having responded. */
export function patchFields(body: { temperature?: Temperature; follow_up_status?: FollowStatus; responded?: boolean }) {
  const fields: { temperature?: Temperature; follow_up_status?: FollowStatus; responded?: boolean } = { ...body };
  if (body.follow_up_status === "Contacted" || body.follow_up_status === "Completed") fields.responded = true;
  return fields;
}

/** What ticking a follow-up checklist item changes on the lead. */
export function checklistFields(
  lead: { follow_up_status: FollowStatus; checklist_done: Record<string, boolean> },
  category: ChecklistCategory,
) {
  const fields: { checklist_done: Record<string, boolean>; responded?: boolean; follow_up_status?: FollowStatus } = {
    checklist_done: { ...lead.checklist_done, [category]: true },
  };
  if (category === "new" || category === "hot" || category === "no_response") {
    fields.responded = true;
    if (lead.follow_up_status === "New") fields.follow_up_status = "Contacted";
  } else if (category === "pending") {
    fields.follow_up_status = "Completed";
    fields.responded = true;
  }
  return fields;
}
