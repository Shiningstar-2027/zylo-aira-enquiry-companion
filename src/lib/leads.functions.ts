import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { insertLead, loadConversation, storeConversation, generateText } from "./aira.server";
import { SUMMARY_SYSTEM, fallbackSummary, parseJsonObject } from "./aira-knowledge";
import { airaTemperature, auditTemperature, formTemperature } from "./lead-rules";
import { enquirySchema, auditSchema, submitSchema } from "./lead-validation";
import type { LeadSummary } from "./lead-types";

const sessionId = z.string().min(8).max(64);

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    const id = await insertLead({ ...data, source: "website_form", temperature: formTemperature(data) });
    return { id, ok: true };
  });

export const submitAuditRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => auditSchema.parse(d))
  .handler(async ({ data }) => {
    const description =
      `Free AI Growth Audit request. Main goal: ${data.goal}.` + (data.website ? ` Website/social: ${data.website}` : "") + (data.diagnostic ? `\n${data.diagnostic}` : "");
    const id = await insertLead({
      name: data.name, business_name: data.business_name, email: data.email, phone: data.phone,
      industry: data.industry, service: "Free AI Growth Audit", description, source: "audit",
      temperature: auditTemperature(data.phone),
    });
    return { id, ok: true };
  });

export const getAiraConversation = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ session_id: sessionId }).parse(d))
  .handler(async ({ data }) => {
    const conv = await loadConversation(data.session_id);
    return { messages: conv.messages, submitted: Boolean(conv.lead_id) };
  });

const text = (v: unknown, fallback: string) => (typeof v === "string" ? v : fallback);

export const getAiraSummary = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ session_id: sessionId }).parse(d))
  .handler(async ({ data }): Promise<{ summary: LeadSummary | null; mode: string; error: string | null }> => {
    const conv = await loadConversation(data.session_id);
    const userTexts = conv.messages.filter((m) => m.role === "user").map((m) => m.content);
    if (!userTexts.length) return { summary: null, mode: "ai", error: "Start a conversation with Aira first" };
    const base = fallbackSummary([]);
    let mode = "ai";
    let summary: LeadSummary;
    try {
      const transcript = conv.messages.map((m) => `${m.role.toUpperCase()}: ${m.content}`).join("\n");
      const raw = parseJsonObject(await generateText(SUMMARY_SYSTEM, transcript));
      const status = raw["lead_status"];
      const services = raw["potential_services"];
      summary = {
        name: text(raw["name"], base.name),
        business_name: text(raw["business_name"], base.business_name),
        industry: text(raw["industry"], base.industry),
        email: text(raw["email"], base.email),
        phone: text(raw["phone"], base.phone),
        challenge: text(raw["challenge"], base.challenge),
        recommended_solution: text(raw["recommended_solution"], base.recommended_solution),
        potential_services: Array.isArray(services) ? services.filter((s): s is string => typeof s === "string") : [],
        service_interested: text(raw["service_interested"], base.service_interested),
        lead_status: status === "Hot" || status === "Warm" ? status : "New",
        next_action: text(raw["next_action"], base.next_action),
      };
    } catch (e) {
      console.warn("Summary AI unavailable, using fallback:", e instanceof Error ? e.message : e);
      summary = fallbackSummary(userTexts);
      mode = "fallback";
    }
    return { summary, mode, error: null };
  });

export const submitAiraEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => submitSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean; error: string | null }> => {
    const conv = await loadConversation(data.session_id);
    const id = await insertLead({
      name: data.name, business_name: data.business_name, email: data.email, phone: data.phone,
      industry: data.industry,
      service: data.service_interested || data.potential_services[0] || "Other",
      description: data.challenge, source: "aira", temperature: airaTemperature(data.lead_status),
      conversation_session_id: data.session_id,
      aira_summary: {
        business: data.business_name, industry: data.industry, challenge: data.challenge,
        recommended_solution: data.recommended_solution, potential_services: data.potential_services,
        lead_status: data.lead_status, next_action: data.next_action,
      },
    });
    await storeConversation(data.session_id, conv.messages, id);
    return { ok: true, error: null };
  });
