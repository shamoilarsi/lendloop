import type { MantineColor } from "@mantine/core";
import { type EventKind, type LoanStatus, today } from "@convex/shared";
import type { Loan } from "./apiTypes";
import { daysBetween, formatDate, pluralize, relativeDay, timeAgo } from "./format";

export const STATUS_COLOR: Record<LoanStatus, MantineColor> = {
  pending: "yellow",
  approved: "blue",
  declined: "gray",
  returned: "green",
};

const EVENT_LABEL: Record<EventKind, string> = { notification: "Email", overdue_reminder: "Reminder" };

// "Reminder sent 2 hours ago", or null when n8n hasn't done anything for this loan yet.
export function describeLatestActivity(loan: Loan) {
  const latest = loan.activity[0];
  if (!latest) return null;
  return { text: `${EVENT_LABEL[latest.kind]} ${latest.status} ${timeAgo(latest.at)}`, failed: latest.status === "failed" };
}

// Where an approved loan stands: "2 days overdue", "Starts Dec 18" or "Due back tomorrow".
export function loanTiming(loan: Loan) {
  if (loan.overdue) return `${pluralize(daysBetween(loan.endDate, today()), "day")} overdue`;
  if (loan.startDate > today()) return `Starts ${formatDate(loan.startDate)}`;
  return `Due back ${relativeDay(loan.endDate)}`;
}

// The inbox's three sections. Loans arrive newest first and keep that order.
export function groupIncoming(loans: Loan[]) {
  return {
    pending: loans.filter((loan) => loan.status === "pending"),
    approved: loans.filter((loan) => loan.status === "approved"),
    closed: loans.filter((loan) => loan.status === "declined" || loan.status === "returned"),
  };
}
