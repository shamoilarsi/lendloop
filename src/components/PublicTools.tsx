"use client";

import { Badge, Card, Group } from "@mantine/core";
import { type Preloaded, usePreloadedQuery } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { Category } from "@convex/shared";
import { filterTools } from "@/lib/tools";
import { CardGrid } from "@/components/ui/CardGrid";
import { QueryList } from "@/components/ui/QueryList";
import { Section } from "@/components/ui/Section";
import { CategoryChips } from "@/components/tool/CategoryChips";
import { ToolSearch } from "@/components/tool/ToolSearch";
import { ToolSummary } from "@/components/tool/ToolSummary";

// Server-rendered first (for SEO), then live: usePreloadedQuery keeps the list subscribed.
// Read-only: the query only returns name, category and condition, never owner details.
export function PublicTools({ preloaded }: { preloaded: Preloaded<typeof api.tools.listPublic> }) {
  const tools = usePreloadedQuery(preloaded);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | null>(null);
  const shown = filterTools(tools, { search, category });

  return (
    <Section title="Available now" actions={<ToolSearch value={search} onChange={setSearch} />}>
      <CategoryChips value={category} onChange={setCategory} />
      <QueryList rows={shown} empty={tools.length ? "Nothing matches. Try another category." : "No tools listed yet. Be the first to lend one."}>
        {(rows) => (
          <CardGrid>
            {rows.map((tool) => (
              <Card key={tool._id} withBorder padding="md">
                <Group justify="space-between" wrap="nowrap">
                  <ToolSummary tool={tool} />
                  <Badge color="green" variant="light" tt="none">
                    Free now
                  </Badge>
                </Group>
              </Card>
            ))}
          </CardGrid>
        )}
      </QueryList>
    </Section>
  );
}
