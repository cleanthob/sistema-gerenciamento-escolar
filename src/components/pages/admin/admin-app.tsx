"use client";

import { usePathname } from "next/navigation";
import AdminDashboard from "./admin-dashboard";
import AdminLayout from "./admin-layout";
import EntryCheckPage from "./entry-check-page";
import SchoolAdminResourcePage from "@/components/school-admin-resources";

export default function AdminApp() {
  const pathname = usePathname();
  const content =
    pathname === "/admin" || pathname === "/admin/" ? (
      <AdminDashboard />
    ) : pathname === "/admin/entry-check" ? (
      <EntryCheckPage />
    ) : (
      <SchoolAdminResourcePage />
    );

  return <AdminLayout>{content}</AdminLayout>;
}
