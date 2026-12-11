import type { Category } from "@convex/shared";

export const CATEGORY_PARAM = "category";
const DASHBOARD = "/dashboard";

export const routes = {
  home: "/",
  dashboard: DASHBOARD,
  // The category filter lives in the URL so a filtered view can be shared as a link.
  browse: (category: Category | null) =>
    category ? `${DASHBOARD}?${new URLSearchParams({ [CATEGORY_PARAM]: category })}` : DASHBOARD,
  listings: `${DASHBOARD}/listings`,
  requests: `${DASHBOARD}/requests`,
  incoming: `${DASHBOARD}/incoming`,
  admin: `${DASHBOARD}/admin`,
} as const;
