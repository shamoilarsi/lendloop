import { SimpleGrid } from "@mantine/core";
import type { ReactNode } from "react";

// One column on phones, up to three on desktop: the grid every card list uses.
export function CardGrid({ children }: { children: ReactNode }) {
  return <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>{children}</SimpleGrid>;
}
