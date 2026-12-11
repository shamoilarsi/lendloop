"use client";

import { SignInButton, UserButton } from "@clerk/nextjs";
import { Button, Group } from "@mantine/core";
import { Authenticated, Unauthenticated } from "convex/react";
import { routes } from "@/lib/routes";
import { ButtonLink } from "@/components/ui/ButtonLink";

export function AuthButton() {
  return (
    <>
      <Unauthenticated>
        <SignInButton mode="modal" forceRedirectUrl={routes.dashboard}>
          <Button>Sign in to lend or borrow</Button>
        </SignInButton>
      </Unauthenticated>
      <Authenticated>
        <Group gap="sm">
          <ButtonLink href={routes.dashboard}>Open dashboard</ButtonLink>
          <UserButton />
        </Group>
      </Authenticated>
    </>
  );
}
