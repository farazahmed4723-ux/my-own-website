import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export const metadata: Metadata = buildPageMetadata({
  title: "Owner Admin Console",
  description: "Private owner-only administration console for AI by Faraz.",
  path: "/admin/chatbot",
  noIndex: true,
});

export default function AdminChatbotLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
