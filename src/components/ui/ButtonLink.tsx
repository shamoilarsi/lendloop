"use client";

import Link from "next/link";
import { Button, type ButtonProps } from "@mantine/core";
import type { ReactNode } from "react";

// A Mantine button that navigates with Next's Link. It's a client component, so server pages
// can use it too (they can't pass `component={Link}` across the server/client boundary themselves).
export function ButtonLink({ href, children, ...props }: ButtonProps & { href: string; children: ReactNode }) {
  return (
    <Button component={Link} href={href} {...props}>
      {children}
    </Button>
  );
}
