"use client";

import { Badge, Group, Table, Text } from "@mantine/core";
import type { Loan } from "@/lib/apiTypes";
import { formatRange } from "@/lib/format";
import { describeLatestActivity, STATUS_COLOR } from "@/lib/loans";
import { DataTable } from "./DataTable";

// Lenders get the Incoming inbox; this table is the borrower's and the admin's view of loans.
type View = "borrower" | "admin";

function LatestActivity({ loan }: { loan: Loan }) {
  const activity = describeLatestActivity(loan);
  if (!activity)
    return (
      <Text size="sm" c="dimmed">
        None yet
      </Text>
    );
  return (
    <Text size="sm" c={activity.failed ? "red" : undefined}>
      {activity.text}
    </Text>
  );
}

export function LoanTable({
  loans,
  view,
  empty,
}: {
  loans: Loan[] | undefined;
  view: View;
  empty: string;
}) {
  const headers = [
    "Tool",
    "Lender",
    view === "admin" && "Borrower",
    "Dates",
    "Status",
    "Automation",
  ];
  return (
    <DataTable rows={loans} empty={empty} headers={headers}>
      {(loan) => (
        <Table.Tr key={loan._id}>
          <Table.Td>{loan.toolName}</Table.Td>
          <Table.Td>{loan.ownerName}</Table.Td>
          {view === "admin" && <Table.Td>{loan.borrowerName}</Table.Td>}
          <Table.Td>{formatRange(loan)}</Table.Td>
          <Table.Td>
            <Group gap={4}>
              <Badge color={STATUS_COLOR[loan.status]} variant="light">
                {loan.status}
              </Badge>
              {loan.overdue && <Badge color="red">overdue</Badge>}
            </Group>
          </Table.Td>
          <Table.Td>
            <LatestActivity loan={loan} />
          </Table.Td>
        </Table.Tr>
      )}
    </DataTable>
  );
}
