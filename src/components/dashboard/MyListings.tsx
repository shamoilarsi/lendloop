"use client";

import { Button, Group, Stack, Table } from "@mantine/core";
import { useQuery } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { MyTool } from "@/lib/apiTypes";
import { useRemoveTool } from "@/lib/useRemoveTool";
import { PageHeader } from "@/components/ui/PageHeader";
import { AvailabilityBadge } from "@/components/tool/AvailabilityBadge";
import { DataTable } from "./DataTable";
import { ToolFormModal } from "./ToolFormModal";

export function MyListings() {
  const tools = useQuery(api.tools.listMine);
  const removeTool = useRemoveTool();
  const [editing, setEditing] = useState<MyTool | null>(null);

  return (
    <Stack gap="lg">
      <PageHeader title="My listings" description="Tools you lend. Add one with List a tool at the top." />
      <DataTable rows={tools} empty="You haven't listed anything yet." headers={["Tool", "Category", "Condition", "Status", ""]}>
        {(tool) => (
          <Table.Tr key={tool._id}>
            <Table.Td>{tool.name}</Table.Td>
            <Table.Td>{tool.category}</Table.Td>
            <Table.Td>{tool.condition}</Table.Td>
            <Table.Td>
              <AvailabilityBadge tool={tool} />
            </Table.Td>
            <Table.Td>
              <Group gap="xs" justify="flex-end">
                <Button size="xs" variant="default" onClick={() => setEditing(tool)}>
                  Edit
                </Button>
                <Button size="xs" color="red" variant="subtle" onClick={() => removeTool(tool)}>
                  Delete
                </Button>
              </Group>
            </Table.Td>
          </Table.Tr>
        )}
      </DataTable>
      {editing && <ToolFormModal key={editing._id} onClose={() => setEditing(null)} tool={editing} />}
    </Stack>
  );
}
