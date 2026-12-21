import { describe, expect, it } from "vitest";
import { auditSchema, contactDetailsSchema, enquirySchema, submitSchema } from "@/lib/lead-validation";

const valid = {
  name: "Test Visitor", business_name: "Test Business", email: "visitor@example.com",
  phone: "+91 74110 85246", service: "AI Chatbots", goal: "Attract more customers", session_id: "test-session-123",
};

describe("audit diagnostic handoff", () => {
  it("keeps the illustrative estimate with the audit and allows requests without one", () => {
    expect(auditSchema.parse({ ...valid, diagnostic: "Illustrative estimate: 12.5 hours; automation 50%." }).diagnostic).toBe("Illustrative estimate: 12.5 hours; automation 50%.");
    expect(auditSchema.parse(valid).diagnostic).toBe("");
  });
  it("rejects oversized diagnostic content", () => {
    expect(auditSchema.safeParse({ ...valid, diagnostic: "x".repeat(1201) }).success).toBe(false);
  });
});

for (const [name, schema] of Object.entries({ contact: enquirySchema, audit: auditSchema, aira: submitSchema, contactDetails: contactDetailsSchema })) {
  describe(`${name} enquiry requirements`, () => {
    for (const field of ["business_name", "email", "phone"] as const) {
      it(`requires ${field}, rejecting missing, empty and whitespace-only values`, () => {
        const { [field]: removed, ...missing } = valid;
        expect(removed).toBeTruthy();
        expect(schema.safeParse(missing).success).toBe(false);
        expect(schema.safeParse({ ...valid, [field]: "" }).success).toBe(false);
        expect(schema.safeParse({ ...valid, [field]: "   " }).success).toBe(false);
      });
    }
    it("rejects an invalid email address", () => {
      expect(schema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
    });
    it("accepts all required contact details and trims surrounding whitespace", () => {
      const parsed = schema.parse({ ...valid, business_name: " Test Business ", email: " visitor@example.com ", phone: " +91 74110 85246 " });
      expect(parsed).toMatchObject({ business_name: valid.business_name, email: valid.email, phone: valid.phone });
    });
  });
}
