"use client";

import { Button, Group } from "@mantine/core";
import { useMutation } from "convex/react";
import type { LenderDecision } from "@convex/shared";
import { api } from "@convex/_generated/api";
import type { Loan } from "@/lib/apiTypes";
import { withToast } from "@/lib/toast";

// The buttons a lender sees for a loan, by status. Declined and returned loans need none.
export function LenderActions({ loan }: { loan: Loan }) {
  const setStatus = useMutation(api.loans.setStatus);
  const decide = (status: LenderDecision, successMessage: string) =>
    withToast(() => setStatus({ loanId: loan._id, status }), successMessage);

  if (loan.status === "pending")
    return (
      <Group gap="xs">
        <Button variant="default" onClick={() => decide("declined", "Request declined")}>
          Decline
        </Button>
        <Button onClick={() => decide("approved", "Request approved")}>Approve</Button>
      </Group>
    );
  if (loan.status === "approved")
    return (
      <Button variant="outline" onClick={() => decide("returned", "Marked as returned")}>
        Mark returned
      </Button>
    );
  return null;
}
