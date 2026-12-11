import type { Metadata } from "next";
import { RequireUser } from "@/components/dashboard/DashboardShell";
import { MyRequests } from "@/components/dashboard/MyRequests";

export const metadata: Metadata = { title: "My requests" };

export default function MyRequestsPage() {
  return (
    <RequireUser>
      <MyRequests />
    </RequireUser>
  );
}
