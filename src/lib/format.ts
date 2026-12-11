import { type DateRange, today } from "@convex/shared";

const DAY_MS = 86_400_000;
const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["day", DAY_MS],
  ["hour", 3_600_000],
  ["minute", 60_000],
];

// "2 days ago", "yesterday", "5 minutes ago"
export function timeAgo(timestamp: number) {
  const diff = timestamp - Date.now();
  for (const [unit, ms] of UNITS) {
    if (Math.abs(diff) >= ms) return relative.format(Math.round(diff / ms), unit);
  }
  return "just now";
}

// Loan dates are "YYYY-MM-DD" UTC days (see convex/shared.ts), so format them in UTC too.
const shortDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

// "2026-12-14" → "Dec 14"
export const formatDate = (day: string) => shortDate.format(new Date(day));

// "Dec 14 → Dec 16"
export const formatRange = ({ startDate, endDate }: DateRange) => `${formatDate(startDate)} → ${formatDate(endDate)}`;

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

// A loan from the 14th to the 16th is 3 days: both ends count.
export const loanLength = ({ startDate, endDate }: DateRange) => daysBetween(startDate, endDate) + 1;

// "1 day", "3 days"
export const pluralize = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

// "today", "tomorrow", "in 3 days"
export const relativeDay = (day: string) => relative.format(daysBetween(today(), day), "day");

// Joins the parts that exist with " · ": ("Garden", "Good") → "Garden · Good".
export const joinParts = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" · ");
