"use client";

import { Button, Modal, SimpleGrid, Stack, Text } from "@mantine/core";
import { DatePicker, type DatesRangeValue } from "@mantine/dates";
import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import { type DateRange, rangesOverlap, today } from "@convex/shared";
import type { ListedTool } from "@/lib/apiTypes";
import { formatRange, loanLength, pluralize } from "@/lib/format";
import { withToast } from "@/lib/toast";
import { LenderLine } from "@/components/tool/LenderLine";
import { ToolSummary } from "@/components/tool/ToolSummary";

// The line under the calendar: what to do next, or what was picked.
function pickerHint(startDate: string | null, range: DateRange | null, clashes: boolean) {
  if (clashes) return "Those dates run into a booking. Pick dates around it.";
  if (range) return `${formatRange(range)} · ${pluralize(loanLength(range), "day")}`;
  if (startDate) return "Now pick the day you'll bring it back.";
  return "Pick the day you'll collect it.";
}

// Mount with a `key` per tool so the picked dates reset for each tool.
export function RequestModal({ tool, onClose }: { tool: ListedTool; onClose: () => void }) {
  const requestLoan = useMutation(api.loans.request);
  const booked = useQuery(api.loans.bookedRanges, { toolId: tool._id }) ?? [];
  const [[startDate, endDate], setRange] = useState<DatesRangeValue<string>>([null, null]);

  const isBooked = (day: string) => booked.some((range) => rangesOverlap(range, { startDate: day, endDate: day }));
  // The picker greys out booked days but still lets a range span them; the server would reject it, so say so first.
  const range = startDate && endDate ? { startDate, endDate } : null;
  const clashes = range !== null && booked.some((b) => rangesOverlap(b, range));

  async function submit() {
    if (!range || clashes) return;
    const ok = await withToast(() => requestLoan({ toolId: tool._id, ...range }), "Request sent to the lender");
    if (ok) onClose();
  }

  return (
    <Modal opened onClose={onClose} title={`Borrow ${tool.name}`} size="xl">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="xl">
        <Stack gap="md">
          <ToolSummary tool={tool} />
          {tool.description && <Text size="sm">{tool.description}</Text>}
          <LenderLine name={tool.owner.name} isTrusted={tool.owner.isTrusted} />
          <Text size="sm" c="dimmed">
            The lender gets an email and answers in the app. Nothing is booked until they approve.
          </Text>
        </Stack>
        <Stack gap="sm" align="center">
          <DatePicker type="range" allowSingleDateInRange minDate={today()} excludeDate={isBooked} value={[startDate, endDate]} onChange={setRange} />
          <Text size="xs" c="dimmed">
            Greyed-out days are past or already booked.
          </Text>
          <Text size="sm" c={clashes ? "red" : undefined} ta="center">
            {pickerHint(startDate, range, clashes)}
          </Text>
          <Button fullWidth onClick={submit} disabled={!range || clashes}>
            Send request
          </Button>
        </Stack>
      </SimpleGrid>
    </Modal>
  );
}
