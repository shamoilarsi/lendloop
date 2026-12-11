import { Group, Stack, Text, Title } from "@mantine/core";
import type { ReactNode } from "react";

type Props = { title: string; count?: number; actions?: ReactNode; children: ReactNode };

// A titled block within a page: "Needs your answer · 2", "Available now".
export function Section({ title, count, actions, children }: Props) {
  return (
    <Stack component="section" gap="sm">
      <Group justify="space-between" gap="sm">
        <Title order={2} size="h4">
          {title}
          {count !== undefined && (
            <Text span inherit c="dimmed" fw={500}>
              {` · ${count}`}
            </Text>
          )}
        </Title>
        {actions}
      </Group>
      {children}
    </Stack>
  );
}
