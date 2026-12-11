import { Group, Text } from "@mantine/core";
import type { Category, Condition } from "@convex/shared";
import { joinParts } from "@/lib/format";
import { CategoryTile } from "./CategoryTile";

type Props = { tool: { name: string; category: Category; condition: Condition } };

// Tile, name and "Category · Condition": the top of every tool card.
export function ToolSummary({ tool }: Props) {
  return (
    <Group gap="sm" wrap="nowrap">
      <CategoryTile category={tool.category} />
      <div style={{ minWidth: 0 }}>
        <Text fw={600} truncate>
          {tool.name}
        </Text>
        <Text size="sm" c="dimmed">
          {joinParts(tool.category, tool.condition)}
        </Text>
      </div>
    </Group>
  );
}
