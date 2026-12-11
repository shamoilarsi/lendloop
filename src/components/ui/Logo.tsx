"use client";

import Link from "next/link";
import { Anchor, Group } from "@mantine/core";
import { routes } from "@/lib/routes";

export function Logo() {
  return (
    <Anchor component={Link} href={routes.home} underline="never" c="inherit" fw={700} size="lg">
      <Group gap={10} wrap="nowrap">
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <rect width="28" height="28" rx="8" fill="var(--mantine-primary-color-filled)" />
          <path d="M9 14a5 5 0 0 1 5-5h1m4 5a5 5 0 0 1-5 5h-1" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </svg>
        LendLoop
      </Group>
    </Anchor>
  );
}
