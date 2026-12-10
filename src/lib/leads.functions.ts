import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { insertLead, loadConversation, storeConversation, generateText } from "./aira.server";
import { EMAIL_RE, SUMMARY_SYSTEM, fallbackSummary, parseJsonObject } from "./aira-knowledge";
import { airaTemperature, auditTemperature, formTemperature } from "./lead-rules";
import type { LeadSummary } from "./lead-types";

const sessionId = z.string().min(8).max(64);

const enquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  business_name: z.string().trim().max(160).default(""),
  email: z.email().max(200),
  phone: z.string().trim().max(40).default(""),
  industry: z.string().max(80).default(""),
  service: z.string().min(1).max(80),
  description: z.string().max(2000).default(""),
});

export const submitEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => enquirySchema.parse(d))
  .handler(async ({ data }) => {
    const id = await insertLead({ ...data, source: "website_form", temperature: formTemperature(data) });
    return { id, ok: true };
  });

const auditSchema = z.object({
  name: z.string().trim().min(1).max(120),
  business_name: z.string().trim().min(1).max(160),
  email: z.email().max(200),
  phone: z.string().trim().max(40).default(""),
  industry: z.string().max(80).default(""),
  website: z.string().trim().max(300).default(""),
  goal: z.string().min(1).max(80),
});

export const submitAuditRequest = createServerFn({ method: "POST" })
  .inputValidator((d) => auditSchema.parse(d))
  .handler(async ({ data }) => {
    const description =
      `Free AI Growth Audit request. Main goal: ${data.goal}.` + (data.website ? ` Website/social: ${data.website}` : "");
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

const submitSchema = z.object({
  session_id: sessionId,
  name: z.string().trim().min(1).max(120),
  business_name: z.string().max(160).default(""),
  email: z.string().trim().max(200).default(""),
  phone: z.string().trim().max(40).default(""),
  industry: z.string().max(120).default(""),
  service_interested: z.string().max(120).default(""),
  challenge: z.string().max(2000).default(""),
  recommended_solution: z.string().max(2000).default(""),
  potential_services: z.array(z.string().max(120)).max(20).default([]),
  lead_status: z.enum(["New", "Warm", "Hot"]).default("New"),
  next_action: z.string().max(1000).default(""),
});

export const submitAiraEnquiry = createServerFn({ method: "POST" })
  .inputValidator((d) => submitSchema.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean; error: string | null }> => {
    if (!data.email && !data.phone) return { ok: false, error: "Please share an email or phone/WhatsApp number" };
    if (data.email && !new RegExp(`^${EMAIL_RE.source}$`).test(data.email)) {
      return { ok: false, error: "Please enter a valid email address" };
    }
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
