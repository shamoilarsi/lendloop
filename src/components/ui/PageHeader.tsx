import { Group, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

// The title row at the top of each dashboard page.
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <Group justify="space-between" align="flex-end" gap="md">
      <div>
        <Title order={1} size="h2">
          {title}
        </Title>
        {description && <Text c="dimmed">{description}</Text>}
      </div>
      {actions}
    </Group>
  );
}
