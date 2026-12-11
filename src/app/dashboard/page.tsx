import type { Metadata } from "next";
import { Suspense } from "react";
import { RequireUser } from "@/components/dashboard/DashboardShell";
import { BrowseTools } from "@/components/dashboard/BrowseTools";

export const metadata: Metadata = { title: "All tools" };

// Suspense: the category filter is read from the URL, which isn't known at prerender time.
export default function BrowsePage() {
  return (
    <Suspense>
      <RequireUser>
        <BrowseTools />
      </RequireUser>
    </Suspense>
  );
}
