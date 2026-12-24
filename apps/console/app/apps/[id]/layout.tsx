import type { ReactNode } from "react";
import { AppWorkspaceFrame } from "@/features/apps/workspace/ui/app-workspace-frame";

export default async function AppWorkspaceLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AppWorkspaceFrame appId={id}>{children}</AppWorkspaceFrame>;
}
