import type { MantineColor } from "@mantine/core";
import type { Category } from "@convex/shared";

// How each category looks on its tile. Typed as a Record, so adding a category
// in convex/shared.ts is a type error here until it gets a style.
export const CATEGORY_STYLE: Record<Category, { color: MantineColor; code: string }> = {
  "Power tools": { color: "blue", code: "PT" },
  Garden: { color: "green", code: "GA" },
  Kitchen: { color: "orange", code: "KI" },
  Camping: { color: "violet", code: "CA" },
  Cleaning: { color: "cyan", code: "CL" },
  Utility: { color: "indigo", code: "UT" },
  Other: { color: "gray", code: "OT" },
};
