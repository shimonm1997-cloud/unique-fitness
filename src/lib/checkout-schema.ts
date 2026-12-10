import { z } from "zod";

export const checkoutSchema = z.object({
  planId: z.string().min(1).max(40),
  fullName: z.string().trim().min(2, "נא למלא שם מלא").max(80),
  phone: z.string().trim().regex(/^0(5\d|[2-489]|7\d)-?\d{7}$/, "נא למלא מספר טלפון ישראלי תקין"),
  email: z.string().trim().email("נא למלא כתובת מייל תקינה").max(120),
  audience: z.enum(["men", "women"]),
  acceptTerms: z.literal(true, { message: "יש לאשר את התקנון ותנאי הביטול" }),
  acceptHealth: z.literal(true, { message: "יש לאשר את סעיף הצהרת הבריאות" }),
  marketingOptIn: z.boolean().default(false),
  idempotencyKey: z.string().uuid(),
  /** honeypot — חייב להישאר ריק */
  company: z.string().max(0).optional().default(""),
  utm: z.record(z.string(), z.string().max(300)).optional().default({}),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
