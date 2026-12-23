/** CSV export of workshop registrations. Pure (no DB), so it is unit-tested directly. */

export type RegistrationCsvRow = {
  name: string;
  age: number | null;
  city: string;
  phone: string;
  email: string;
  organisation: string;
  currentStatus: string;
  filmmakingExperience: string;
  primaryCreativeInterest: string;
  portfolioLink: string;
  workshopGoals: string;
  practicalAreas: string;
  referral: string;
  declaration: boolean | null;
  createdAt: Date;
  /** null = registered before email tracking existed. */
  emailStatus: "pending" | "sent" | "failed" | "skipped" | null;
};

const EMAIL_STATUS_LABEL = { pending: "pending", sent: "sent", failed: "failed", skipped: "not sent" } as const;

/** Spreadsheet apps run a cell starting with these as a formula: prefix "'" so it stays text. */
const FORMULA_START = /^[=+\-@\t\r]/;
/** A bare signed number (e.g. phone "+919876543210") can't run as a formula, so it stays as-is. */
const PLAIN_NUMBER = /^[+-]?[0-9]+$/;

export function cell(value: string): string {
  const safe = FORMULA_START.test(value) && !PLAIN_NUMBER.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** BOM so Excel opens UTF-8 names correctly; CRLF line endings per RFC 4180. */
export function buildRegistrationsCsv(rows: readonly RegistrationCsvRow[]): string {
  const header = [
    "Full Name",
    "Age",
    "City / Location",
    "Mobile / WhatsApp",
    "Email",
    "Organisation / College",
    "Current Status",
    "Filmmaking Experience",
    "Primary Creative Interest",
    "Portfolio Link",
    "Workshop Goals",
    "Practical Areas",
    "Referral",
    "Declaration",
    "Registered at (UTC)",
    "Confirmation email",
  ].map(cell).join(",");
  const lines = rows.map((r) =>
    [
      r.name,
      r.age === null ? "" : String(r.age),
      r.city,
      r.phone,
      r.email,
      r.organisation,
      r.currentStatus,
      r.filmmakingExperience,
      r.primaryCreativeInterest,
      r.portfolioLink,
      r.workshopGoals,
      r.practicalAreas,
      r.referral,
      r.declaration === null ? "" : r.declaration ? "I agree to receive workshop updates, reminders, and pre-session instructions via email/WhatsApp" : "No",
      r.createdAt.toISOString(),
      r.emailStatus ? EMAIL_STATUS_LABEL[r.emailStatus] : "not sent",
    ].map(cell).join(","),
  );
  return `﻿${[header, ...lines].join("\r\n")}\r\n`;
}

/** e.g. "ai-film-bootcamp-registrations.csv". Header-safe: ASCII letters, digits and dashes only. */
export function registrationsCsvFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${slug || "workshop"}-registrations.csv`;
}
