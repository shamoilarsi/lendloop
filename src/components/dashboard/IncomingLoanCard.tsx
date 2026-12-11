import { Avatar, Badge, Card, Group, Text } from "@mantine/core";
import type { Loan } from "@/lib/apiTypes";
import { formatRange, joinParts, loanLength, pluralize, timeAgo } from "@/lib/format";
import { describeLatestActivity, loanTiming, STATUS_COLOR } from "@/lib/loans";
import { LenderActions } from "./LenderActions";

// Border color that pulls the eye to what needs the lender: a waiting request or an overdue tool.
function highlight(loan: Loan) {
  if (loan.overdue) return "var(--mantine-color-red-4)";
  if (loan.status === "pending") return "var(--mantine-color-yellow-4)";
  return undefined;
}

// What the second line says, depending on where the loan is.
function details(loan: Loan) {
  const dates = formatRange(loan);
  if (loan.status === "pending") return joinParts(dates, pluralize(loanLength(loan), "day"), `asked ${timeAgo(loan._creationTime)}`);
  if (loan.status === "approved") return joinParts(dates, loanTiming(loan));
  return dates;
}

// One request in the Incoming inbox, with the lender's next action.
export function IncomingLoanCard({ loan }: { loan: Loan }) {
  const activity = describeLatestActivity(loan);
  const isClosed = loan.status === "declined" || loan.status === "returned";
  return (
    <Card withBorder padding="md" style={{ borderColor: highlight(loan) }}>
      <Group justify="space-between" gap="md">
        <Group gap="sm" wrap="nowrap" style={{ flex: "1 1 280px", minWidth: 0 }}>
          <Avatar name={loan.borrowerName} color="initials" />
          <div style={{ minWidth: 0 }}>
            <Group gap="xs">
              <Text>
                <b>{loan.borrowerName}</b> · {loan.toolName}
              </Text>
              {loan.overdue && <Badge color="red">Overdue</Badge>}
              {isClosed && (
                <Badge color={STATUS_COLOR[loan.status]} variant="light">
                  {loan.status}
                </Badge>
              )}
            </Group>
            <Text size="sm" c="dimmed">
              {details(loan)}
            </Text>
            {activity && !isClosed && (
              <Text size="xs" c={activity.failed ? "red" : "dimmed"}>
                {activity.text}
              </Text>
            )}
          </div>
        </Group>
        <LenderActions loan={loan} />
      </Group>
    </Card>
  );
}
