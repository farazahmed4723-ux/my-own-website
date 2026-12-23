import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Owner CRM Dashboard",
  description: "Private owner-only CRM and lead intelligence dashboard for AI by Faraz.",
  path: "/admin/dashboard",
  noIndex: true,
});

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
