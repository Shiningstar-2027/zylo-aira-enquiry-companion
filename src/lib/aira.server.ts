import { streamMessage } from "@lovable.dev/ai-gateway";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";
import { toMessages } from "./lead-mappers";
import type { ChatMsg } from "./lead-types";

const MODEL = "anthropic/claude-sonnet-5-5";

type Turn = { role: "user" | "assistant"; content: string };

/** Streams the model's text, piece by piece. */
export async function* streamText(system: string, messages: Turn[]): AsyncGenerator<string> {
  const stream = await streamMessage({ model: MODEL, max_tokens: 1500, system, messages });
  for await (const event of stream) {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      const text = event.delta.text;
      if (typeof text === "string") yield text;
    }
  }
}

/** Runs the model to the end and returns the whole text. */
export async function generateText(system: string, userText: string): Promise<string> {
  let out = "";
  for await (const piece of streamText(system, [{ role: "user", content: userText }])) out += piece;
  if (!out.trim()) throw new Error("empty response");
  return out;
}

export async function loadConversation(sessionId: string): Promise<{ messages: ChatMsg[]; lead_id: string | null }> {
  const { data, error } = await supabaseAdmin
    .from("conversations").select("messages, lead_id").eq("session_id", sessionId).maybeSingle();
  if (error) throw new Error("Could not load the conversation.");
  return { messages: toMessages(data?.messages), lead_id: data?.lead_id ?? null };
}

export async function storeConversation(sessionId: string, messages: ChatMsg[], leadId: string | null) {
  const { error } = await supabaseAdmin.from("conversations").upsert(
    { session_id: sessionId, messages: messages as unknown as NonNullable<Json>, lead_id: leadId },
    { onConflict: "session_id" },
  );
  if (error) throw new Error("Could not save the conversation.");
}

export type NewLead = {
  name: string; business_name: string; email: string; phone: string; industry: string; service: string;
  description: string; source: "website_form" | "aira" | "audit"; temperature: "Hot" | "Warm" | "Cold";
  conversation_session_id?: string; aira_summary?: Json;
};

export async function insertLead(lead: NewLead): Promise<string> {
  const { data, error } = await supabaseAdmin.from("leads").insert(lead).select("id").single();
  if (error) {
    console.error("insertLead failed", error.message);
    throw new Error("We could not save your enquiry. Please try again.");
  }
  return data.id;
}
