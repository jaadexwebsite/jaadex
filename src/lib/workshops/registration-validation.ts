/** Workshop registration validation shared by client + server. Strict: rejects unknown fields. */
import { z } from "zod";

export const registrationSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80, "Keep your name under 80 characters."),
    age: z
      .string()
      .regex(/^(?:[1-9]|[1-9][0-9]|1[01][0-9]|120)$/, "Enter an age between 1 and 120.")
      .transform(Number),
    city: z.string().trim().min(2, "Enter your city or location.").max(100, "Keep your location under 100 characters."),
    // Exactly 10 digits, no country code or separators.
    phone: z.string().trim().regex(/^[0-9]{10}$/, "Enter a 10-digit phone number."),
    email: z.string().trim().toLowerCase().min(3, "Enter a valid email address.").max(254).email("Enter a valid email address."),
    organisation: z.string().trim().min(2, "Enter your organisation or college.").max(120, "Keep this under 120 characters."),
    currentStatus: z.string().trim().min(2, "Enter your current status.").max(100, "Keep this under 100 characters."),
    filmmakingExperience: z.string().trim().min(2, "Tell us about your filmmaking experience.").max(500, "Keep this under 500 characters."),
    primaryCreativeInterest: z.string().trim().min(2, "Enter your primary creative interest.").max(200, "Keep this under 200 characters."),
    portfolioLink: z
      .string()
      .trim()
      .max(2048, "Keep your portfolio link under 2048 characters.")
      .refine((value) => {
        if (!value) return true;
        try {
          const url = new URL(value);
          return url.protocol === "http:" || url.protocol === "https:";
        } catch {
          return false;
        }
      }, "Enter a valid link starting with http:// or https://."),
    workshopGoals: z.string().trim().min(2, "Tell us what you hope to learn.").max(1000, "Keep this under 1000 characters."),
    practicalAreas: z.string().trim().min(2, "Enter the practical areas you are interested in.").max(1000, "Keep this under 1000 characters."),
    referral: z.string().trim().min(2, "Tell us how you heard about the workshop.").max(200, "Keep this under 200 characters."),
    declaration: z.literal(true, "Please confirm consent to continue."),
    // Honeypot: real users leave it empty; bots fill it. Must stay empty.
    website: z.string().max(0, "Invalid submission.").optional().default(""),
  })
  .strict();

export type RegistrationInput = z.infer<typeof registrationSchema>;

export const MAX_CAPACITY = 100_000;

/** Admin registration settings. capacity null = unlimited seats. */
export const registrationSettingsSchema = z
  .object({
    enabled: z.boolean("Choose whether registration is open."),
    capacity: z
      .number("Enter a whole number of seats.")
      .int("Enter a whole number of seats.")
      .min(1, "Allow at least 1 seat.")
      .max(MAX_CAPACITY, `Keep it under ${MAX_CAPACITY.toLocaleString("en-IN")} seats.`)
      .nullable(),
  })
  .strict();

export type RegistrationSettings = z.infer<typeof registrationSettingsSchema>;

/** Rows-per-page choices for the admin registrations list. */
export const REGISTRATION_PAGE_LIMITS = [10, 25, 50, 100] as const;

/** Admin list query (GET /api/workshops/[id]/registrations). Query-string values arrive as strings. */
export const registrationListQuerySchema = z
  .object({
    page: z.coerce.number("Page must be a number.").int().min(1, "Page starts at 1.").default(1),
    limit: z.coerce
      .number("Limit must be a number.")
      .refine((n) => (REGISTRATION_PAGE_LIMITS as readonly number[]).includes(n), `Limit must be one of ${REGISTRATION_PAGE_LIMITS.join(", ")}.`)
      .default(10),
    q: z.string().trim().max(100, "Keep the search under 100 characters.").default(""),
    email: z.enum(["all", "sent", "failed", "not_sent", "pending"], "Unknown email status filter.").default("all"),
    sort: z.enum(["createdAt", "name"], "Unknown sort field.").default("createdAt"),
    order: z.enum(["asc", "desc"], "Order must be asc or desc.").default("desc"),
  })
  .strict();

export type RegistrationListQuery = z.infer<typeof registrationListQuerySchema>;

/** Treat user text as a literal inside a RegExp (no wildcards, no expensive patterns). */
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Validation failures as { field: [messages] }, the same shape the API returns. */
export function fieldErrorsOf(error: z.ZodError): Record<string, string[]> {
  return z.flattenError(error).fieldErrors as Record<string, string[]>;
}
