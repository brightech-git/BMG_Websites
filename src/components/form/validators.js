import { z } from "zod";

/** Reusable zod rules for the user site's forms. */
export const rules = {
  name: z.string().trim().min(2, "Enter at least 2 letters").max(60, "Keep it under 60 characters"),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"),
  optionalPhone: z.string().regex(/^([6-9]\d{9})?$/, "Enter a valid 10-digit mobile number").optional().or(z.literal("")),
  pincode: z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Use at least 8 characters"),
  otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  gst: z
    .string()
    .regex(/^(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/, "Enter a valid 15-character GSTIN")
    .optional()
    .or(z.literal("")),
  required: (label = "This field") => z.string().trim().min(1, `${label} is required`),
};
