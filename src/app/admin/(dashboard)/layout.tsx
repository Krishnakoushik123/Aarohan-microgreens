import { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { DashboardLayout } from "./dashboard-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard - Aarohan Microgreens",
  description: "Manage orders, B2B bulk orders, wholesale enquiries, products, and inventory",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();
  return <DashboardLayout>{children}</DashboardLayout>;
}
