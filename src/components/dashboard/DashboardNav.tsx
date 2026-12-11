"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge, NavLink, Stack, Text } from "@mantine/core";
import { useQuery } from "convex/react";
import type { ReactNode } from "react";
import { api } from "@convex/_generated/api";
import { PENDING_BADGE_CAP } from "@convex/shared";
import { routes } from "@/lib/routes";
import { useLoadingDashboardUser } from "./DashboardShell";

function PendingBadge() {
  const count = useQuery(api.loans.countPendingIncoming, useLoadingDashboardUser() ? {} : "skip");
  if (!count) return null;
  return (
    <Badge color="red" circle={count <= PENDING_BADGE_CAP} aria-label={`${count} waiting`}>
      {count > PENDING_BADGE_CAP ? `${PENDING_BADGE_CAP}+` : count}
    </Badge>
  );
}

type NavGroup = { label: string; adminOnly?: boolean; links: { label: string; href: string; extra?: ReactNode }[] };

const NAV: NavGroup[] = [
  {
    label: "Borrow",
    links: [
      { label: "All tools", href: routes.dashboard },
      { label: "My requests", href: routes.requests },
    ],
  },
  {
    label: "Lend",
    links: [
      { label: "My listings", href: routes.listings },
      { label: "Incoming", href: routes.incoming, extra: <PendingBadge /> },
    ],
  },
  { label: "Admin", adminOnly: true, links: [{ label: "Lenders & loans", href: routes.admin }] },
];

export function DashboardNav({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <Stack gap={4}>
      {NAV.filter((group) => isAdmin || !group.adminOnly).map((group) => (
        <Stack key={group.label} gap={2} mb="sm">
          <Text size="xs" fw={600} c="dimmed" tt="uppercase" px="sm" py={4}>
            {group.label}
          </Text>
          {group.links.map((link) => (
            <NavLink
              key={link.href}
              component={Link}
              href={link.href}
              label={link.label}
              rightSection={link.extra}
              active={pathname === link.href}
              onClick={onNavigate}
            />
          ))}
        </Stack>
      ))}
    </Stack>
  );
}
