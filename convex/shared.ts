// Imported by both the Convex functions and the Next.js UI, so the rules live in one place.
import { v } from "convex/values";

export const CATEGORIES = ["Power tools", "Garden", "Kitchen", "Camping", "Cleaning", "Utility", "Other"] as const;
export const CONDITIONS = ["New", "Good", "Fair", "Worn"] as const;
export const LOAN_STATUSES = ["pending", "approved", "declined", "returned"] as const;
export const LENDER_DECISIONS = ["approved", "declined", "returned"] as const; // statuses only the lender can set
export const ROLES = ["admin", "user"] as const;
export const EVENT_KINDS = ["notification", "overdue_reminder"] as const;
export const EVENT_STATUSES = ["sent", "failed"] as const;

export type Category = (typeof CATEGORIES)[number];
export type Condition = (typeof CONDITIONS)[number];
export type LoanStatus = (typeof LOAN_STATUSES)[number];
export type LenderDecision = (typeof LENDER_DECISIONS)[number];
export type EventKind = (typeof EVENT_KINDS)[number];

export const vCategory = v.union(...CATEGORIES.map((c) => v.literal(c)));
export const vCondition = v.union(...CONDITIONS.map((c) => v.literal(c)));
export const vLoanStatus = v.union(...LOAN_STATUSES.map((s) => v.literal(s)));
export const vLenderDecision = v.union(...LENDER_DECISIONS.map((s) => v.literal(s)));
export const vRole = v.union(...ROLES.map((r) => v.literal(r)));
export const vEventKind = v.union(...EVENT_KINDS.map((k) => v.literal(k)));
export const vEventStatus = v.union(...EVENT_STATUSES.map((s) => v.literal(s)));

// Which status a lender may move a loan to, from each status.
export const ALLOWED_TRANSITIONS: Record<LoanStatus, LoanStatus[]> = {
  pending: ["approved", "declined"],
  approved: ["returned"],
  declined: [],
  returned: [],
};

export const MAX_LENGTH = { name: 80, description: 500 };

// The incoming-requests badge stops counting here and shows "9+".
export const PENDING_BADGE_CAP = 9;

export function toolFieldsError(name: string, description: string): string | null {
  if (!name.trim()) return "Name is required";
  if (name.length > MAX_LENGTH.name) return `Name is over ${MAX_LENGTH.name} characters`;
  if (description.length > MAX_LENGTH.description) return `Description is over ${MAX_LENGTH.description} characters`;
  return null;
}

// Dates are "YYYY-MM-DD" strings: no time zones, and string comparison is date comparison.
// ponytail: "today" is UTC, use the neighborhood's time zone if lenders span time zones.
export const today = () => new Date().toISOString().slice(0, 10);

export function dateRangeError(start: string, end: string): string | null {
  const isDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));
  if (!isDate(start) || !isDate(end)) return "Dates must be YYYY-MM-DD";
  if (start < today()) return "Start date is in the past";
  if (end < start) return "End date is before start date";
  return null;
}

export type DateRange = { startDate: string; endDate: string };

export const rangesOverlap = (a: DateRange, b: DateRange) => a.startDate <= b.endDate && b.startDate <= a.endDate;
