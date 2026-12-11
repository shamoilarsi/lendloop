import { Button, Card, Group, Stack, Text } from "@mantine/core";
import type { ListedTool } from "@/lib/apiTypes";
import { AvailabilityBadge } from "@/components/tool/AvailabilityBadge";
import { LenderLine } from "@/components/tool/LenderLine";
import { ToolSummary } from "@/components/tool/ToolSummary";

type Props = { tool: ListedTool; onRequest?: () => void; onRemove?: () => void };

// A tool in the All tools grid. `onRemove` is only passed for admins; your own tools get no `onRequest`.
export function ToolCard({ tool, onRequest, onRemove }: Props) {
  return (
    <Card withBorder padding="md">
      <Stack gap="sm" h="100%">
        <ToolSummary tool={tool} />
        {tool.description && (
          <Text size="sm" c="dimmed" lineClamp={2}>
            {tool.description}
          </Text>
        )}
        <LenderLine name={tool.isMine ? "You" : tool.owner.name} isTrusted={tool.owner.isTrusted} />
        <Group justify="space-between" mt="auto" pt="sm" style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}>
          <AvailabilityBadge tool={tool} />
          <Group gap="xs">
            {onRemove && (
              <Button size="xs" color="red" variant="subtle" onClick={onRemove}>
                Remove
              </Button>
            )}
            {onRequest && (
              <Button size="xs" variant="light" onClick={onRequest}>
                Request
              </Button>
            )}
          </Group>
        </Group>
      </Stack>
    </Card>
  );
}
