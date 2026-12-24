import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { loadConversation, storeConversation, streamText } from "@/lib/aira.server";
import { AIRA_SYSTEM, fallbackReply } from "@/lib/aira-knowledge";
import type { ChatMsg } from "@/lib/lead-types";

const bodySchema = z.object({ session_id: z.string().min(8).max(64), message: z.string().trim().min(1).max(2000) });

// Called by the Aira chat widget on the website; streams the reply as server-sent events.
export const Route = createFileRoute("/api/aira/chat")({
  staticData: { sitemap: false },
  server: {
    handlers: {
      POST: async ({ request }) => {
        const parsed = bodySchema.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return Response.json({ error: "Invalid message" }, { status: 400 });
        const { session_id, message } = parsed.data;
        const conv = await loadConversation(session_id);
        const now = () => new Date().toISOString();
        const messages: ChatMsg[] = [...conv.messages, { role: "user", content: message, mode: "ai", created_at: now() }];
        const history = messages.slice(-21).map((m) => ({ role: m.role, content: m.content }));
        const encoder = new TextEncoder();

        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (event: Record<string, unknown>) =>
              controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
            let text = "";
            let mode = "ai";
            try {
              for await (const piece of streamText(AIRA_SYSTEM, history)) {
                text += piece;
                send({ type: "delta", content: piece });
              }
              if (!text.trim()) throw new Error("empty response");
            } catch (e) {
              console.warn("Aira AI unavailable, using fallback:", e instanceof Error ? e.message : e);
              mode = "fallback";
              text = fallbackReply(messages.filter((m) => m.role === "user").map((m) => m.content));
              send({ type: "reset" });
              send({ type: "delta", content: text });
            }
            try {
              messages.push({ role: "assistant", content: text, mode, created_at: now() });
              await storeConversation(session_id, messages, conv.lead_id);
            } catch (e) {
              console.error("Could not save Aira conversation", e instanceof Error ? e.message : e);
            }
            send({ type: "done", mode });
            controller.close();
          },
        });

        return new Response(stream, {
          headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache, no-store" },
        });
      },
    },
  },
});
