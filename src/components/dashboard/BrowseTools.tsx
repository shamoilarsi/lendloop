"use client";

import { Checkbox, Group, Stack } from "@mantine/core";
import { useQuery } from "convex/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import { CATEGORIES } from "@convex/shared";
import type { ListedTool } from "@/lib/apiTypes";
import { pluralize } from "@/lib/format";
import { CATEGORY_PARAM, routes } from "@/lib/routes";
import { filterTools } from "@/lib/tools";
import { useRemoveTool } from "@/lib/useRemoveTool";
import { CardGrid } from "@/components/ui/CardGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { QueryList } from "@/components/ui/QueryList";
import { Section } from "@/components/ui/Section";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { CategoryChips } from "@/components/tool/CategoryChips";
import { ToolSearch } from "@/components/tool/ToolSearch";
import { useDashboardUser } from "./DashboardShell";
import { RequestModal } from "./RequestModal";
import { ToolCard } from "./ToolCard";

// "18 tools from 9 neighbors"
const describeCount = (tools: ListedTool[] | undefined) =>
  tools && `${pluralize(tools.length, "tool")} from ${pluralize(new Set(tools.map((t) => t.ownerId)).size, "neighbor")}`;

export function BrowseTools() {
  const isAdmin = useDashboardUser().role === "admin";
  const router = useRouter();
  const categoryParam = useSearchParams().get(CATEGORY_PARAM);
  // An unknown value in a hand-edited URL falls back to "all" instead of failing server validation.
  const category = CATEGORIES.find((c) => c === categoryParam) ?? null;
  const [search, setSearch] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [toolToRequest, setToolToRequest] = useState<ListedTool | null>(null);

  const tools = useQuery(api.tools.listAll, { category: category ?? undefined });
  const removeTool = useRemoveTool();
  const shown = tools && filterTools(tools, { search, category, availableOnly });
  // Your own tools can't be requested, so they sit apart in a read-only section below.
  const others = shown?.filter((t) => !t.isMine);
  const mine = shown?.filter((t) => t.isMine) ?? [];

  return (
    <Stack gap="lg">
      <PageHeader title="All tools" description={describeCount(tools?.filter((t) => !t.isMine))} actions={<ToolSearch value={search} onChange={setSearch} />} />
      <Group justify="space-between" gap="sm">
        <CategoryChips value={category} onChange={(next) => router.replace(routes.browse(next), { scroll: false })} />
        <Checkbox label="Available now" checked={availableOnly} onChange={(e) => setAvailableOnly(e.currentTarget.checked)} />
      </Group>
      <QueryList rows={others} empty="No tools match. Try another category or search.">
        {(rows) => (
          <CardGrid>
            {rows.map((tool) => (
              <ToolCard
                key={tool._id}
                tool={tool}
                onRequest={() => setToolToRequest(tool)}
                onRemove={isAdmin ? () => removeTool(tool) : undefined}
              />
            ))}
          </CardGrid>
        )}
      </QueryList>
      {mine.length > 0 && (
        <Section
          title="Your listings"
          count={mine.length}
          actions={
            <ButtonLink href={routes.listings} size="xs" variant="light">
              Manage in My listings
            </ButtonLink>
          }
        >
          <CardGrid>
            {mine.map((tool) => (
              <ToolCard key={tool._id} tool={tool} />
            ))}
          </CardGrid>
        </Section>
      )}
      {toolToRequest && <RequestModal key={toolToRequest._id} tool={toolToRequest} onClose={() => setToolToRequest(null)} />}
    </Stack>
  );
}
