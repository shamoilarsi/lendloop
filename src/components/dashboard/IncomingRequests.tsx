"use client";

import { Stack } from "@mantine/core";
import { useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Loan } from "@/lib/apiTypes";
import { groupIncoming } from "@/lib/loans";
import { PageHeader } from "@/components/ui/PageHeader";
import { QueryList } from "@/components/ui/QueryList";
import { Section } from "@/components/ui/Section";
import { IncomingLoanCard } from "./IncomingLoanCard";

function LoanSection({ title, loans, empty }: { title: string; loans: Loan[]; empty: string }) {
  return (
    <Section title={title} count={loans.length}>
      <QueryList rows={loans} empty={empty}>
        {(rows) => rows.map((loan) => <IncomingLoanCard key={loan._id} loan={loan} />)}
      </QueryList>
    </Section>
  );
}

export function IncomingRequests() {
  const loans = useQuery(api.loans.listIncomingRequests);
  return (
    <Stack gap="xl">
      <PageHeader title="Incoming" description="Requests to borrow your tools, newest first." />
      <QueryList rows={loans} empty="No one has asked to borrow your tools yet.">
        {(rows) => {
          const { pending, approved, closed } = groupIncoming(rows);
          return (
            <>
              <LoanSection title="Needs your answer" loans={pending} empty="Nothing waiting on you." />
              <LoanSection title="Approved" loans={approved} empty="Nothing lent out right now." />
              <LoanSection title="History" loans={closed} empty="No finished loans yet." />
            </>
          );
        }}
      </QueryList>
    </Stack>
  );
}
