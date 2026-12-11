import type { Metadata } from "next";
import { RequireUser } from "@/components/dashboard/DashboardShell";
import { IncomingRequests } from "@/components/dashboard/IncomingRequests";

export const metadata: Metadata = { title: "Incoming" };

export default function IncomingRequestsPage() {
  return (
    <RequireUser>
      <IncomingRequests />
    </RequireUser>
  );
}
