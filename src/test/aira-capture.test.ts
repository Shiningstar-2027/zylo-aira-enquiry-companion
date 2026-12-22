import { describe, expect, it } from "vitest";
import { ENQUIRY_CTA, enquiryReady, fallbackReply } from "@/lib/aira-knowledge";

describe("Aira lead capture", () => {
  it("opens capture after the first completed answer", () => {
    expect(enquiryReady([{ role: "user", content: "Clinic voice agent?" }, { role: "assistant", content: "Yes, we can help." }], false)).toBe(true);
  });
  it("does not open capture during the greeting or a streaming reply", () => {
    expect(enquiryReady([], false)).toBe(false);
    expect(enquiryReady([{ role: "assistant", content: "Hello" }], false)).toBe(false);
    expect(enquiryReady([{ role: "user", content: "Hello" }, { role: "assistant", content: "" }], false)).toBe(false);
    expect(enquiryReady([{ role: "user", content: "Hello" }, { role: "assistant", content: "Partial reply" }], true)).toBe(false);
  });
  it.each(["Clinic appointments", "website", "manual workflows", "Hello", "visitor@example.com"])("fallback is concise and directs %s to the form without probing", (question) => {
    const reply = fallbackReply([question]);
    expect(reply.endsWith(ENQUIRY_CTA)).toBe(true);
    expect(reply).not.toContain("?");
    expect(reply.split(/(?<=[.!])\s+/)).toHaveLength(2);
    expect(reply.split(/\s+/).length).toBeLessThan(55);
  });
});