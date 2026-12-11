import type { MantineColor } from "@mantine/core";
import { type Category, type DateRange, today } from "@convex/shared";
import { formatDate, formatRange } from "./format";

export type ToolFilters = { search: string; category: Category | null; availableOnly?: boolean };

type FilterableTool = { name: string; category: Category; description?: string; available?: boolean };

// Filtering happens in the browser: the lists are small and already live-subscribed.
// ponytail: client-side filter, move to a Convex search index once listings reach the thousands.
export function filterTools<T extends FilterableTool>(tools: T[], { search, category, availableOnly }: ToolFilters) {
  const needle = search.trim().toLowerCase();
  return tools.filter(
    (tool) =>
      (!category || tool.category === category) &&
      (!availableOnly || tool.available) &&
      (!needle || `${tool.name} ${tool.description ?? ""}`.toLowerCase().includes(needle)),
  );
}

type Availability = { available: boolean; nextBooking: DateRange | null };

// "Free now", "Booked Dec 14 → Dec 16" or "On loan until Dec 16".
export function availabilityLabel({ available, nextBooking }: Availability): { label: string; color: MantineColor } {
  if (!available) {
    // An overdue loan has ended on paper, so nextBooking may be a later one: only show "until" for a loan running now.
    const current = nextBooking && nextBooking.startDate <= today() ? nextBooking : null;
    return { label: current ? `On loan until ${formatDate(current.endDate)}` : "On loan", color: "orange" };
  }
  if (nextBooking) return { label: `Booked ${formatRange(nextBooking)}`, color: "yellow" };
  return { label: "Free now", color: "green" };
}
