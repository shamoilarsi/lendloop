import { Badge } from "@mantine/core";
import type { DateRange } from "@convex/shared";
import { availabilityLabel } from "@/lib/tools";

export function AvailabilityBadge({ tool }: { tool: { available: boolean; nextBooking: DateRange | null } }) {
  const { label, color } = availabilityLabel(tool);
  return (
    <Badge color={color} variant="light" tt="none">
      {label}
    </Badge>
  );
}
