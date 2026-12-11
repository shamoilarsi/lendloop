import type { Metadata } from "next";
import { RequireUser } from "@/components/dashboard/DashboardShell";
import { AdminPanel } from "@/components/dashboard/AdminPanel";

export const metadata: Metadata = { title: "Lenders & loans" };

export default function AdminPanelPage() {
  return (
    <RequireUser>
      <AdminPanel />
    </RequireUser>
  );
}
