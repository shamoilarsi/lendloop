"use client";

import { Badge, Stack, Switch, Table, Text } from "@mantine/core";
import { useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { withToast } from "@/lib/toast";
import { PageHeader } from "@/components/ui/PageHeader";
import { Section } from "@/components/ui/Section";
import { DataTable } from "./DataTable";
import { useDashboardUser } from "./DashboardShell";
import { LoanTable } from "./LoanTable";

// The server re-checks the role on every query and mutation; this check only avoids
// showing a non-admin who typed the URL a page of errors.
export function AdminPanel() {
  if (useDashboardUser().role !== "admin") return <Text c="dimmed">This page is for admins.</Text>;
  return <AdminContent />;
}

function AdminContent() {
  const users = useQuery(api.users.listAll);
  const loans = useQuery(api.loans.listAll);
  const setTrusted = useMutation(api.users.setTrusted);

  return (
    <Stack gap="xl">
      <PageHeader title="Lenders & loans" description="Everyone on LendLoop and every loan. Admins only." />
      <Section title="Lenders">
        <DataTable rows={users} empty="No users yet." headers={["Name", "Email", "Role", "Trusted Lender"]}>
          {(user) => (
            <Table.Tr key={user._id}>
              <Table.Td>{user.name}</Table.Td>
              <Table.Td>{user.email}</Table.Td>
              <Table.Td>
                <Badge variant="light" color={user.role === "admin" ? "grape" : "gray"}>
                  {user.role}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Switch
                  checked={user.isTrusted}
                  onChange={(e) => {
                    const isTrusted = e.currentTarget.checked;
                    withToast(() => setTrusted({ userId: user._id, isTrusted }));
                  }}
                  aria-label={`Trusted Lender: ${user.name}`}
                />
              </Table.Td>
            </Table.Tr>
          )}
        </DataTable>
      </Section>
      <Section title="All loans">
        <LoanTable loans={loans} view="admin" empty="No loans yet." />
      </Section>
    </Stack>
  );
}
