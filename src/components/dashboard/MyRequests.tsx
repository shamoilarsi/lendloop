"use client";

import { Stack } from "@mantine/core";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { LoanTable } from "./LoanTable";

export function MyRequests() {
  return (
    <Stack gap="lg">
      <PageHeader title="My requests" description="Tools you've asked to borrow." />
      <LoanTable loans={useQuery(api.loans.listMyRequests)} view="borrower" empty="You haven't asked to borrow anything yet." />
    </Stack>
  );
}
