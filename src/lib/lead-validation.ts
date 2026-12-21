import { z } from "zod";

const requiredContactFields = {
  business_name: z.string().trim().min(1, "Please enter your business name.").max(160),
  email: z.string().trim().max(200).pipe(z.email({ message: "Please enter a valid email address." })),
  phone: z.string().trim().min(1, "Please enter your phone/contact number.").max(40),
};

export const contactDetailsSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(120),
  ...requiredContactFields,
});

export const enquirySchema = z.object({
  name: z.string().trim().min(1).max(120),
  business_name: requiredContactFields.business_name,
  email: requiredContactFields.email,
  phone: requiredContactFields.phone,
  industry: z.string().max(80).default(""),
  service: z.string().min(1).max(80),
  description: z.string().max(2000).default(""),
});

export const auditSchema = z.object({
  name: z.string().trim().min(1).max(120),
  business_name: requiredContactFields.business_name,
  email: requiredContactFields.email,
  phone: requiredContactFields.phone,
  industry: z.string().max(80).default(""),
  website: z.string().trim().max(300).default(""),
  goal: z.string().min(1).max(80),
  diagnostic: z.string().max(1200).default(""),
});

export const submitSchema = z.object({
  session_id: z.string().min(8).max(64),
  name: z.string().trim().min(1).max(120),
  business_name: requiredContactFields.business_name,
  email: requiredContactFields.email,
  phone: requiredContactFields.phone,
  industry: z.string().max(120).default(""),
  service_interested: z.string().max(120).default(""),
  challenge: z.string().max(2000).default(""),
  recommended_solution: z.string().max(2000).default(""),
  potential_services: z.array(z.string().max(120)).max(20).default([]),
  lead_status: z.enum(["New", "Warm", "Hot"]).default("New"),
  next_action: z.string().max(1000).default(""),
});
