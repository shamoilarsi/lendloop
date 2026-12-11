import { ThemeIcon, type MantineSize } from "@mantine/core";
import type { Category } from "@convex/shared";
import { CATEGORY_STYLE } from "@/lib/categories";

// The colored square that stands in for a tool photo.
export function CategoryTile({ category, size = "xl" }: { category: Category; size?: MantineSize }) {
  const { color, code } = CATEGORY_STYLE[category];
  return (
    <ThemeIcon color={color} variant="light" size={size} fw={700} fz="sm" aria-hidden>
      {code}
    </ThemeIcon>
  );
}
