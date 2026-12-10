import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { assertOwner } from "./admin.server";
import { generateText } from "./aira.server";
import { BRIEF_SYSTEM, fallbackBrief, parseJsonObject, type BriefData } from "./aira-knowledge";
import { toBrief, toLead, toMessages } from "./lead-mappers";
import { checklistFields, computeStats, patchFields } from "./lead-rules";
import type { Brief, ChatMsg, Lead, Stats } from "./lead-types";

const leadId = z.uuid();

export const getOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ owner: boolean; stats: Stats; leads: Lead[] }> => {
    const { data: isOwner } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (isOwner !== true) return { owner: false, stats: computeStats([]), leads: [] };
    const { data, error } = await context.supabase
      .from("leads").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) throw new Error("Could not load leads.");
    const leads = data.map(toLead);
    return { owner: true, stats: computeStats(leads), leads };
  });

export const getLeadDetail = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: leadId }).parse(d))
  .handler(async ({ data, context }): Promise<{ lead: Lead; conversation: ChatMsg[] }> => {
    await assertOwner(context.supabase, context.userId);
    const { data: row, error } = await context.supabase.from("leads").select("*").eq("id", data.id).maybeSingle();
    if (error || !row) throw new Error("Lead not found");
    const lead = toLead(row);
    let conversation: ChatMsg[] = [];
    if (lead.conversation_session_id) {
      const { data: conv } = await context.supabase
        .from("conversations").select("messages").eq("session_id", lead.conversation_session_id).maybeSingle();
      conversation = toMessages(conv?.messages);
    }
    return { lead, conversation };
  });

const patchSchema = z.object({
  id: leadId,
  temperature: z.enum(["Hot", "Warm", "Cold"]).optional(),
  follow_up_status: z.enum(["New", "Contacted", "Pending", "Completed"]).optional(),
});

export const patchLead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => patchSchema.parse(d))
  .handler(async ({ data, context }): Promise<Lead> => {
    await assertOwner(context.supabase, context.userId);
    const fields = patchFields({
      ...(data.temperature ? { temperature: data.temperature } : {}),
      ...(data.follow_up_status ? { follow_up_status: data.follow_up_status } : {}),
    });
    const { data: row, error } = await context.supabase
      .from("leads").update(fields).eq("id", data.id).select("*").single();
    if (error) throw new Error("Lead not found");
    return toLead(row);
  });

export const addLeadNote = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: leadId, text: z.string().trim().min(1).max(500) }).parse(d))
  .handler(async ({ data, context }): Promise<Lead> => {
    await assertOwner(context.supabase, context.userId);
    const { data: current, error: readError } = await context.supabase
      .from("leads").select("*").eq("id", data.id).maybeSingle();
    if (readError || !current) throw new Error("Lead not found");
    const notes = [...toLead(current).notes, { text: data.text, created_at: new Date().toISOString() }];
    const { data: row, error } = await context.supabase
      .from("leads").update({ notes: notes as unknown as NonNullable<Json> }).eq("id", data.id).select("*").single();
    if (error) throw new Error("Could not save the note.");
    return toLead(row);
  });

export const completeChecklistItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ id: leadId, category: z.enum(["new", "hot", "pending", "no_response", "recent"]) }).parse(d),
  )
  .handler(async ({ data, context }): Promise<Lead> => {
    await assertOwner(context.supabase, context.userId);
    const { data: current, error: readError } = await context.supabase
      .from("leads").select("*").eq("id", data.id).maybeSingle();
    if (readError || !current) throw new Error("Lead not found");
    const fields = checklistFields(toLead(current), data.category);
    const { data: row, error } = await context.supabase
      .from("leads").update(fields).eq("id", data.id).select("*").single();
    if (error) throw new Error("Could not update the checklist.");
    return toLead(row);
  });

const DEMO_LEADS = [
  { name: "Dr. Ananya Rao", business_name: "SmileCraft Dental (sample)", industry: "Healthcare & Dental Clinics", service: "AI Voice Agent",
    temperature: "Hot", follow_up_status: "New", phone: "+91 98XXX XXXXX", email: "", description: "Missing calls during peak clinic hours." },
  { name: "Rahul Mehta", business_name: "UrbanNest Realty (sample)", industry: "Real Estate", service: "Workflow Automation",
    temperature: "Warm", follow_up_status: "Pending", phone: "", email: "rahul@example.com", description: "Manual lead follow-ups." },
];

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const s = (v: unknown) => (typeof v === "string" ? v : "");

function readBrief(raw: Record<string, unknown>): BriefData {
  const p = raw["priority_lead"];
  const f = raw["follow_up"];
  if (typeof raw["snapshot"] !== "string" || typeof raw["recommended_action"] !== "string" || !isObj(p) || !isObj(f)) {
    throw new Error("brief is missing a section");
  }
  return {
    snapshot: raw["snapshot"], recommended_action: raw["recommended_action"],
    priority_lead: { name: s(p["name"]), business: s(p["business"]), reason: s(p["reason"]) },
    follow_up: { channel: s(f["channel"]), recipient: s(f["recipient"]), message: s(f["message"]) },
  };
}

export const generateBrief = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Brief> => {
    await assertOwner(context.supabase, context.userId);
    const { data: rows, error } = await context.supabase
      .from("leads").select("*").order("created_at", { ascending: false }).limit(1000);
    if (error) throw new Error("Could not load leads.");
    const leads = rows.map(toLead);
    const isDemo = leads.length === 0;
    const now = new Date().toISOString();
    const leadData = isDemo
      ? DEMO_LEADS.map((d) => ({ ...d, created_at: now }))
      : leads.slice(0, 40).map((l) => ({
          name: l.name, business_name: l.business_name, industry: l.industry, service: l.service,
          temperature: l.temperature, follow_up_status: l.follow_up_status, responded: l.responded,
          phone: l.phone, email: l.email, description: l.description, created_at: l.created_at,
          source: l.source, notes: l.notes.slice(-3).map((n) => n.text),
        }));
    const stats = computeStats(isDemo ? leadData : leads);
    let brief: BriefData;
    let mode = "ai";
    try {
      const payload = JSON.stringify({ today: stats.date, stats, leads: leadData });
      brief = readBrief(parseJsonObject(await generateText(BRIEF_SYSTEM, payload)));
    } catch (e) {
      console.warn("Brief AI unavailable, using fallback:", e instanceof Error ? e.message : e);
      brief = fallbackBrief(leadData, stats);
      mode = "fallback";
    }
    const { data: saved, error: saveError } = await context.supabase
      .from("briefs").insert({ ...brief, is_demo: isDemo, mode }).select("*").single();
    if (saveError) throw new Error("Could not save the brief.");
    return toBrief(saved);
  });

export const getLatestBrief = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<Brief | null> => {
    await assertOwner(context.supabase, context.userId);
    const { data } = await context.supabase
      .from("briefs").select("*").order("created_at", { ascending: false }).limit(1).maybeSingle();
    return data ? toBrief(data) : null;
  });
