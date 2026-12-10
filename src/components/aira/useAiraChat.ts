import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getAiraConversation } from "@/lib/leads.functions";

const SESSION_KEY = "zylo_aira_session";
export const GREETING =
  "Hi! I'm Aira, Zylo AI Lab's AI assistant. Tell me a little about your business and what you're looking to improve. I'll help you explore the right AI solution.";

export type UiMessage = { role: "user" | "assistant"; content: string; mode?: string };

const newSession = () => {
  const id = crypto.randomUUID();
  localStorage.setItem(SESSION_KEY, id);
  return id;
};

type ChatEvent = { type?: string; content?: string; mode?: string };

export function useAiraChat() {
  // The session lives in the browser, so it is read after the page has loaded.
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const loadConversation = useServerFn(getAiraConversation);

  useEffect(() => {
    setSessionId(localStorage.getItem(SESSION_KEY) ?? newSession());
  }, []);

  useEffect(() => {
    if (!sessionId) return;
    loadConversation({ data: { session_id: sessionId } })
      .then((data) => {
        setMessages(data.messages);
        setSubmitted(data.submitted);
        setFallback(data.messages.some((m) => m.mode === "fallback"));
      })
      .catch(() => {});
  }, [sessionId, loadConversation]);

  const send = useCallback(async (text: string) => {
    if (!sessionId) return;
    setError("");
    setStreaming(true);
    setMessages((m) => [...m, { role: "user", content: text }, { role: "assistant", content: "" }]);
    const patchLast = (fn: (last: UiMessage) => UiMessage) =>
      setMessages((m) => {
        const last = m.at(-1);
        return last ? [...m.slice(0, -1), fn(last)] : m;
      });
    try {
      const res = await fetch("/api/aira/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId, message: text }),
      });
      if (!res.ok || !res.body) throw new Error("Aira is unavailable right now.");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() ?? "";
        for (const p of parts) {
          if (!p.startsWith("data: ")) continue;
          const ev = JSON.parse(p.slice(6)) as ChatEvent;
          const piece = ev.content ?? "";
          if (ev.type === "delta") patchLast((l) => ({ ...l, content: l.content + piece }));
          if (ev.type === "reset") patchLast((l) => ({ ...l, content: "" }));
          if (ev.type === "done" && ev.mode === "fallback") {
            setFallback(true);
            patchLast((l) => ({ ...l, mode: "fallback" }));
          }
        }
      }
    } catch (e) {
      setMessages((m) => m.slice(0, -1));
      setError(e instanceof Error && e.message ? e.message : "Connection problem. Please try again.");
    } finally {
      setStreaming(false);
    }
  }, [sessionId]);

  const reset = () => {
    setMessages([]);
    setSubmitted(false);
    setFallback(false);
    setSessionId(newSession());
  };

  return { sessionId, messages, streaming, fallback, submitted, setSubmitted, error, send, reset };
}
