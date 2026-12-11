import type { Metadata } from "next";
import { RequireUser } from "@/components/dashboard/DashboardShell";
import { MyListings } from "@/components/dashboard/MyListings";

export const metadata: Metadata = { title: "My listings" };

export default function MyListingsPage() {
  return (
    <RequireUser>
      <MyListings />
    </RequireUser>
  );
}
