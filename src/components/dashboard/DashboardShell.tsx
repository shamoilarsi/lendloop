"use client";

import { UserButton } from "@clerk/nextjs";
import { AppShell, Badge, Burger, Center, Container, Group, Loader } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { createContext, use, type ReactNode } from "react";
import type { CurrentUser } from "@/lib/apiTypes";
import { PAGE_BG } from "@/lib/theme";
import { useCurrentUser } from "@/lib/useCurrentUser";
import { Logo } from "@/components/ui/Logo";
import { DashboardNav } from "./DashboardNav";
import { ListToolButton } from "./ListToolButton";

const CurrentUserContext = createContext<CurrentUser | undefined>(undefined);

// The signed-in user, or undefined while it loads. For the dashboard chrome, which renders before the user has loaded.
export const useLoadingDashboardUser = () => use(CurrentUserContext);

// The signed-in user, for components inside RequireUser, which only renders its children once the user has loaded.
export function useDashboardUser() {
  const user = use(CurrentUserContext);
  if (!user) throw new Error("useDashboardUser must be used inside RequireUser");
  return user;
}

// Each page waits here rather than in the layout, so the layout always renders {children}
// and Next.js can validate every dashboard segment. Queries need the user's row to exist first.
export function RequireUser({ children }: { children: ReactNode }) {
  if (!use(CurrentUserContext))
    return (
      <Center h="40vh">
        <Loader />
      </Center>
    );
  return children;
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const user = useCurrentUser();
  const [navOpened, { toggle: toggleNav, close: closeNav }] = useDisclosure();

  const isAdmin = user?.role === "admin";
  return (
    <CurrentUserContext value={user}>
      <AppShell
        header={{ height: 64 }}
        navbar={{ width: 240, breakpoint: "sm", collapsed: { mobile: !navOpened } }}
        padding="lg"
      >
        <AppShell.Header>
          <Group h="100%" px="md" justify="space-between">
            <Group gap="sm">
              <Burger opened={navOpened} onClick={toggleNav} hiddenFrom="sm" size="sm" aria-label="Toggle navigation" />
              <Logo />
            </Group>
            <Group gap="sm">
              <ListToolButton />
              {isAdmin && <Badge color="grape">Admin</Badge>}
              <UserButton />
            </Group>
          </Group>
        </AppShell.Header>
        <AppShell.Navbar p="sm">
          <DashboardNav isAdmin={isAdmin} onNavigate={closeNav} />
        </AppShell.Navbar>
        <AppShell.Main bg={PAGE_BG}>
          <Container size="lg" px={0}>
            {children}
          </Container>
        </AppShell.Main>
      </AppShell>
    </CurrentUserContext>
  );
}
